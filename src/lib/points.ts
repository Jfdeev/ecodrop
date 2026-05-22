export type DisposalCategory = "MEDICATION" | "AGRICULTURAL";

const BASE_POINTS: Record<DisposalCategory, number> = {
  MEDICATION: 50,
  AGRICULTURAL: 30,
};

export function categorizeProductType(
  productType: string,
): DisposalCategory {
  const t = productType.toLowerCase();
  if (
    t.includes("agro") ||
    t.includes("agríc") ||
    t.includes("agric") ||
    t.includes("defens") ||
    t.includes("vetern") ||
    t.includes("embalagem")
  ) {
    return "AGRICULTURAL";
  }
  return "MEDICATION";
}

export function calculatePoints(
  productType: string,
  weightKg: number,
): number {
  const cat = categorizeProductType(productType);
  const base = BASE_POINTS[cat];
  const weightBonus = Math.max(0, Math.floor((weightKg * 1000) / 10));
  return base + weightBonus;
}
