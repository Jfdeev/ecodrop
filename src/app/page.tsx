import Link from "next/link";
import {
  Droplets,
  MapPin,
  QrCode,
  Award,
  Leaf,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EcoDropLogo } from "@/components/ecodrop-logo";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <EcoDropLogo />
          <div className="flex items-center gap-2">
            <Button render={<Link href="/login" />} variant="ghost" size="sm">
              Entrar
            </Button>
            <Button render={<Link href="/register" />} size="sm">
              Criar conta
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-secondary to-background">
        <div className="absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_at_top,theme(colors.green.200/40%),transparent_70%)]" />
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 text-center md:py-24">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <Leaf className="h-3.5 w-3.5" />
            Programa ambiental — Cariacica/ES
          </span>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Descarte certo,{" "}
            <span className="text-primary">recompensa garantida</span>
          </h1>
          <p className="mt-6 max-w-xl text-balance text-base text-muted-foreground md:text-lg">
            Transforme medicamentos vencidos e embalagens agrícolas em pontos.
            Resgate benefícios com farmácias, cooperativas e parceiros locais.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              render={<Link href="/register" />}
              size="lg"
              className="px-8"
            >
              Começar agora
            </Button>
            <Button
              render={<Link href="/login" />}
              size="lg"
              variant="outline"
              className="px-8"
            >
              Já tenho conta
            </Button>
          </div>
          <div className="mt-12 grid w-full max-w-3xl grid-cols-3 gap-2 rounded-2xl border border-border bg-card p-4 text-center md:gap-6">
            <Stat value="1.2T" label="kg evitados em rios capixabas" />
            <div className="border-x border-border">
              <Stat value="40+" label="parceiros no Espírito Santo" />
            </div>
            <Stat value="100%" label="anônimo e LGPD-friendly" />
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="bg-background py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Como funciona
            </h2>
            <p className="mt-4 text-muted-foreground">
              Três passos simples para transformar descarte responsável em
              benefícios reais para você e para o planeta.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <StepCard
              icon={<MapPin className="h-6 w-6" />}
              step="01"
              title="Encontre um ponto"
              description="Veja no mapa o ponto de coleta parceiro mais próximo — farmácia, cooperativa ou EcoPonto municipal."
            />
            <StepCard
              icon={<QrCode className="h-6 w-6" />}
              step="02"
              title="Escaneie o QR Code"
              description="A maquininha do parceiro gera um QR único após o descarte. Aponte a câmera e confirme."
            />
            <StepCard
              icon={<Award className="h-6 w-6" />}
              step="03"
              title="Ganhe e resgate"
              description="Acumule pontos e troque por descontos, mudas nativas, kits sustentáveis e outros benefícios."
            />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="bg-secondary/50 py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Por que isso importa?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Medicamentos vencidos jogados no lixo comum acabam em aterros,
              contaminam o lençol freático e voltam para a torneira. Embalagens
              de agrotóxicos sem tríplice lavagem contaminam o solo por anos.
              Levar até um ponto certo é simples, gratuito e tem impacto direto.
            </p>
            <ul className="mt-6 space-y-3">
              <Bullet>Evita contaminação de rios e nascentes capixabas</Bullet>
              <Bullet>Reduz resistência microbiana por descarte irregular</Bullet>
              <Bullet>
                Em conformidade com a Lei 12.305/10 (PNRS) e Resolução RDC
                ANVISA 222/18
              </Bullet>
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3 text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold">Seus dados, seu controle</h3>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Cadastro mínimo, CPF criptografado em repouso e mascarado em toda
              interface (123.***.***-45). Você pode pedir exclusão a qualquer
              momento — LGPD em primeiro lugar.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-2xl font-semibold text-primary">+50 pts</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  por medicamento
                </p>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-2xl font-semibold text-primary">+30 pts</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  por embalagem agrícola
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-primary-foreground md:py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
          <Droplets className="h-12 w-12" />
          <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
            Pronto para a primeira gota?
          </h2>
          <p className="mt-3 max-w-lg text-primary-foreground/80">
            Crie sua conta em menos de 1 minuto. Sem custo, sem letra miúda.
          </p>
          <Button
            render={<Link href="/register" />}
            size="lg"
            variant="secondary"
            className="mt-8 px-8"
          >
            Criar minha conta
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground md:flex-row">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-primary" />
            <span>EcoDrop © {new Date().getFullYear()}</span>
          </div>
          <p className="text-xs">
            Conforme PNRS (Lei 12.305/10) e RDC ANVISA 222/18 · Cariacica/ES
          </p>
        </div>
      </footer>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2">
      <span className="text-2xl font-semibold text-primary md:text-3xl">
        {value}
      </span>
      <span className="text-xs text-muted-foreground md:text-sm">{label}</span>
    </div>
  );
}

function StepCard({
  icon,
  step,
  title,
  description,
}: {
  icon: React.ReactNode;
  step: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group relative rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md">
      <div className="absolute right-4 top-4 text-xs font-mono text-muted-foreground/60">
        {step}
      </div>
      <div className="mb-4 inline-flex rounded-full bg-primary/10 p-3 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {icon}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
      <span className="text-sm text-foreground/80">{children}</span>
    </li>
  );
}
