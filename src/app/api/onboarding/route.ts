import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, users } from "@/db";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }
  const now = new Date();
  await db
    .update(users)
    .set({ onboardedAt: now })
    .where(eq(users.id, session.user.id));
  return NextResponse.json({ onboardedAt: now.toISOString() });
}
