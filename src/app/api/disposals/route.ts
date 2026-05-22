import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db, disposals, partners } from "@/db";
import { verifyQr, QrTokenError } from "@/lib/qr-token";
import { calculatePoints } from "@/lib/points";

const bodySchema = z.object({
  token: z.string().min(10),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Não autenticado" },
      { status: 401 },
    );
  }
  const userId = session.user.id;

  let bodyRaw: unknown;
  try {
    bodyRaw = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(bodyRaw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Token obrigatório" },
      { status: 400 },
    );
  }

  let payload;
  try {
    payload = await verifyQr(parsed.data.token);
  } catch (err) {
    const e = err as QrTokenError;
    return NextResponse.json(
      { error: e.message, code: e.code ?? "invalid" },
      { status: 400 },
    );
  }

  const existing = await db
    .select({ id: disposals.id })
    .from(disposals)
    .where(eq(disposals.qrToken, payload.nonce))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json(
      { error: "QR Code já utilizado.", code: "used" },
      { status: 409 },
    );
  }

  const [partner] = await db
    .select()
    .from(partners)
    .where(eq(partners.id, payload.partnerId))
    .limit(1);

  if (!partner) {
    return NextResponse.json(
      { error: "Parceiro não encontrado.", code: "invalid" },
      { status: 400 },
    );
  }

  const pointsEarned = calculatePoints(payload.productType, payload.weightKg);

  const [created] = await db
    .insert(disposals)
    .values({
      userId,
      partnerId: partner.id,
      productType: payload.productType,
      weightKg: payload.weightKg,
      pointsEarned,
      qrToken: payload.nonce,
    })
    .returning();

  return NextResponse.json(
    {
      ok: true,
      disposal: {
        id: created.id,
        points: pointsEarned,
        weightKg: payload.weightKg,
        productType: payload.productType,
        partnerName: partner.name,
      },
    },
    { status: 201 },
  );
}
