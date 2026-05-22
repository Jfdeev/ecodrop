import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db, disposals, partners, benefits } from "@/db";
import { eq, sql, desc } from "drizzle-orm";
import { DashboardClient } from "./dashboard-client";
import type { DashboardData } from "./types";

export const metadata: Metadata = {
  title: "Início — EcoDrop",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  if (!session.user.onboardedAt) {
    redirect("/onboarding");
  }

  const userId = session.user.id;

  const [statsRow] = await db
    .select({
      totalPoints:
        sql<number>`COALESCE(SUM(${disposals.pointsEarned}), 0)`.as(
          "total_points",
        ),
      totalCount: sql<number>`COUNT(*)`.as("total_count"),
      totalKg: sql<number>`COALESCE(SUM(${disposals.weightKg}), 0)`.as(
        "total_kg",
      ),
    })
    .from(disposals)
    .where(eq(disposals.userId, userId));

  const featured = await db
    .select()
    .from(partners)
    .where(eq(partners.featured, true))
    .limit(3);

  const nearby = await db.select().from(partners).limit(5);

  const benefitsList = await db
    .select()
    .from(benefits)
    .where(eq(benefits.active, true))
    .orderBy(benefits.pointsCost)
    .limit(6);

  const recent = await db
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
    .limit(3);

  const data: DashboardData = {
    user: {
      name: session.user.name ?? "EcoDropper",
    },
    stats: {
      totalPoints: Number(statsRow?.totalPoints ?? 0),
      totalCount: Number(statsRow?.totalCount ?? 0),
      totalKg: Number(statsRow?.totalKg ?? 0),
    },
    featuredPartners: featured.length > 0 ? featured : nearby.slice(0, 1),
    nearbyPartners: nearby,
    benefits: benefitsList,
    recent: recent.map((r) => ({
      id: r.id,
      points: r.points,
      weight: r.weight,
      productType: r.productType,
      createdAt: r.createdAt.toISOString(),
      partnerName: r.partnerName ?? "Parceiro",
    })),
  };

  return <DashboardClient data={data} />;
}
