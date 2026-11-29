import { roleById, type CodeLevel, type Role } from "@/data/roles";
import { QUIZ } from "@/data/quiz";
import { topicsForSkill, topicById, type Topic } from "@/data/topics";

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

/* ===================== Plan engine ===================== */

export type DayType = "learn" | "revision" | "project";
export type PlanDay = {
  n: number; week: number; kind: DayType; topicIds: string[]; roleId: string;
  /** true when any topic belongs to a skill both roles need (Blend). */
  shared: boolean; minutes: number; project?: string;
};
export type GenerateInput = {
  roleIds: string[]; mode: RoleMode; split: number; known: KnownSkill[]; hours: string | null;
  /** Chosen plan length; topics spread out to fill it when the hours allow. */
  days?: number | null; weak?: string[];
};

export const WEEK_LEN = 7;
/** Day 6 of each week revises, day 7 is a project day. */
export function weekdayKind(n: number): DayType {
  const d = ((n - 1) % WEEK_LEN) + 1;
  return d === WEEK_LEN ? "project" : d === WEEK_LEN - 1 ? "revision" : "learn";
}

type Item = { topic: Topic; roleId: string; shared: boolean };

/** Topics left after skipping known skills: Comfortable skips all, Basics skips the first half. */
export function remainingTopics(skillId: string, known: KnownSkill[]) {
  const all = topicsForSkill(skillId);
  const k = known.find((x) => x.id === skillId);
  if (k?.level === "comfortable") return [];
  if (k?.level === "basics") return all.slice(Math.floor(all.length / 2));
  return all;
}

/** 2nd role's share of its unique topics: 50/50 keeps all, 90/10 keeps a fifth. */
export function sideShare(split: number) {
  return Math.min(1, Math.max(0, (100 - split) / 50));
}

function orderedItems({ roleIds, mode, split, known }: GenerateInput): { items: Item[]; r1: Role; r2?: Role } | null {
  const r1 = roleIds[0] ? roleById(roleIds[0]) : undefined;
  if (!r1) return null;
  const r2 = mode === "blend" && roleIds[1] ? roleById(roleIds[1]) : undefined;
  const a: Item[] = r1.skillIds.flatMap((s) => remainingTopics(s, known).map((topic) => ({ topic, roleId: r1.id, shared: !!r2?.skillIds.includes(s) })));
  let b: Item[] = r2 ? r2.skillIds.filter((s) => !r1.skillIds.includes(s)).flatMap((s) => remainingTopics(s, known).map((topic) => ({ topic, roleId: r2.id, shared: false }))) : [];
  b = b.slice(0, Math.ceil(b.length * sideShare(split)));
  // Weighted interleave so the side role appears at its share of the split.
  const wa = split, wb = Math.max(1, 100 - split);
  const out: Item[] = [];
  let ia = 0, ib = 0;
  while (ia < a.length || ib < b.length) {
    const takeA = ib >= b.length || (ia < a.length && (ia + 1) / wa <= (ib + 1) / wb);
    out.push(takeA ? a[ia++]! : b[ib++]!);
  }
  return r2 ? { items: out, r1, r2 } : { items: out, r1 };
}

export function learnSlots(start: number, count: number) {
  let s = 0;
  for (let n = start; n < start + count; n++) if (weekdayKind(n) === "learn") s++;
  return s;
}

function pack(items: Item[], start: number, perDay: number, r1: Role, r2: Role | undefined, weak: string[], before: PlanDay[]): PlanDay[] {
  const out: PlanDay[] = [];
  let i = 0;
  let n = start;
  const all = () => [...before, ...out];
  while (i < items.length) {
    const week = Math.ceil(n / WEEK_LEN);
    const kind = weekdayKind(n);
    if (kind === "learn") {
      const day: Item[] = [];
      let mins = 0;
      while (i < items.length && (day.length === 0 || mins + items[i]!.topic.minutes <= perDay)) {
        mins += items[i]!.topic.minutes;
        day.push(items[i++]!);
      }
      out.push({ n, week, kind, topicIds: day.map((d) => d.topic.id), roleId: day[0]!.roleId, shared: day.some((d) => d.shared), minutes: mins });
    } else if (kind === "revision") {
      const seen = all().filter((d) => d.kind === "learn").flatMap((d) => d.topicIds);
      const weekTopics = all().filter((d) => d.week === week && d.kind === "learn").flatMap((d) => d.topicIds);
      const weakSeen = weak.filter((w) => seen.includes(w));
      const ids = (weakSeen.length ? weakSeen : weekTopics).slice(0, 3);
      out.push({ n, week, kind, topicIds: ids, roleId: r1.id, shared: false, minutes: Math.max(20, ids.length * 20) });
    } else {
      out.push(projectDay(n, week, r1, r2));
    }
    n++;
  }
  // Close the plan with a project day.
  const last = out[out.length - 1];
  if (last && last.kind !== "project") out.push(projectDay(n, Math.ceil(n / WEEK_LEN), r1, r2));
  return out;
}

function projectDay(n: number, week: number, r1: Role, r2?: Role): PlanDay {
  const role = r2 && week % 2 === 0 ? r2 : r1;
  const idx = (r2 ? Math.floor((week - 1) / 2) : week - 1) % role.projects.length;
  return { n, week, kind: "project", topicIds: [], roleId: role.id, shared: false, minutes: 120, project: role.projects[idx] ?? role.projects[0] };
}

/** Day-by-day plan from the student's preferences. Pure. */
export function generatePlan(input: GenerateInput): PlanDay[] {
  const o = orderedItems(input);
  if (!o || !o.items.length) return [];
  const budget = hoursPerDay(input.hours) * 60;
  const totalMin = o.items.reduce((s, x) => s + x.topic.minutes, 0);
  const slots = input.days ? learnSlots(1, input.days) : 0;
  // Fill the chosen length when it is longer than the hours need; never exceed daily hours.
  const perDay = slots ? Math.min(budget, Math.max(1, Math.ceil(totalMin / slots))) : budget;
  return pack(o.items, 1, perDay, o.r1, o.r2, input.weak ?? [], []);
}

/**
 * Catch-up after missed days: keep finished days, squeeze the remaining topics
 * so the plan still ends on the original end date (daily minutes may rise).
 */
export function catchUp(plan: PlanDay[], doneCount: number, missed: number, input: GenerateInput): PlanDay[] {
  const o = orderedItems(input);
  if (!o || missed <= 0) return plan;
  const done = plan.slice(0, doneCount);
  const doneIds = new Set(done.flatMap((d) => d.topicIds));
  const rest = o.items.filter((x) => !doneIds.has(x.topic.id));
  if (!rest.length) return plan;
  const target = Math.max(1, plan.length - doneCount - missed);
  const slots = Math.max(1, learnSlots(doneCount + 1, target));
  const perDay = Math.ceil(rest.reduce((s, x) => s + x.topic.minutes, 0) / slots);
  return [...done, ...pack(rest, doneCount + 1, perDay, o.r1, o.r2, input.weak ?? [], done)];
}

export const dayTitle = (d: PlanDay | undefined) =>
  !d ? "" : d.kind === "project" ? d.project ?? "Project day" : d.kind === "revision" ? "Revision day" : d.topicIds.map((id) => topicById(id)?.title ?? id).join(" · ");
