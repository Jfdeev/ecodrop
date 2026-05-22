import Link from "next/link";
import { Leaf, MapPin, QrCode, Award, Droplets } from "lucide-react";
import { EcoDropLogo } from "@/components/ecodrop-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-secondary/40 lg:flex-row">
      {/* Branding panel — desktop only */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary to-green-700 p-12 text-primary-foreground lg:flex lg:w-[45%] lg:flex-col lg:justify-between xl:w-[40%]">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

        <div className="relative">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-semibold tracking-tight"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
              <Droplets className="h-5 w-5" />
            </span>
            <span>
              Eco<span className="text-green-100">Drop</span>
            </span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <Leaf className="h-3.5 w-3.5" />
            Cariacica / Espírito Santo
          </span>
          <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Descarte certo,{" "}
            <span className="text-green-100">recompensa garantida</span>
          </h2>
          <p className="mt-4 text-base text-primary-foreground/85">
            Junte-se à comunidade que transforma descarte responsável em
            benefícios reais, e ajuda a manter rios e solo capixabas livres de
            contaminação.
          </p>

          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <MapPin className="h-4 w-4" />
              </span>
              <span>
                <strong className="block font-semibold">
                  Encontre um ponto
                </strong>
                <span className="text-primary-foreground/80">
                  Farmácias, cooperativas e EcoPontos parceiros próximos.
                </span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <QrCode className="h-4 w-4" />
              </span>
              <span>
                <strong className="block font-semibold">
                  Escaneie o QR Code
                </strong>
                <span className="text-primary-foreground/80">
                  A maquininha do parceiro gera um QR único após o descarte.
                </span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Award className="h-4 w-4" />
              </span>
              <span>
                <strong className="block font-semibold">
                  Acumule e resgate
                </strong>
                <span className="text-primary-foreground/80">
                  Pontos viram cupons, mudas nativas e kits sustentáveis.
                </span>
              </span>
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/60">
          Em conformidade com PNRS (Lei 12.305/10) e RDC ANVISA 222/18.
        </p>
      </aside>

      {/* Form side */}
      <div className="flex flex-1 flex-col">
        <header className="border-b border-border bg-background lg:hidden">
          <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
            <EcoDropLogo />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
        <footer className="border-t border-border py-4">
          <div className="mx-auto max-w-6xl px-4 text-center text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              ← Voltar para a página inicial
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
