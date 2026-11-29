import { roleById, type CodeLevel, type Role } from "@/data/roles";
import { QUIZ } from "@/data/quiz";

export type SkillLevel = "basics" | "comfortable";
export type KnownSkill = { id: string; level: SkillLevel };
export type CodeComfort = "love" | "little" | "none";
export type RoleMode = "focus" | "blend";

/** Days a known skill saves: Basics 1, Comfortable 2. */
export const DAYS_SAVED: Record<SkillLevel, number> = { basics: 1, comfortable: 2 };
export const BLEND_SPLITS = [90, 80, 70, 50] as const;
export const MIN_DAYS = 15;
export const MAX_DAYS = 180;

export function daysSaved(known: KnownSkill[], onlySkillIds?: string[]) {
  return known.filter((k) => !onlySkillIds || onlySkillIds.includes(k.id)).reduce((s, k) => s + DAYS_SAVED[k.level], 0);
}

/** Shared skills as a share of all skills both roles need (0..100). */
export function skillOverlap(a: Role, b: Role) {
  const A = new Set(a.skillIds);
  const shared = b.skillIds.filter((s) => A.has(s)).length;
  const union = new Set([...a.skillIds, ...b.skillIds]).size;
  return union ? Math.round((shared / union) * 100) : 0;
}

export function sharedSkills(a: Role, b: Role) {
  return a.skillIds.filter((s) => b.skillIds.includes(s));
}

/** Which roles fit a code comfort answer. */
export function matchesComfort(comfort: CodeComfort | null, code: CodeLevel) {
  if (!comfort || comfort === "love") return true;
  if (comfort === "little") return code !== "high";
  return code === "none";
}

export function hoursPerDay(h: string | null) {
  if (!h) return 2;
  const n = parseInt(h, 10);
  return Number.isFinite(n) && n > 0 ? n : 2;
}

export type PlanInput = { roleIds: string[]; mode: RoleMode; split: number; known: KnownSkill[]; hours: string | null };
export type PlanBreakdown = { base: number; known: number; blend: number; hoursFactor: number; total: number };

/**
 * Suggested days. Role days assume 2 hrs/day.
 * Blend adds the 2nd role's unique skills, weighted by its share of the split.
 * Known skills only subtract when the plan uses them.
 */
export function planDays({ roleIds, mode, split, known, hours }: PlanInput): PlanBreakdown {
  const r1 = roleIds[0] ? roleById(roleIds[0]) : undefined;
  const r2 = roleIds[1] ? roleById(roleIds[1]) : undefined;
  if (!r1) return { base: 0, known: 0, blend: 0, hoursFactor: 1, total: 0 };
  const base = r1.days;
  let blend = 0;
  let used = r1.skillIds;
  if (mode === "blend" && r2) {
    const unique = r2.skillIds.filter((s) => !r1.skillIds.includes(s)).length;
    const uniqueRatio = r2.skillIds.length ? unique / r2.skillIds.length : 0;
    blend = Math.round(r2.days * uniqueRatio * ((100 - split) / 100));
    used = [...new Set([...r1.skillIds, ...r2.skillIds])];
  }
  const knownDays = daysSaved(known, used);
  const hoursFactor = 2 / hoursPerDay(hours);
  const total = Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round((base - knownDays + blend) * hoursFactor)));
  return { base, known: knownDays, blend, hoursFactor, total };
}

export type Pace = "great" | "tight" | "fast";
/** ≥90% of suggested: great; ≥70%: tight; otherwise too fast. */
export function paceFor(chosen: number, suggested: number): Pace {
  if (chosen >= suggested * 0.9) return "great";
  if (chosen >= suggested * 0.7) return "tight";
  return "fast";
}

/** Quiz: answers per question in rank order. 1st answer 2 points, 2nd 1 point. */
export function scoreQuiz(answers: Record<string, string[]>) {
  const scores = new Map<string, number>();
  for (const q of QUIZ) {
    const picked = answers[q.id] ?? [];
    picked.slice(0, 2).forEach((optId, i) => {
      const opt = q.options.find((o) => o.id === optId);
      if (!opt) return;
      const pts = i === 0 ? 2 : 1;
      for (const r of opt.roles) scores.set(r, (scores.get(r) ?? 0) + pts);
    });
  }
  const sorted = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted[0]?.[1] ?? 0;
  return sorted.map(([id, score]) => ({ id, score, match: top ? Math.round(58 + 39 * (score / top)) : 0 }));
}
