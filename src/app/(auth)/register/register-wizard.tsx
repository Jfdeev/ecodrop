"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { Loader2, Pill, Sprout, Recycle, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  registerStep1Schema,
  registerStep2Schema,
  registerStep3Schema,
  sanitizeCep,
  formatCep,
  sanitizeCpf,
  formatCpf,
  type RegisterInput,
} from "@/lib/validators";
import { lookupCep } from "@/lib/viacep";
import { cn } from "@/lib/utils";
import { z } from "zod";

type Step1 = z.infer<typeof registerStep1Schema>;
type Step2 = z.infer<typeof registerStep2Schema>;
type Step3 = z.infer<typeof registerStep3Schema>;

export function RegisterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<RegisterInput>>({});
  const [isPending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Passo {step} de 3</span>
          <span>{Math.round((step / 3) * 100)}%</span>
        </div>
        <Progress value={(step / 3) * 100} className="h-1.5" />
      </div>

      {step === 1 && (
        <Step1Form
          defaults={data}
          onNext={(values) => {
            setData((d) => ({ ...d, ...values }));
            setStep(2);
          }}
        />
      )}
      {step === 2 && (
        <Step2Form
          defaults={data}
          onBack={() => setStep(1)}
          onNext={(values) => {
            setData((d) => ({ ...d, ...values }));
            setStep(3);
          }}
        />
      )}
      {step === 3 && (
        <Step3Form
          defaults={data}
          isPending={isPending}
          submitError={submitError}
          onBack={() => setStep(2)}
          onSubmit={(values) => {
            const merged = { ...data, ...values } as RegisterInput;
            setSubmitError(null);
            startTransition(async () => {
              const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(merged),
              });
              if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                setSubmitError(err?.error || "Falha ao criar conta");
                toast.error("Falha ao criar conta", {
                  description: err?.error,
                });
                return;
              }
              toast.success("Conta criada!", {
                description: "Vamos te direcionar para o onboarding.",
              });
              const signRes = await signIn("credentials", {
                email: merged.email,
                password: merged.password,
                redirect: false,
              });
              if (signRes?.error) {
                router.push("/login");
                return;
              }
              router.push("/onboarding");
              router.refresh();
            });
          }}
        />
      )}
    </div>
  );
}

function Step1Form({
  defaults,
  onNext,
}: {
  defaults: Partial<RegisterInput>;
  onNext: (values: Step1) => void;
}) {
  const form = useForm<Step1>({
    resolver: zodResolver(registerStep1Schema),
    defaultValues: {
      name: defaults.name || "",
      email: defaults.email || "",
      password: defaults.password || "",
      confirmPassword: defaults.confirmPassword || "",
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onNext)}
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome completo</FormLabel>
              <FormControl>
                <Input
                  placeholder="Maria da Silva"
                  autoComplete="name"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="voce@exemplo.com"
                  autoComplete="email"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Pelo menos 8 caracteres"
                  autoComplete="new-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirme a senha</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="new-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="mt-2">
          Continuar
        </Button>
      </form>
    </Form>
  );
}

