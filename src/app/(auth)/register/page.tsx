import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RegisterWizard } from "./register-wizard";

export const metadata: Metadata = {
  title: "Criar conta — EcoDrop",
};

export default function RegisterPage() {
  return (
    <Card className="shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Crie sua conta EcoDrop</CardTitle>
        <p className="text-sm text-muted-foreground">
          Leva menos de 1 minuto. Sem custo.
        </p>
      </CardHeader>
      <CardContent>
        <RegisterWizard />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Já tem conta?{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Entrar
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
