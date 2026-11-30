/**
 * Admin helpers shared by real (Firestore) and demo students.
 * Real rows come from adminCloud.ts; mockStudents() powers the "Demo data" toggle.
 */
import { ROLES } from "@/data/roles";
import { TOPICS, topicsForSkill } from "@/data/topics";
import { VIDEO_LANGUAGES } from "@/data/languages";
import { TYPE_IDS, type TypeId } from "@/data/thinkingTypes";
import { BADGES } from "@/data/badges";
import type { VideoOverrides } from "./videoStore";

export type MockStudent = {
  id: string; name: string; city: string; year: "1st" | "2nd" | "3rd" | "4th" | "Graduate";
  role1: string; role2: string | null; videoLangs: string[];
  /** Thinking types from the role finder (null if the quiz wasn't taken). */
  type: TypeId | null; secondType: TypeId | null;
  progress: number; daysDone: number; totalDays: number; streak: number; lastActive: string; daysInactive: number;
  readiness: number; weakTopics: string[]; quizAvg: number; badges: string[]; xp: number;
  /** Active days in each of the last 8 weeks (oldest first). */
  weekly: number[];
};

const NAMES = [
  "Aarav Sharma", "Diya Iyer", "Karthik Reddy", "Ananya Nair", "Rohan Gupta", "Meera Krishnan", "Arjun Patel", "Sneha Rao",
  "Vikram Singh", "Priya Menon", "Aditya Kumar", "Lakshmi Subramanian", "Harsh Verma", "Kavya Pillai", "Sai Teja Varma", "Nandini Joshi",
  "Pranav Desai", "Ishita Banerjee", "Rahul Yadav", "Divya Shetty", "Manish Chauhan", "Swathi Naidu", "Yash Agarwal", "Pooja Hegde",
  "Kiran Kumar", "Aishwarya Ramesh", "Nikhil Jain", "Bhavana Reddy", "Siddharth Mishra", "Revathi Sundaram", "Abhishek Tiwari", "Harini Venkat",
  "Varun Malhotra", "Shreya Kulkarni", "Gokul Murugan", "Tanvi Saxena", "Akhil Chowdary", "Fathima Shaikh", "Dev Prakash", "Keerthana Selvam",
];
const CITIES = ["Chennai", "Hyderabad", "Bengaluru", "Coimbatore", "Vijayawada", "Pune", "Delhi", "Kochi", "Madurai", "Visakhapatnam", "Lucknow", "Mumbai"];
const YEARS: MockStudent["year"][] = ["1st", "2nd", "3rd", "4th", "Graduate"];

/** Small seeded PRNG so the mock data is stable on every load. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const pick = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
const DAY = 86_400_000;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const POPULAR = ["frontend", "fullstack", "data-analyst", "backend", "ui-ux", "cyber-analyst", "ml-engineer", "devops", "mobile", "cloud-engineer", "game-dev", "data-scientist", "sdet", "ai-engineer"];

export function mockStudents(now: Date = new Date()): MockStudent[] {
  const r = rng(20261129);
  return NAMES.map((name, i) => {
    const role1 = r() < 0.75 ? pick(r, POPULAR) : pick(r, ROLES).id;
    let role2: string | null = r() < 0.8 ? pick(r, POPULAR) : null;
    if (role2 === role1) role2 = pick(r, ROLES.filter((x) => x.id !== role1)).id;
    const langs = [...VIDEO_LANGUAGES.map((l) => l.id)].sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 2));
    const type = pick(r, TYPE_IDS);
    const secondType = pick(r, TYPE_IDS.filter((t) => t !== type));
    const totalDays = pick(r, [30, 45, 60, 90] as const);
    const daysDone = Math.floor(r() * totalDays * 0.9);
    const daysInactive = r() < 0.22 ? 3 + Math.floor(r() * 9) : Math.floor(r() * 3);
    const streak = daysInactive > 1 ? 0 : Math.min(daysDone, Math.floor(r() * 25));
    const progress = Math.round((daysDone / totalDays) * 100);
    const roleTopics = TOPICS.filter((t) => ROLES.find((x) => x.id === role1)?.skillIds.includes(t.skillId));
    const weakTopics = roleTopics.length ? [...roleTopics].sort(() => r() - 0.5).slice(0, Math.floor(r() * 4)).map((t) => t.title) : [];
    const quizAvg = Math.round(55 + r() * 40);
    const readiness = Math.min(96, Math.round(progress * 0.45 + quizAvg * 0.2 + r() * 20));
    const badges = BADGES.filter((_b, k) => (k === 0 ? daysDone > 0 : r() < progress / 140)).map((b) => b.id);
    const active = daysInactive < 3;
    const keen = 0.62 + r() * 0.34;
    const weekly = Array.from({ length: 8 }, (_, w) => {
      if (w === 7) return active ? 1 + Math.floor(r() * 6) : 0;
      return r() < keen + w * 0.01 ? 1 + Math.floor(r() * 6) : 0;
    });
    return {
      id: `s${String(i + 1).padStart(2, "0")}`, name, city: pick(r, CITIES), year: pick(r, YEARS),
      role1, role2, videoLangs: langs, type, secondType, progress, daysDone, totalDays, streak,
      lastActive: iso(new Date(now.getTime() - daysInactive * DAY)), daysInactive,
      readiness, weakTopics, quizAvg, badges, xp: daysDone * 180 + Math.floor(r() * 400),
      weekly,
    };
  });
}

export const isFallingBehind = (s: MockStudent) => s.daysInactive >= 3;

export function overviewStats(xs: MockStudent[]) {
  const n = xs.length || 1;
  return {
    total: xs.length,
    // Anyone who opened the app in the last 7 days (not only those who finished a day).
    activeThisWeek: xs.filter((s) => s.daysInactive < 7).length,
    avgProgress: Math.round(xs.reduce((a, s) => a + s.progress, 0) / n),
    avgReadiness: Math.round(xs.reduce((a, s) => a + s.readiness, 0) / n),
  };
}

/** Students active at least one day per week, last 8 weeks. */
export function weeklyActive(xs: MockStudent[], now: Date = new Date()) {
  return Array.from({ length: 8 }, (_, w) => {
    const d = new Date(now.getTime() - (7 - w) * 7 * DAY);
    return { week: `${d.getDate()} ${d.toLocaleString("en-IN", { month: "short" })}`, active: xs.filter((s) => (s.weekly[w] ?? 0) > 0).length };
  });
}

