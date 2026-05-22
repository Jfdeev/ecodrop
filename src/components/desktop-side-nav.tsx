"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Map,
  Gift,
  User,
  QrCode,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { EcoDropLogo } from "@/components/ecodrop-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Início", Icon: Home },
  { href: "/map", label: "Pontos de coleta", Icon: Map },
  { href: "/benefits", label: "Benefícios", Icon: Gift },
  { href: "/profile", label: "Perfil", Icon: User },
];

export function DesktopSideNav({
  userName,
  email,
}: {
  userName: string;
  email: string;
}) {
  const pathname = usePathname();
  const initials = userName
    .split(/\s+/)
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-background md:flex lg:w-72">
      <div className="px-6 py-6">
        <EcoDropLogo size="md" asLink={false} />
      </div>

      {/* Primary CTA */}
      <div className="px-3">
        <Link
          href="/scan"
          className={cn(
            "flex items-center justify-between gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30",
            pathname.startsWith("/scan") && "ring-2 ring-primary/40",
          )}
        >
          <span className="inline-flex items-center gap-2">
            <QrCode className="h-4 w-4" />
            Descartar agora
          </span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Nav links */}
      <nav className="mt-4 flex-1 px-3">
        <ul className="space-y-1">
          {items.map(({ href, label, Icon }) => {
            const active =
              pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-secondary text-primary"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User card + logout */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initials || "EC"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{userName}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
            title="Sair"
            aria-label="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
