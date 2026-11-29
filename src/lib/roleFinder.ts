import { ROLES, type Role } from "@/data/roles";
import { FINDER_QUESTIONS, NOT_SURE, type FinderQuestion } from "@/data/roleFinder";
import { TYPE_IDS, type TypeId } from "@/data/thinkingTypes";
import type { CodeComfort } from "@/lib/plan";

export type FinderAnswers = Record<string, string[]>;
export type TypeProfile = Record<TypeId, number>;
export type Confidence = "high" | "medium" | "low";
export type Feedback = 10 | 0 | -10;
export type FinderResult = { at: string; profile: TypeProfile; primary: TypeId; secondary: TypeId; balanced: boolean; confidence: Confidence; top: string[] };

const zero = (): TypeProfile => ({ BUILD: 0, DESIGN: 0, DATA: 0, SECURE: 0, SYSTEMS: 0, PEOPLE: 0 });
const POINTS = [2, 1];

/** "Not sure" is exclusive: picking it clears others; picking another clears it. Max 2. */
export function selectAnswer(prev: string[], next: string[]): string[] {
  const added = next.find((x) => !prev.includes(x));
  if (added === NOT_SURE) return [NOT_SURE];
  return next.filter((x) => x !== NOT_SURE).slice(0, 2);
}

/** Raw points per type: 1st pick 2 points, 2nd 1 point, split by the option's weights. */
export function rawPoints(answers: FinderAnswers, questions: FinderQuestion[] = FINDER_QUESTIONS): TypeProfile {
  const out = zero();
  for (const q of questions) {
    (answers[q.id] ?? []).slice(0, 2).forEach((id, i) => {
      const opt = q.options.find((o) => o.id === id);
      if (!opt) return;
      for (const t of TYPE_IDS) out[t] += (opt.types[t] ?? 0) * (POINTS[i] ?? 0);
    });
  }
  return out;
}

/** Most points each type could earn: per question, best weight ×2 plus next best ×1. */
export function maxPoints(questions: FinderQuestion[] = FINDER_QUESTIONS): TypeProfile {
  const out = zero();
  for (const q of questions) for (const t of TYPE_IDS) {
    const w = q.options.map((o) => o.types[t] ?? 0).sort((a, b) => b - a);
    out[t] += 2 * (w[0] ?? 0) + (w[1] ?? 0);
  }
  return out;
}

/** 0..100 per type, each divided by its own maximum so every type is fair. */
export function normalize(raw: TypeProfile, max: TypeProfile = maxPoints()): TypeProfile {
  const out = zero();
  for (const t of TYPE_IDS) out[t] = max[t] ? Math.round((raw[t] / max[t]) * 100) : 0;
  return out;
}

export const scoreProfile = (answers: FinderAnswers) => normalize(rawPoints(answers));

export function notSureCount(answers: FinderAnswers) {
  return FINDER_QUESTIONS.filter((q) => (answers[q.id] ?? []).includes(NOT_SURE)).length;
}
export function confidence(notSure: number): Confidence {
  return notSure <= 1 ? "high" : notSure <= 3 ? "medium" : "low";
}

/** Top two types; balanced when within 5 points. */
export function topTypes(p: TypeProfile) {
  const sorted = [...TYPE_IDS].sort((a, b) => p[b] - p[a] || TYPE_IDS.indexOf(a) - TYPE_IDS.indexOf(b));
  const primary = sorted[0]!, secondary = sorted[1]!;
  return { primary, secondary, balanced: p[primary] - p[secondary] <= 5, sorted };
}

/** Taster feedback: Loved it +10, Okay 0, Not for me −10 (clamped 0..100). */
export function applyTasters(p: TypeProfile, tasters: Partial<Record<TypeId, Feedback>>): TypeProfile {
  const out = { ...p };
  for (const t of TYPE_IDS) out[t] = Math.max(0, Math.min(100, out[t] + (tasters[t] ?? 0)));
  return out;
}

export const CODE_PENALTY: Record<CodeComfort, number> = { none: 15, little: 5, love: 0 };

/** Weighted (cosine) similarity × 100, minus a code-comfort penalty for code-heavy roles. */
export function roleMatch(p: TypeProfile, role: Role, comfort: CodeComfort | null) {
  let dot = 0, pp = 0, rr = 0;
  for (const t of TYPE_IDS) {
    const a = p[t] / 100, b = role.traits[t] ?? 0;
    dot += a * b; pp += a * a; rr += b * b;
  }
  const sim = pp && rr ? dot / Math.sqrt(pp * rr) : 0;
  const penalty = role.codeLevel === "high" && comfort ? CODE_PENALTY[comfort] : 0;
  return Math.max(0, Math.min(100, Math.round(sim * 100 - penalty)));
}

export function rankRoles(p: TypeProfile, comfort: CodeComfort | null, roles: Role[] = ROLES) {
  return roles.map((r) => ({ id: r.id, match: roleMatch(p, r, comfort) })).sort((a, b) => b.match - a.match);
}

/** 1st = best role for the primary type, 2nd = best role for the secondary type (by trait, then match). */
export function suggestRoles(p: TypeProfile, comfort: CodeComfort | null, roles: Role[] = ROLES): string[] {
  const { primary, secondary } = topTypes(p);
  const best = (t: TypeId, skip?: string) =>
    roles.filter((r) => r.id !== skip).map((r) => ({ id: r.id, score: (r.traits[t] ?? 0) * 100 + roleMatch(p, r, comfort) / 10 })).sort((a, b) => b.score - a.score)[0]?.id;
  const a = best(primary);
  const b = best(secondary, a);
  return [a, b].filter((x): x is string => !!x);
}

/** "Why we think so" sentences from the student's 1st picks that point at their top types. */
export function whyLines(answers: FinderAnswers, primary: TypeId, secondary: TypeId): string[] {
  const hits = (t: TypeId) => FINDER_QUESTIONS.flatMap((q) => {
    const first = (answers[q.id] ?? [])[0];
    const opt = q.options.find((o) => o.id === first);
    return opt && (opt.types[t] ?? 0) > 0 ? [opt.why] : [];
  });
  const a = hits(primary), b = hits(secondary).filter((x) => !a.includes(x));
  const lines: string[] = [];
  if (a.length) lines.push(`You chose ${a[0]}${a[1] ? ` and ${a[1]}` : ""}.`);
  if (a[2]) lines.push(`You also liked ${a[2]}.`);
  if (b.length) lines.push(`You enjoy ${b[0]} too.`);
  return lines.slice(0, 3);
}

/** Change per type between two results, in points (only non-zero). */
export function diffProfiles(prev: TypeProfile, next: TypeProfile) {
  return TYPE_IDS.map((t) => ({ type: t, delta: next[t] - prev[t] })).filter((d) => d.delta !== 0).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

export function buildResult(answers: FinderAnswers, comfort: CodeComfort | null, at: string): FinderResult {
  const profile = scoreProfile(answers);
  const { primary, secondary, balanced } = topTypes(profile);
  return { at, profile, primary, secondary, balanced, confidence: confidence(notSureCount(answers)), top: rankRoles(profile, comfort).slice(0, 3).map((r) => r.id) };
}
