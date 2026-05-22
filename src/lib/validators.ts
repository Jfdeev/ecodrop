import { z } from "zod";

export function sanitizeCpf(cpf: string): string {
  return cpf.replace(/\D/g, "");
}

export function maskCpf(cpf: string): string {
  const digits = sanitizeCpf(cpf);
  if (digits.length !== 11) return cpf;
  return `${digits.slice(0, 3)}.***.***-${digits.slice(9, 11)}`;
}

export function formatCpf(cpf: string): string {
  const d = sanitizeCpf(cpf);
  if (d.length !== 11) return cpf;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}

export function isValidCpf(cpf: string): boolean {
  const d = sanitizeCpf(cpf);
  if (d.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(d)) return false;

  const calc = (slice: number) => {
    let sum = 0;
    for (let i = 0; i < slice; i++) {
      sum += parseInt(d[i], 10) * (slice + 1 - i);
    }
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };

  return calc(9) === parseInt(d[9], 10) && calc(10) === parseInt(d[10], 10);
}

export function sanitizeCep(cep: string): string {
  return cep.replace(/\D/g, "");
}

export function formatCep(cep: string): string {
  const d = sanitizeCep(cep);
  if (d.length !== 8) return cep;
  return `${d.slice(0, 5)}-${d.slice(5, 8)}`;
}

export const cpfSchema = z
  .string()
  .min(1, "CPF é obrigatório")
  .refine((v) => isValidCpf(v), "CPF inválido");

export const cepSchema = z
  .string()
  .min(1, "CEP é obrigatório")
  .refine((v) => sanitizeCep(v).length === 8, "CEP deve ter 8 dígitos");

export const passwordSchema = z
  .string()
  .min(8, "Senha deve ter pelo menos 8 caracteres")
  .regex(/[A-Za-z]/, "Senha deve conter letras")
  .regex(/[0-9]/, "Senha deve conter números");

export const registerStep1Schema = z
  .object({
    name: z.string().trim().min(2, "Nome muito curto"),
    email: z.string().email("Email inválido"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Senhas não coincidem",
    path: ["confirmPassword"],
  });

export const registerStep2Schema = z.object({
  cpf: cpfSchema,
  cep: cepSchema,
  street: z.string().min(1, "Rua é obrigatória"),
  number: z.string().min(1, "Número é obrigatório"),
  neighborhood: z.string().min(1, "Bairro é obrigatório"),
  city: z.string().min(1, "Cidade é obrigatória"),
  state: z.string().length(2, "UF inválida"),
});

export const registerStep3Schema = z.object({
  disposalType: z.enum(["MEDICATION", "AGRICULTURAL", "BOTH"]),
});

export const registerSchema = registerStep1Schema
  .and(registerStep2Schema)
  .and(registerStep3Schema);

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export type LoginInput = z.infer<typeof loginSchema>;
