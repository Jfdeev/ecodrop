import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { registerSchema, sanitizeCpf, sanitizeCep } from "@/lib/validators";
import { encryptCpf, hashCpf } from "@/lib/crypto";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const emailLower = data.email.toLowerCase();
  const cpfDigits = sanitizeCpf(data.cpf);
  const cepDigits = sanitizeCep(data.cep);
  const cpfHashValue = hashCpf(cpfDigits);

  const existing = await db
    .select({ id: users.id, email: users.email, cpfHash: users.cpfHash })
    .from(users)
    .where(eq(users.email, emailLower))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Email já cadastrado" },
      { status: 409 },
    );
  }

  const existingByCpf = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.cpfHash, cpfHashValue))
    .limit(1);

  if (existingByCpf.length > 0) {
    return NextResponse.json({ error: "CPF já cadastrado" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const cpfCipher = encryptCpf(cpfDigits);

  const [created] = await db
    .insert(users)
    .values({
      name: data.name.trim(),
      email: emailLower,
      password: passwordHash,
      cpfEncrypted: cpfCipher,
      cpfHash: cpfHashValue,
      cep: cepDigits,
      street: data.street,
      number: data.number,
      neighborhood: data.neighborhood,
      city: data.city,
      state: data.state.toUpperCase(),
      disposalType: data.disposalType,
    })
    .returning({ id: users.id, email: users.email, name: users.name });

  return NextResponse.json(created, { status: 201 });
}
