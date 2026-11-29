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

/* ===================== XP, streaks, tasks ===================== */
export const XP = { task: 50, day: 100, projectDay: 200, focus: 25 } as const;
export const dayCompleteXp = (kind: "learn" | "revision" | "project") => (kind === "project" ? XP.projectDay : XP.day);

/** One freeze per week covers exactly one missed day; more misses reset the streak. */
export function applyMissed(streak: number, freezesLeft: number, missed: number) {
  if (missed <= 0) return { streak, freezesLeft, usedFreeze: false };
  if (missed === 1 && freezesLeft > 0) return { streak, freezesLeft: freezesLeft - 1, usedFreeze: true };
  return { streak: 0, freezesLeft, usedFreeze: false };
}

export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function daysBetween(a: string, b: string) {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by!, bm! - 1, bd!) - Date.UTC(ay!, am! - 1, ad!)) / 86400000);
}
/** Days skipped between the last active day and today (yesterday active → 0). */
export const missedDays = (lastActive: string | null, today: string) => (lastActive ? Math.max(0, daysBetween(lastActive, today) - 1) : 0);
/** Monday of the date's week, as an ISO date. */
export function weekKey(d: Date) {
  const m = new Date(d);
  m.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDate(m);
}

export type TaskDef = { id: string; label: string };
export function dayTasks(kind: "learn" | "revision" | "project"): TaskDef[] {
  if (kind === "project") return [{ id: "plan", label: "Plan the features" }, { id: "build", label: "Build the project" }, { id: "share", label: "Push it to GitHub" }];
  if (kind === "revision") return [{ id: "video", label: "Re-watch your weak topics" }, { id: "practice", label: "Redo one practice task" }, { id: "quiz", label: "Retake a mini quiz" }];
  return [{ id: "video", label: "Watch the video" }, { id: "practice", label: "Do the practice task" }, { id: "quiz", label: "Pass the mini quiz" }];
}
