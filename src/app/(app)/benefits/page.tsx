import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, benefits, disposals } from "@/db";
import { BenefitsClient } from "./benefits-client";

export const metadata: Metadata = {
  title: "Benefícios — EcoDrop",
};

export default async function BenefitsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const [statsRow] = await db
    .select({
      totalPoints:
        sql<number>`COALESCE(SUM(${disposals.pointsEarned}), 0)`.as("p"),
    })
    .from(disposals)
    .where(eq(disposals.userId, userId));

  const list = await db
    .select()
    .from(benefits)
    .where(eq(benefits.active, true))
    .orderBy(benefits.pointsCost);

  return (
    <BenefitsClient
      totalPoints={Number(statsRow?.totalPoints ?? 0)}
      benefits={list}
    />
  );
}
