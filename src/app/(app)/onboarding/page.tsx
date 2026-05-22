import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { OnboardingClient } from "./onboarding-client";

export const metadata: Metadata = {
  title: "Bem-vindo — EcoDrop",
};

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.onboardedAt) redirect("/dashboard");
  return <OnboardingClient />;
}
