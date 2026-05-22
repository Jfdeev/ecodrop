"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MapPin, QrCode, Trophy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Encontre um ponto",
    description:
      "Veja no mapa farmácias, cooperativas e EcoPontos parceiros mais próximos de você em Cariacica.",
    Icon: MapPin,
    color: "from-green-500 to-green-700",
  },
  {
    title: "Escaneie o QR Code",
    description:
      "Ao chegar no ponto, a maquininha gera um QR único após o descarte. Aponte sua câmera para escanear.",
    Icon: QrCode,
    color: "from-emerald-500 to-emerald-700",
  },
  {
    title: "Ganhe pontos e benefícios",
    description:
      "Acumule pontos a cada descarte e resgate descontos, mudas nativas, kits sustentáveis e muito mais.",
    Icon: Trophy,
    color: "from-teal-500 to-teal-700",
  },
];

export function OnboardingClient() {
  const router = useRouter();
  const { update } = useSession();
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();

  const isLast = step === STEPS.length - 1;
  const cur = STEPS[step];

  const finish = () => {
    startTransition(async () => {
      const res = await fetch("/api/onboarding", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { onboardedAt: string };
        await update({ onboardedAt: data.onboardedAt });
      }
      router.push("/dashboard");
      router.refresh();
    });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md flex-col px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <Progress
          value={((step + 1) / STEPS.length) * 100}
          className="h-1 flex-1"
        />
        <Button
          variant="ghost"
          size="sm"
          className="ml-3"
          disabled={isPending}
          onClick={finish}
        >
          Pular
        </Button>
      </div>

      <div
        className={cn(
          "mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br text-primary-foreground shadow-lg shadow-primary/30",
          cur.color,
        )}
      >
        <cur.Icon className="h-14 w-14" />
      </div>

      <div className="flex-1">
        <h1 className="text-center text-3xl font-bold tracking-tight">
          {cur.title}
        </h1>
        <p className="mx-auto mt-3 max-w-xs text-balance text-center text-sm text-muted-foreground">
          {cur.description}
        </p>
      </div>

      <div className="my-6 flex justify-center gap-2">
        {STEPS.map((_, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            aria-label={`Ir para passo ${i + 1}`}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === step ? "w-8 bg-primary" : "w-1.5 bg-border",
            )}
          />
        ))}
      </div>

      <div className="flex gap-3">
        {step > 0 && (
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            className="flex-1"
            disabled={isPending}
          >
            Voltar
          </Button>
        )}
        {isLast ? (
          <Button
            onClick={finish}
            disabled={isPending}
            className="flex-1"
            size="lg"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Começar a usar
          </Button>
        ) : (
          <Button
            onClick={() => setStep((s) => s + 1)}
            className="flex-1"
            size="lg"
          >
            Próximo
          </Button>
        )}
      </div>
    </div>
  );
}
