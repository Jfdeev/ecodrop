import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq, sql, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, users, disposals, partners } from "@/db";
import { decryptCpf } from "@/lib/crypto";
import { maskCpf, formatCep } from "@/lib/validators";
import { ProfileClient } from "./profile-client";

export const metadata: Metadata = {
  title: "Perfil — EcoDrop",
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const [u] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!u) redirect("/login");

  let maskedCpf = "***";
  try {
    const plain = decryptCpf(u.cpfEncrypted);
    maskedCpf = maskCpf(plain);
  } catch {
    /* ignore */
  }

  const [statsRow] = await db
    .select({
      totalPoints:
        sql<number>`COALESCE(SUM(${disposals.pointsEarned}), 0)`.as("p"),
      totalCount: sql<number>`COUNT(*)`.as("c"),
      totalKg: sql<number>`COALESCE(SUM(${disposals.weightKg}), 0)`.as("k"),
    })
    .from(disposals)
    .where(eq(disposals.userId, userId));

  const history = await db
    .select({
      id: disposals.id,
      points: disposals.pointsEarned,
      weight: disposals.weightKg,
      productType: disposals.productType,
      createdAt: disposals.createdAt,
      partnerName: partners.name,
    })
    .from(disposals)
    .leftJoin(partners, eq(disposals.partnerId, partners.id))
    .where(eq(disposals.userId, userId))
    .orderBy(desc(disposals.createdAt))
    .limit(50);

  return (
    <ProfileClient
      user={{
        name: u.name,
        email: u.email,
        cpfMasked: maskedCpf,
        cep: formatCep(u.cep),
        street: u.street,
        number: u.number,
        neighborhood: u.neighborhood,
        city: u.city,
        state: u.state,
        disposalType: u.disposalType,
        memberSince: u.createdAt.toISOString(),
      }}
      stats={{
        totalPoints: Number(statsRow?.totalPoints ?? 0),
        totalCount: Number(statsRow?.totalCount ?? 0),
        totalKg: Number(statsRow?.totalKg ?? 0),
      }}
      history={history.map((h) => ({
        id: h.id,
        points: h.points,
        weight: h.weight,
        productType: h.productType,
        createdAt: h.createdAt.toISOString(),
        partnerName: h.partnerName ?? "Parceiro",
      }))}
    />
  );
}
