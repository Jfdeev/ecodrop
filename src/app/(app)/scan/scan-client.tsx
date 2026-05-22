"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Loader2,
  XCircle,
  ChevronLeft,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QrScanner } from "@/components/qr-scanner";
import { Dialog, DialogContent } from "@/components/ui/dialog";

type ResultData = {
  points: number;
  weightKg: number;
  productType: string;
  partnerName: string;
};

type ErrorData = {
  message: string;
  code: "invalid" | "expired" | "used";
};

export function ScanClient() {
  const router = useRouter();
  const [phase, setPhase] = useState<
    "intro" | "scanning" | "validating" | "success" | "error"
  >("intro");
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState<ErrorData | null>(null);
  const [manualToken, setManualToken] = useState("");

  const submit = async (token: string) => {
    setPhase("validating");
    try {
      const res = await fetch("/api/disposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError({
          message: json?.error ?? "Erro desconhecido",
          code: json?.code ?? "invalid",
        });
        setPhase("error");
        return;
      }
      setResult({
        points: json.disposal.points,
        weightKg: json.disposal.weightKg,
        productType: json.disposal.productType,
        partnerName: json.disposal.partnerName,
      });
      setPhase("success");
      toast.success(`+${json.disposal.points} pontos!`);
    } catch {
      setError({
        message: "Erro de conexão. Tente novamente.",
        code: "invalid",
      });
      setPhase("error");
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 px-4 py-4">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/dashboard")}
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          Voltar
        </Button>
        <h1 className="text-base font-semibold">Descartar</h1>
        <div className="w-16" />
      </div>

      {phase === "intro" && (
        <IntroState
          onStart={() => setPhase("scanning")}
          onManual={() =>
            manualToken.trim() && submit(manualToken.trim())
          }
          manualToken={manualToken}
          setManualToken={setManualToken}
        />
      )}

      {phase === "scanning" && (
        <ScanningState
          onCancel={() => setPhase("intro")}
          onDetect={(t) => submit(t)}
        />
      )}

      {phase === "validating" && <ValidatingState />}

      <Dialog
        open={phase === "success"}
        onOpenChange={(open) => {
          if (!open) {
            setResult(null);
            setPhase("intro");
            router.refresh();
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          {result && (
            <SuccessState
              data={result}
              onDone={() => {
                setResult(null);
                setPhase("intro");
                router.push("/dashboard");
                router.refresh();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={phase === "error"}
        onOpenChange={(open) => {
          if (!open) {
            setError(null);
            setPhase("intro");
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          {error && (
            <ErrorState
              data={error}
              onRetry={() => {
                setError(null);
                setPhase("scanning");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IntroState({
  onStart,
  onManual,
  manualToken,
  setManualToken,
}: {
  onStart: () => void;
  onManual: () => void;
  manualToken: string;
  setManualToken: (s: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-gradient-to-br from-primary to-green-700 p-6 text-primary-foreground">
        <Camera className="h-10 w-10" />
        <h2 className="mt-4 text-xl font-semibold">Aponte para o QR Code</h2>
        <p className="mt-2 text-sm opacity-90">
          A maquininha do ponto de coleta gera um QR único após o descarte.
          Aponte sua câmera e confirme.
        </p>
      </div>
      <Button size="lg" onClick={onStart} className="h-12">
        <Camera className="mr-2 h-5 w-5" />
        Abrir câmera
      </Button>

      <details className="mt-4 rounded-lg border border-border bg-card p-3 text-sm">
        <summary className="cursor-pointer font-medium text-muted-foreground">
          Sem câmera? Colar token manualmente (dev)
        </summary>
        <div className="mt-3 flex flex-col gap-2">
          <textarea
            placeholder="Cole o JWT do QR aqui..."
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            className="min-h-20 rounded-md border border-input bg-background p-2 font-mono text-xs"
          />
          <Button
            variant="secondary"
            disabled={!manualToken.trim()}
            onClick={onManual}
          >
            Validar token
          </Button>
        </div>
      </details>

      <p className="text-xs text-muted-foreground">
        Use{" "}
        <a
          href="/admin/qr-generator"
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          /admin/qr-generator
        </a>{" "}
        para gerar um QR de teste.
      </p>
    </div>
  );
}

function ScanningState({
  onCancel,
  onDetect,
}: {
  onCancel: () => void;
  onDetect: (token: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-border bg-black">
        <QrScanner onDetected={onDetect} />
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Enquadre o QR Code dentro da moldura
      </p>
      <Button variant="outline" onClick={onCancel}>
        Cancelar
      </Button>
    </div>
  );
}

function ValidatingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-12">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-medium">Validando QR Code...</p>
    </div>
  );
}

function SuccessState({
  data,
  onDone,
}: {
  data: ResultData;
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <div className="rounded-full bg-primary/10 p-3 text-primary">
        <CheckCircle2 className="h-10 w-10" />
      </div>
      <div className="flex items-baseline gap-1">
        <Sparkles className="h-5 w-5 text-primary" />
        <span className="text-4xl font-bold text-primary">
          +{data.points}
        </span>
        <span className="text-sm font-medium text-muted-foreground">pts</span>
      </div>
      <h3 className="text-lg font-semibold">Descarte registrado!</h3>
      <p className="text-sm text-muted-foreground">
        {data.productType} · {data.weightKg.toFixed(2)} kg
      </p>
      <p className="text-xs text-muted-foreground">em {data.partnerName}</p>
      <Button onClick={onDone} className="mt-4 w-full">
        Voltar ao início
      </Button>
    </div>
  );
}

function ErrorState({
  data,
  onRetry,
}: {
  data: ErrorData;
  onRetry: () => void;
}) {
  const titles = {
    invalid: "QR inválido",
    expired: "QR expirado",
    used: "QR já utilizado",
  };
  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <div className="rounded-full bg-destructive/10 p-3 text-destructive">
        <XCircle className="h-10 w-10" />
      </div>
      <h3 className="text-lg font-semibold">{titles[data.code]}</h3>
      <p className="text-sm text-muted-foreground">{data.message}</p>
      <Button onClick={onRetry} className="mt-4 w-full">
        Tentar novamente
      </Button>
    </div>
  );
}
