import type { Metadata } from "next";
import { db, partners } from "@/db";
import { GeneratorClient } from "./generator-client";

export const metadata: Metadata = {
  title: "QR Generator (Admin) — EcoDrop",
};

export default async function QrGeneratorPage() {
  const all = await db.select().from(partners);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          QR Generator (admin/dev)
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gera um QR Code válido para simular o coletor do parceiro. Cada QR só
          pode ser usado uma vez.
        </p>
      </div>
      <GeneratorClient
        partners={all.map((p) => ({
          id: p.id,
          name: p.name,
          acceptedType: p.acceptedType,
          neighborhood: p.neighborhood,
        }))}
      />
    </div>
  );
}
