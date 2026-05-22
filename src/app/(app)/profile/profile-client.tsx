"use client";

import { signOut } from "next-auth/react";
import {
  LogOut,
  MapPin,
  ShieldCheck,
  Trophy,
  Weight,
  Recycle,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { getLevel, levelProgressPct } from "@/lib/levels";

type Props = {
  user: {
    name: string;
    email: string;
    cpfMasked: string;
    cep: string;
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    disposalType: "MEDICATION" | "AGRICULTURAL" | "BOTH";
    memberSince: string;
  };
  stats: { totalPoints: number; totalCount: number; totalKg: number };
  history: {
    id: string;
    points: number;
    weight: number;
    productType: string;
    createdAt: string;
    partnerName: string;
  }[];
};

export function ProfileClient({ user, stats, history }: Props) {
  const level = getLevel(stats.totalPoints);
  const progress = levelProgressPct(stats.totalPoints);
  const initials = user.name
    .split(/\s+/)
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-5 md:max-w-5xl md:gap-6 md:px-8 md:py-8">
      <header className="hidden md:block">
        <h1 className="text-3xl font-semibold tracking-tight">Meu perfil</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Suas informações, conquistas e histórico de descartes.
        </p>
      </header>

      {/* Desktop: two-column layout — user card on left, stats+info on right */}
      <div className="grid gap-5 md:grid-cols-3 md:gap-6">
      {/* User card */}
      <section className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 text-center md:col-span-1 md:self-start md:sticky md:top-6">
        <Avatar className="h-20 w-20 border-4 border-primary/10">
          <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
            {initials || "EC"}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="text-xl font-semibold">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Badge variant="secondary" className="gap-1.5">
          <Trophy className="h-3 w-3" />
          {level.emoji} {level.name}
        </Badge>
      </section>

      {/* Right column wrapper on desktop */}
      <div className="flex flex-col gap-5 md:col-span-2 md:gap-6">
      {/* Level progress */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <p className="text-3xl font-bold text-primary">
              {stats.totalPoints.toLocaleString("pt-BR")}
            </p>
            <p className="text-xs text-muted-foreground">pontos totais</p>
          </div>
          {level.next && (
            <p className="text-right text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {level.next.pointsToReach} pts
              </span>
              <br /> p/ {level.next.name}
            </p>
          )}
        </div>
        <Progress value={progress} className="h-2" />
      </section>

      {/* Stats row */}
      <section className="grid grid-cols-2 gap-3">
        <StatCell
          icon={<Recycle className="h-5 w-5" />}
          value={stats.totalCount}
          label={stats.totalCount === 1 ? "descarte" : "descartes"}
        />
        <StatCell
          icon={<Weight className="h-5 w-5" />}
          value={`${stats.totalKg.toFixed(2)} kg`}
          label="evitados"
        />
      </section>

      {/* Personal info */}
      <section className="rounded-2xl border border-border bg-card">
        <header className="flex items-center gap-2 border-b border-border px-5 py-3">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Dados pessoais</h2>
        </header>
        <dl className="divide-y divide-border text-sm">
          <Row label="CPF (mascarado)" value={user.cpfMasked} />
          <Row
            label="Endereço"
            value={`${user.street}, ${user.number} · ${user.neighborhood}`}
          />
          <Row label="Cidade" value={`${user.city}/${user.state}`} />
          <Row label="CEP" value={user.cep} />
          <Row label="Tipo de descarte" value={labelType(user.disposalType)} />
          <Row
            label="Membro desde"
            value={new Date(user.memberSince).toLocaleDateString("pt-BR")}
          />
        </dl>
      </section>

      {/* History */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-border bg-card">
          <header className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold">Histórico de descartes</h2>
          </header>
          <ul className="divide-y divide-border">
            {history.map((h) => (
              <li key={h.id} className="px-5 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{h.productType}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {h.partnerName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary">
                      +{h.points} pts
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {h.weight.toFixed(2)} kg ·{" "}
                      {new Date(h.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Separator className="md:hidden" />

      {/* Sign out button — visible on mobile only (sidebar has logout on desktop) */}
      <Button
        variant="outline"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="text-destructive hover:text-destructive md:hidden"
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sair da conta
      </Button>
      </div>{/* /right column */}
      </div>{/* /grid */}
    </div>
  );
}

function StatCell({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{value}</dd>
    </div>
  );
}

function labelType(t: string): string {
  if (t === "MEDICATION") return "Medicamentos";
  if (t === "AGRICULTURAL") return "Produtos agrícolas";
  return "Medicamentos e agrícolas";
}
