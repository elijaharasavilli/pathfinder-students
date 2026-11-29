/** Job Ready state + the facts every career rule reads. Pure: no React, no storage. */
import { CHECKLIST, type ChecklistId } from "@/data/career";
import type { BadgeId } from "@/data/badges";
import type { Resume } from "./resume";

export type Stage = "wishlist" | "applied" | "interview" | "offer" | "rejected";
export const STAGES: { id: Stage; label: string }[] = [
  { id: "wishlist", label: "Wishlist" }, { id: "applied", label: "Applied" }, { id: "interview", label: "Interview" }, { id: "offer", label: "Offer" }, { id: "rejected", label: "Rejected" },
];
export type Application = { id: string; company: string; role: string; date: string; link: string; notes: string; stage: Stage; appliedOn: string | null };
export type Rating = "nailed" | "okay" | "need";
export type MockResult = { at: string; roleId: string; ratings: Record<string, Rating>; score: number };
export type AptAttempt = { setId: string; at: string; correct: number; total: number; seconds: number };
export type Coding = { target: number; solved: Record<string, number>; days: string[] };

export type CareerState = {
  checklist: ChecklistId[];
  resume: Resume | null; template: "classic" | "modern";
  practiced: string[]; mocks: MockResult[]; aptitude: AptAttempt[];
  coding: Coding; apps: Application[];
  badgesSeen: BadgeId[]; promptSeen: boolean;
};
export const EMPTY_CAREER: CareerState = {
  checklist: [], resume: null, template: "classic", practiced: [], mocks: [], aptitude: [],
  coding: { target: 10, solved: {}, days: [] }, apps: [], badgesSeen: [], promptSeen: false,
};

export type CareerFacts = {
  planPct: number; daysDone: number; bestStreak: number;
  projectsDone: number; mastered: number; masteryPct: number;
  practiced: number; mocks: number; aptSetsDone: number;
  appsSent: number; offers: number; resumeScore: number;
};

export const RATING_POINTS: Record<Rating, number> = { nailed: 1, okay: 0.5, need: 0 };
export const mockScore = (ratings: Rating[]) => (ratings.length ? Math.round((ratings.reduce((s, r) => s + RATING_POINTS[r], 0) / ratings.length) * 100) : 0);

export const SENT: Stage[] = ["applied", "interview", "offer", "rejected"];
export const appsSent = (apps: Application[]) => apps.filter((a) => SENT.includes(a.stage)).length;
export const uniqueSets = (a: AptAttempt[]) => new Set(a.map((x) => x.setId)).size;

/** Items that tick themselves from what the student does elsewhere. */
export function autoDone(id: ChecklistId, f: CareerFacts): boolean {
  switch (id) {
    case "resume": return f.resumeScore >= 80;
    case "projects": return f.projectsDone >= 3;
    case "interview": return f.practiced >= 20;
    case "mock": return f.mocks >= 1;
    case "aptitude": return f.aptSetsDone >= 3;
    case "applications": return f.appsSent >= 10;
    default: return false;
  }
}
export function checklistStatus(manual: ChecklistId[], f: CareerFacts) {
  return CHECKLIST.map((c) => ({ id: c.id, done: manual.includes(c.id) || autoDone(c.id, f) }));
}

/** Days in a row (ending today or yesterday) with at least one solved problem. */
export function codingStreak(days: string[], today: string) {
  const set = new Set(days);
  const d = new Date(today + "T00:00:00");
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) {
    const k = d.toISOString().slice(0, 10);
    if (!set.has(k)) return n;
    n++; d.setDate(d.getDate() - 1);
  }
}

export function weekStart(d: Date) {
  const x = new Date(d); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day);
  return x.toISOString().slice(0, 10);
}
export function interviewRate(apps: Application[]) {
  const sent = appsSent(apps);
  const got = apps.filter((a) => a.stage === "interview" || a.stage === "offer").length;
  return sent ? Math.round((got / sent) * 100) : 0;
}