function Step2Form({
  defaults,
  onBack,
  onNext,
}: {
  defaults: Partial<RegisterInput>;
  onBack: () => void;
  onNext: (values: Step2) => void;
}) {
  const [cepLoading, setCepLoading] = useState(false);
  const form = useForm<Step2>({
    resolver: zodResolver(registerStep2Schema),
    defaultValues: {
      cpf: defaults.cpf ? formatCpf(defaults.cpf) : "",
      cep: defaults.cep ? formatCep(defaults.cep) : "",
      street: defaults.street || "",
      number: defaults.number || "",
      neighborhood: defaults.neighborhood || "",
      city: defaults.city || "",
      state: defaults.state || "",
    },
  });

  const handleCepBlur = async (cep: string) => {
    const digits = sanitizeCep(cep);
    if (digits.length !== 8) return;
    setCepLoading(true);
    const result = await lookupCep(digits);
    setCepLoading(false);
    if (!result) {
      form.setError("cep", { message: "CEP não encontrado" });
      return;
    }
    form.clearErrors("cep");
    if (result.street) form.setValue("street", result.street);
    if (result.neighborhood)
      form.setValue("neighborhood", result.neighborhood);
    if (result.city) form.setValue("city", result.city);
    if (result.state) form.setValue("state", result.state);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((v) =>
          onNext({
            ...v,
            cpf: sanitizeCpf(v.cpf),
            cep: sanitizeCep(v.cep),
          }),
        )}
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="cpf"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CPF</FormLabel>
              <FormControl>
                <Input
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  value={field.value}
                  onChange={(e) => {
                    const formatted = formatCpf(e.target.value);
                    field.onChange(formatted);
                  }}
                  onBlur={field.onBlur}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="cep"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                CEP {cepLoading && <span className="text-xs text-muted-foreground">(buscando...)</span>}
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="00000-000"
                  inputMode="numeric"
                  value={field.value}
                  onChange={(e) => field.onChange(formatCep(e.target.value))}
                  onBlur={(e) => {
                    field.onBlur();
                    handleCepBlur(e.target.value);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-[1fr_120px] gap-3">
          <FormField
            control={form.control}
            name="street"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rua</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Número</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="neighborhood"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bairro</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-[1fr_80px] gap-3">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cidade</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="state"
            render={({ field }) => (
              <FormItem>
                <FormLabel>UF</FormLabel>
                <FormControl>
                  <Input maxLength={2} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="mt-2 flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="flex-1"
          >
            Voltar
          </Button>
          <Button type="submit" className="flex-1">
            Continuar
          </Button>
        </div>
      </form>
    </Form>
  );
}

function Step3Form({
  defaults,
  isPending,
  submitError,
  onBack,
  onSubmit,
}: {
  defaults: Partial<RegisterInput>;
  isPending: boolean;
  submitError: string | null;
  onBack: () => void;
  onSubmit: (values: Step3) => void;
}) {
  const form = useForm<Step3>({
    resolver: zodResolver(registerStep3Schema),
    defaultValues: {
      disposalType: defaults.disposalType || "BOTH",
    },
  });
  const selected = form.watch("disposalType");

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <div>
          <p className="text-sm font-medium">O que você pretende descartar?</p>
          <p className="text-xs text-muted-foreground">
            Você pode mudar isso depois nas configurações.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {(
            [
              {
                value: "MEDICATION",
                label: "Medicamentos vencidos",
                description: "Comprimidos, xaropes, pomadas, etc.",
                Icon: Pill,
              },
              {
                value: "AGRICULTURAL",
                label: "Produtos agrícolas",
                description: "Embalagens de defensivos, agrotóxicos.",
                Icon: Sprout,
              },
              {
                value: "BOTH",
                label: "Ambos",
                description: "Quero descartar os dois tipos.",
                Icon: Recycle,
              },
            ] as const
          ).map((opt) => {
            const isActive = selected === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => form.setValue("disposalType", opt.value)}
                className={cn(
                  "relative flex items-start gap-3 rounded-xl border-2 p-4 text-left transition-all",
                  isActive
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <div
                  className={cn(
                    "rounded-full p-2",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-primary",
                  )}
                >
                  <opt.Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {opt.description}
                  </p>
                </div>
                {isActive && (
                  <Check className="h-5 w-5 shrink-0 text-primary" />
                )}
              </button>
            );
          })}
        </div>
        {submitError && (
          <p className="text-sm text-destructive" role="alert">
            {submitError}
          </p>
        )}
        <div className="mt-2 flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isPending}
            className="flex-1"
          >
            Voltar
          </Button>
          <Button type="submit" disabled={isPending} className="flex-1">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Criar conta
          </Button>
        </div>
      </form>
    </Form>
  );
}
