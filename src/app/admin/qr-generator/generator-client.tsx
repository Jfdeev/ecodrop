"use client";

import { useState, useTransition } from "react";
import QRCode from "qrcode";
import { Loader2, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PartnerOption = {
  id: string;
  name: string;
  acceptedType: string;
  neighborhood: string;
};

const PRODUCT_TYPES = [
  "Medicamento - Antibiótico",
  "Medicamento - Analgésico",
  "Medicamento - Cardiovascular",
  "Medicamento - Genérico vencido",
  "Embalagem agrícola - Defensivo",
  "Embalagem agrícola - Fertilizante",
  "Embalagem veterinária",
];

export function GeneratorClient({ partners }: { partners: PartnerOption[] }) {
  const [partnerId, setPartnerId] = useState(partners[0]?.id ?? "");
  const [productType, setProductType] = useState(PRODUCT_TYPES[0]);
  const [weightKg, setWeightKg] = useState("0.250");
  const [token, setToken] = useState<string | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const generate = () => {
    if (!partnerId) {
      toast.error("Selecione um parceiro");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/admin/qr-generator/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId,
          productType,
          weightKg: Number(weightKg),
        }),
      });
      if (!res.ok) {
        toast.error("Falha ao gerar QR");
        return;
      }
      const { token: jwt } = (await res.json()) as { token: string };
      setToken(jwt);
      const url = await QRCode.toDataURL(jwt, {
        width: 320,
        margin: 2,
        color: { dark: "#0F172A", light: "#FFFFFF" },
      });
      setDataUrl(url);
    });
  };

  const copyToken = async () => {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    toast.success("Token copiado!");
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Configurar descarte</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Parceiro</Label>
            <Select value={partnerId} onValueChange={(v) => v && setPartnerId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um parceiro" />
              </SelectTrigger>
              <SelectContent>
                {partners.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} — {p.neighborhood}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Tipo de produto</Label>
            <Select value={productType} onValueChange={(v) => v && setProductType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRODUCT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="w">Peso (kg)</Label>
            <Input
              id="w"
              type="number"
              step="0.01"
              min="0.01"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
          </div>
          <Button onClick={generate} disabled={isPending}>
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Gerar QR Code
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>QR Code (válido por 10 minutos)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {dataUrl ? (
            <>
              <img
                src={dataUrl}
                alt="QR Code"
                className="rounded-lg border border-border"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={copyToken}
                className="w-full"
              >
                <Copy className="mr-2 h-4 w-4" />
                Copiar token JWT
              </Button>
              {token && (
                <p className="line-clamp-3 break-all text-[10px] text-muted-foreground">
                  {token}
                </p>
              )}
            </>
          ) : (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Configure e clique em &quot;Gerar QR Code&quot;
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
