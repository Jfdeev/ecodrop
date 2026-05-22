"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Award,
  Droplets,
  ChevronRight,
  Recycle,
  Sparkles,
  Trophy,
  Weight,
  MapPin,
  Gift,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getLevel, levelProgressPct } from "@/lib/levels";
import { cn } from "@/lib/utils";
import type { DashboardData } from "./types";

const MapView = dynamic(
  () => import("@/components/map-view").then((m) => m.MapView),
  { ssr: false, loading: () => <MapSkeleton /> },
);

export function DashboardClient({ data }: { data: DashboardData }) {
  const level = getLevel(data.stats.totalPoints);
  const progress = levelProgressPct(data.stats.totalPoints);
  const firstName = data.user.name.split(" ")[0];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-5 md:max-w-6xl md:gap-6 md:px-8 md:py-8">
      {/* Greeting */}
      <section className="flex items-center justify-between md:hidden">
        <div>
          <p className="text-sm text-muted-foreground">Olá,</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {firstName} {level.emoji}
          </h1>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Trophy className="h-3 w-3" /> {level.name}
        </Badge>
      </section>

      {/* Desktop greeting */}
      <section className="hidden items-end justify-between md:flex">
        <div>
          <p className="text-sm text-muted-foreground">Bem-vindo de volta,</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight lg:text-4xl">
            {firstName} {level.emoji}
          </h1>
        </div>
        <Badge variant="secondary" className="gap-1.5 px-3 py-1.5 text-sm">
          <Trophy className="h-4 w-4" /> {level.name}
        </Badge>
      </section>

      {/* Points hero card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-green-700 p-5 text-primary-foreground shadow-lg shadow-primary/20 md:p-8">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold md:text-5xl lg:text-6xl">
              {data.stats.totalPoints.toLocaleString("pt-BR")}
            </span>
            <span className="text-sm font-medium opacity-90 md:text-base">
              pontos
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
              <Recycle className="h-3.5 w-3.5" />
              {data.stats.totalCount}{" "}
              {data.stats.totalCount === 1 ? "descarte" : "descartes"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
              <Weight className="h-3.5 w-3.5" />
              {data.stats.totalKg.toFixed(2)} kg evitados
            </span>
          </div>
          {level.next && (
            <div className="mt-5 md:max-w-md">
              <div className="mb-1 flex justify-between text-xs opacity-90">
                <span>Próximo: {level.next.name}</span>
                <span>{level.next.pointsToReach} pts</span>
              </div>
              <Progress
                value={progress}
                className="h-1.5 bg-white/20 [&>*]:bg-white"
              />
            </div>
          )}
        </div>
      </section>

      {/* CTA: descartar — only mobile (sidebar has the button on desktop) */}
      <Button
        render={<Link href="/scan" />}
        size="lg"
        className="h-14 w-full justify-between gap-2 text-base font-semibold shadow-md shadow-primary/20 md:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <Droplets className="h-5 w-5" />
          Descartar agora
        </span>
        <ChevronRight className="h-5 w-5" />
      </Button>

      {/* Benefits row — full width on all viewports */}
      <section>
        <SectionHeader
          title="Benefícios"
          icon={<Gift className="h-4 w-4" />}
          href="/benefits"
        />
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {data.benefits.map((b) => {
            const canRedeem = data.stats.totalPoints >= b.pointsCost;
            return (
              <Link
                key={b.id}
                href="/benefits"
                className={cn(
                  "shrink-0 basis-[200px] rounded-xl border bg-card p-4 transition-all hover:shadow-sm md:basis-[240px]",
                  canRedeem
                    ? "border-primary/50"
                    : "border-border opacity-90",
                )}
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Award className="h-5 w-5" />
                </div>
                <p className="line-clamp-2 text-sm font-semibold">{b.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {b.partnerName}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      canRedeem ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {b.pointsCost} pts
                  </span>
                  {canRedeem && (
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Desktop 3-column grid below benefits */}
      <div className="grid gap-5 md:grid-cols-3 md:gap-6">
        {/* Featured partner */}
        {data.featuredPartners[0] && (
          <section className="md:col-span-1">
            <SectionHeader title="Parceiro em destaque" />
            <Link
              href="/map"
              className="block overflow-hidden rounded-2xl border border-border bg-card transition-all hover:shadow-sm"
            >
              <div className="aspect-[5/2] bg-gradient-to-br from-secondary to-accent" />
              <div className="p-4">
                <p className="text-sm font-semibold">
                  {data.featuredPartners[0].name}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {data.featuredPartners[0].description ||
                    "Ponto de coleta parceiro."}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {data.featuredPartners[0].neighborhood},{" "}
                    {data.featuredPartners[0].city}
                  </span>
                  <Badge variant="secondary" className="text-[10px]">
                    {labelOfType(data.featuredPartners[0].acceptedType)}
                  </Badge>
                </div>
              </div>
            </Link>
          </section>
        )}

        {/* Nearby map preview */}
        <section className="md:col-span-2">
          <SectionHeader
            title="Pontos próximos de coleta"
            href="/map"
            icon={<MapPin className="h-4 w-4" />}
          />
          <div className="map-wrapper overflow-hidden rounded-2xl border border-border">
            <div className="h-44 w-full md:h-72">
              <MapView partners={data.nearbyPartners} interactive={false} />
            </div>
          </div>
        </section>

        {/* Recent activity */}
        {data.recent.length > 0 && (
          <section className="md:col-span-3">
            <SectionHeader title="Atividade recente" href="/profile" />
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {data.recent.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{r.productType}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.partnerName} · {formatRelative(r.createdAt)}
                    </p>
                  </div>
                  <span className="font-semibold text-primary">
                    +{r.points} pts
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  href,
  icon,
}: {
  title: string;
  href?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/80">
        {icon}
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="text-xs font-medium text-primary hover:underline"
        >
          Ver todos →
        </Link>
      )}
    </div>
  );
}

function MapSkeleton() {
  return (
    <div className="h-44 w-full animate-pulse rounded-2xl bg-secondary md:h-72" />
  );
}

function labelOfType(t: string): string {
  if (t === "MEDICATION") return "Medicamentos";
  if (t === "AGRICULTURAL") return "Agrícolas";
  return "Medicamentos + Agrícolas";
}

function formatRelative(iso: string): string {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "hoje";
  if (days === 1) return "ontem";
  if (days < 7) return `${days} dias atrás`;
  return date.toLocaleDateString("pt-BR");
}
