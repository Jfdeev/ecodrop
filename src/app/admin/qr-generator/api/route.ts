import { NextResponse } from "next/server";
import { z } from "zod";
import { createId } from "@paralleldrive/cuid2";
import { signQr } from "@/lib/qr-token";

const bodySchema = z.object({
  partnerId: z.string().min(1),
  productType: z.string().min(1),
  weightKg: z.number().positive(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const token = await signQr({
    ...parsed.data,
    nonce: createId(),
  });

  return NextResponse.json({ token });
}
