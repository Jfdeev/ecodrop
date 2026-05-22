import { config } from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Configure .env.local first.");
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema });

async function main() {
  console.log("🌱 Seeding EcoDrop database...");

  // Limpa dados anteriores (idempotente para dev)
  console.log("  → Limpando tabelas existentes...");
  await db.delete(schema.disposals);
  await db.delete(schema.partners);
  await db.delete(schema.benefits);

  console.log("  → Inserindo parceiros em Cariacica/ES...");
  await db.insert(schema.partners).values([
    {
      name: "Drogaria São Paulo - Campo Grande",
      acceptedType: "MEDICATION",
      street: "Av. Mário Gurgel",
      number: "1234",
      neighborhood: "Campo Grande",
      latitude: -20.3346,
      longitude: -40.3447,
      featured: true,
      description:
        "Maior rede de drogarias do país. Aceita medicamentos vencidos de uso humano em coletor próprio.",
      openingHours: "Seg-Sáb: 7h–22h • Dom: 8h–20h",
    },
    {
      name: "Farmácia Pague Menos - Itacibá",
      acceptedType: "MEDICATION",
      street: "Rua Expedito Garcia",
      number: "500",
      neighborhood: "Itacibá",
      latitude: -20.3015,
      longitude: -40.3622,
      featured: false,
      description:
        "Ponto de coleta de medicamentos vencidos. Procure a farmacêutica responsável.",
      openingHours: "Seg-Sáb: 7h–23h",
    },
    {
      name: "Drogasil - Shopping Moxuara",
      acceptedType: "MEDICATION",
      street: "Rod. BR-262, km 7,5",
      number: "S/N",
      neighborhood: "Jardim América",
      latitude: -20.3225,
      longitude: -40.37,
      featured: false,
      description: "Loja dentro do Shopping Moxuara. Coletor próximo ao caixa.",
      openingHours: "Seg-Dom: 10h–22h",
    },
    {
      name: "Coopeavi - Loja Cariacica",
      acceptedType: "AGRICULTURAL",
      street: "Rod. José Sette",
      number: "1500",
      neighborhood: "Porto de Santana",
      latitude: -20.271,
      longitude: -40.418,
      featured: true,
      description:
        "Cooperativa de produtores rurais. Recebe embalagens vazias de agrotóxicos (tríplice lavagem).",
      openingHours: "Seg-Sex: 7h30–17h30 • Sáb: 7h30–12h",
    },
    {
      name: "Casa do Agricultor ES",
      acceptedType: "AGRICULTURAL",
      street: "Av. Civit",
      number: "320",
      neighborhood: "Rio Marinho",
      latitude: -20.289,
      longitude: -40.405,
      featured: false,
      description:
        "Recebe embalagens de defensivos agrícolas devidamente lavadas.",
      openingHours: "Seg-Sex: 8h–18h • Sáb: 8h–12h",
    },
    {
      name: "UBS Alto Lage",
      acceptedType: "MEDICATION",
      street: "Rua Antônio Athaide",
      number: "100",
      neighborhood: "Alto Lage",
      latitude: -20.301,
      longitude: -40.338,
      featured: false,
      description:
        "Unidade Básica de Saúde — coleta de medicamentos vencidos para descarte adequado pela SESA.",
      openingHours: "Seg-Sex: 7h–17h",
    },
    {
      name: "Drogaria Santa Marta",
      acceptedType: "MEDICATION",
      street: "Rua Carmem M. Caçador",
      number: "45",
      neighborhood: "Bandeirantes",
      latitude: -20.345,
      longitude: -40.355,
      featured: false,
      description: "Drogaria de bairro participante do programa EcoDrop.",
      openingHours: "Seg-Sáb: 7h–21h",
    },
    {
      name: "Agropecuária Capixaba",
      acceptedType: "AGRICULTURAL",
      street: "Rua Nova Rosa",
      number: "888",
      neighborhood: "Nova Rosa da Penha",
      latitude: -20.258,
      longitude: -40.392,
      featured: false,
      description: "Recebe embalagens de agrotóxicos e veterinários.",
      openingHours: "Seg-Sex: 8h–18h",
    },
    {
      name: "EcoPonto Municipal Cariacica",
      acceptedType: "BOTH",
      street: "Av. Mário Gurgel",
      number: "S/N",
      neighborhood: "Cariacica Sede",
      latitude: -20.263,
      longitude: -40.417,
      featured: true,
      description:
        "Ponto oficial da prefeitura. Recebe medicamentos vencidos, embalagens agrícolas e outros resíduos especiais.",
      openingHours: "Seg-Sáb: 8h–17h",
    },
    {
      name: "Drogaria Globo",
      acceptedType: "MEDICATION",
      street: "Av. Castelo Branco",
      number: "210",
      neighborhood: "Castelo Branco",
      latitude: -20.318,
      longitude: -40.349,
      featured: false,
      description: "Coletor próprio para descarte responsável.",
      openingHours: "Seg-Sáb: 7h–22h • Dom: 9h–14h",
    },
  ]);

  console.log("  → Inserindo benefícios...");
  await db.insert(schema.benefits).values([
    {
      title: "10% OFF em medicamentos de uso contínuo",
      description:
        "Cupom válido em qualquer Drogasil de Cariacica. Limitado a uma compra.",
      pointsCost: 300,
      partnerName: "Drogasil",
    },
    {
      title: "R$ 20 OFF na Coopeavi",
      description:
        "Desconto em insumos agrícolas em qualquer loja Coopeavi do ES.",
      pointsCost: 500,
      partnerName: "Coopeavi",
    },
    {
      title: "Kit Eco-Bag EcoDrop",
      description: "Sacola ecológica reutilizável + ímã com pontos de coleta.",
      pointsCost: 800,
      partnerName: "EcoDrop",
    },
    {
      title: "1 muda nativa do Cerrado Capixaba",
      description: "Retire na sede da Secretaria de Meio Ambiente de Cariacica.",
      pointsCost: 200,
      partnerName: "Prefeitura de Cariacica",
    },
    {
      title: "15% OFF na Pague Menos",
      description: "Desconto em produtos de higiene e cuidados pessoais.",
      pointsCost: 400,
      partnerName: "Pague Menos",
    },
    {
      title: "Camiseta Eco Hero",
      description: "Camiseta exclusiva para nível Eco Hero.",
      pointsCost: 2000,
      partnerName: "EcoDrop",
    },
  ]);

  console.log("✅ Seed concluído com sucesso!");
}

main()
  .catch((err) => {
    console.error("❌ Erro no seed:", err);
    process.exit(1);
  })
  .then(() => process.exit(0));
