"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Pill, Sprout, Recycle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Partner } from "@/db";

const MapView = dynamic(
  () => import("@/components/map-view").then((m) => m.MapView),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full animate-pulse bg-secondary" />
    ),
  },
);

type Filter = "ALL" | "MEDICATION" | "AGRICULTURAL";

const FILTERS: { key: Filter; label: string; Icon: typeof Pill }[] = [
  { key: "ALL", label: "Todos", Icon: Recycle },
  { key: "MEDICATION", label: "Medicamentos", Icon: Pill },
  { key: "AGRICULTURAL", label: "Agrícolas", Icon: Sprout },
];

export function MapClient({ partners }: { partners: Partner[] }) {
  const [filter, setFilter] = useState<Filter>("ALL");

  const filtered = useMemo(() => {
    if (filter === "ALL") return partners;
    return partners.filter(
      (p) => p.acceptedType === filter || p.acceptedType === "BOTH",
    );
  }, [filter, partners]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-4 md:max-w-7xl md:gap-6 md:px-8 md:py-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Pontos de coleta
        </h1>
        <p className="text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "ponto" : "pontos"} em
          Cariacica/ES
        </p>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(({ key, label, Icon }) => {
          const active = filter === key;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors md:px-4 md:py-2 md:text-sm",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5 md:h-4 md:w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Side-by-side layout on desktop: map (2/3) + list (1/3) */}
      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        <div className="map-wrapper overflow-hidden rounded-2xl border border-border md:col-span-2 md:sticky md:top-6 md:self-start">
          <div className="h-72 w-full md:h-[calc(100vh-12rem)]">
            <MapView partners={filtered} interactive />
          </div>
        </div>

        <ul className="flex flex-col gap-2 md:col-span-1 md:max-h-[calc(100vh-12rem)] md:overflow-y-auto md:pr-2">
          {filtered.map((p) => (
            <li
              key={p.id}
              className="rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {p.street}, {p.number} · {p.neighborhood}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {labelOfType(p.acceptedType)}
                </Badge>
              </div>
              {p.openingHours && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {p.openingHours}
                </p>
              )}
              <div className="mt-3">
                <Button
                  render={
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  size="sm"
                  variant="outline"
                  className="w-full"
                >
                  Como chegar
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function labelOfType(t: string): string {
  if (t === "MEDICATION") return "Medicamentos";
  if (t === "AGRICULTURAL") return "Agrícolas";
  return "Medicamentos + Agrícolas";
}
