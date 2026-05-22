import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BottomNav } from "@/components/bottom-nav";
import { AppTopBar } from "@/components/app-top-bar";
import { DesktopSideNav } from "@/components/desktop-side-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const userName = session.user.name ?? "EcoDropper";
  const email = session.user.email ?? "";

  return (
    <div className="flex min-h-screen bg-background">
      <DesktopSideNav userName={userName} email={email} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopBar userName={userName} email={email} />
        <main className="flex-1 pb-24 md:pb-10">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