export function rolePopularity(xs: MockStudent[], top = 8) {
  const m = new Map<string, { first: number; second: number }>();
  for (const s of xs) {
    if (!s.role1) continue;
    const a = m.get(s.role1) ?? { first: 0, second: 0 }; a.first++; m.set(s.role1, a);
    if (s.role2) { const b = m.get(s.role2) ?? { first: 0, second: 0 }; b.second++; m.set(s.role2, b); }
  }
  return [...m.entries()].map(([id, v]) => ({ id, name: ROLES.find((r) => r.id === id)?.name ?? id, ...v }))
    .sort((a, b) => b.first + b.second - (a.first + a.second)).slice(0, top);
}

/** Each student's 1st video language. */
export function languageShare(xs: MockStudent[]) {
  return VIDEO_LANGUAGES.map((l) => ({ id: l.id, name: l.label, value: xs.filter((s) => s.videoLangs[0] === l.id).length }));
}
export function typeDistribution(xs: MockStudent[]) {
  return TYPE_IDS.map((t) => ({ id: t, value: xs.filter((s) => s.type === t).length }));
}
export const needsAttention = (xs: MockStudent[]) => xs.filter(isFallingBehind).sort((a, b) => b.daysInactive - a.daysInactive);

/** Every topic a role's skills cover. */
export const roleTopics = (roleId: string) => (ROLES.find((r) => r.id === roleId)?.skillIds ?? []).flatMap((id) => topicsForSkill(id));

/** Topics with a Main video for a role + language (or all languages when lang is omitted). */
export function coverage(o: VideoOverrides, roleId: string, lang?: string) {
  const topics = roleTopics(roleId);
  const langs = lang ? [lang] : VIDEO_LANGUAGES.map((l) => l.id);
  const total = topics.length * langs.length;
  const filled = topics.reduce((a, t) => a + langs.filter((l) => o[t.id]?.[l]?.main).length, 0);
  return { filled, total };
}

/** Validates an imported JSON backup: only well-formed slots survive. */
export function sanitizeImport(raw: unknown): VideoOverrides {
  const out: VideoOverrides = {};
  if (!raw || typeof raw !== "object") return out;
  const src = (raw as { videos?: unknown }).videos ?? raw;
  if (!src || typeof src !== "object") return out;
  const okVideo = (v: unknown) => {
    if (!v || typeof v !== "object") return null;
    const x = v as Record<string, unknown>;
    const id = typeof x["youtubeId"] === "string" ? x["youtubeId"] : "";
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    const start = typeof x["start"] === "number" && x["start"] >= 0 && x["start"] < 36000 ? Math.floor(x["start"]) : undefined;
    const end = typeof x["end"] === "number" && x["end"] > (start ?? 0) && x["end"] <= 36000 ? Math.floor(x["end"]) : undefined;
    return { youtubeId: id, title: typeof x["title"] === "string" ? x["title"] : "", channel: typeof x["channel"] === "string" ? x["channel"] : "", ...(start !== undefined ? { start } : {}), ...(end !== undefined ? { end } : {}) };
  };
  for (const [topicId, langs] of Object.entries(src as Record<string, unknown>)) {
    // "<topicId>::2" holds the second video set for topics with two ideas.
    if (!TOPICS.some((t) => t.id === topicId.split("::")[0]) || !/^[^:]+(::2)?$/.test(topicId) || !langs || typeof langs !== "object") continue;
    for (const [lang, slots] of Object.entries(langs as Record<string, unknown>)) {
      if (!VIDEO_LANGUAGES.some((l) => l.id === lang) || !slots || typeof slots !== "object") continue;
      const sl = slots as Record<string, unknown>;
      const main = okVideo(sl["main"]), backup = okVideo(sl["backup"]);
      if (main || backup) (out[topicId] ??= {})[lang] = { main, backup };
    }
  }
  return out;
}

