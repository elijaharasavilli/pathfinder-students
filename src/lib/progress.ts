export const LEVELS = [
  { level: 1, name: "Explorer", xp: 0 },
  { level: 2, name: "Learner", xp: 300 },
  { level: 3, name: "Tinkerer", xp: 700 },
  { level: 4, name: "Builder", xp: 1200 },
  { level: 5, name: "Debugger", xp: 1800 },
  { level: 6, name: "Engineer", xp: 2500 },
  { level: 7, name: "Specialist", xp: 3300 },
  { level: 8, name: "Strategist", xp: 4200 },
  { level: 9, name: "Mentor", xp: 5200 },
  { level: 10, name: "Architect", xp: 6300 },
] as const;

export function levelForXp(xp: number) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i]!.xp) idx = i;
  const cur = LEVELS[idx]!;
  const next = LEVELS[idx + 1];
  const progress = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { level: cur.level, name: cur.name, next: next ?? null, progress };
}

/** 0..1 growth of the tree from completed days. A seedling is never empty. */
export function treeGrowth(daysDone: number, totalDays: number) {
  const r = totalDays > 0 ? Math.min(Math.max(daysDone / totalDays, 0), 1) : 0;
  return 0.35 + 0.65 * r;
}

export type DayKind = "learn" | "revision" | "project";
/** Every 5th day is revision, every 6th a project (project wins). */
export function dayKind(dayNumber: number): DayKind {
  if (dayNumber % 6 === 0) return "project";
  if (dayNumber % 5 === 0) return "revision";
  return "learn";
}
