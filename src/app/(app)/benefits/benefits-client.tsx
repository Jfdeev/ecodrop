"use client";

import { Award, Gift, Lock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Benefit } from "@/db";

export function BenefitsClient({
  totalPoints,
  benefits,
}: {
  totalPoints: number;
  benefits: Benefit[];
}) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-4 md:max-w-6xl md:gap-6 md:px-8 md:py-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Benefícios
        </h1>
        <p className="mt-1 text-sm text-muted-foreground md:text-base">
          Você tem{" "}
          <span className="font-semibold text-primary">
            {totalPoints.toLocaleString("pt-BR")} pontos
          </span>{" "}
          para resgatar.
        </p>
      </header>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {benefits.map((b) => {
          const canRedeem = totalPoints >= b.pointsCost;
          return (
            <li
              key={b.id}
              className={cn(
                "overflow-hidden rounded-2xl border bg-card p-4 transition-all",
                canRedeem
                  ? "border-primary/50 shadow-sm"
                  : "border-border opacity-90",
              )}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "rounded-xl p-3",
                    canRedeem
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {canRedeem ? (
                    <Gift className="h-6 w-6" />
                  ) : (
                    <Lock className="h-6 w-6" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{b.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {b.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant="secondary" className="gap-1 text-[10px]">
                      <Award className="h-3 w-3" />
                      {b.partnerName}
                    </Badge>
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        canRedeem ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {b.pointsCost} pts
                    </span>
                  </div>
                </div>
              </div>
              <Button
                className="mt-3 w-full"
                disabled={!canRedeem}
                onClick={() =>
                  toast.success("Resgate solicitado!", {
                    description:
                      "Em breve um cupom será enviado para seu email.",
                  })
                }
              >
                {canRedeem ? (
                  <>
                    <Sparkles className="mr-1.5 h-4 w-4" />
                    Resgatar
                  </>
                ) : (
                  `Faltam ${(b.pointsCost - totalPoints).toLocaleString("pt-BR")} pts`
                )}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
