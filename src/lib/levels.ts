export type LevelTier = "STARTER" | "GUARDIAN" | "HERO";

export type Level = {
  tier: LevelTier;
  name: string;
  emoji: string;
  min: number;
  max: number | null;
  next: { name: string; pointsToReach: number } | null;
};

const LEVELS: Omit<Level, "next">[] = [
  { tier: "STARTER", name: "Iniciante", emoji: "🌱", min: 0, max: 499 },
  {
    tier: "GUARDIAN",
    name: "Eco Guardião",
    emoji: "🍃",
    min: 500,
    max: 1999,
  },
  { tier: "HERO", name: "Eco Hero", emoji: "🌳", min: 2000, max: null },
];

export function getLevel(points: number): Level {
  const idx = LEVELS.findIndex(
    (l) => points >= l.min && (l.max === null || points <= l.max),
  );
  const safeIdx = idx === -1 ? 0 : idx;
  const cur = LEVELS[safeIdx];
  const upcoming = LEVELS[safeIdx + 1];
  return {
    ...cur,
    next: upcoming
      ? { name: upcoming.name, pointsToReach: upcoming.min - points }
      : null,
  };
}

export function levelProgressPct(points: number): number {
  const cur = getLevel(points);
  if (cur.max === null) return 100;
  const span = cur.max - cur.min + 1;
  const into = points - cur.min;
  return Math.min(100, Math.max(0, Math.round((into / span) * 100)));
}
