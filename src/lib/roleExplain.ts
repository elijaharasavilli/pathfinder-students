/**
 * Everything a student needs to understand a role, built from PathFinder's own data (no AI, no cost).
 * The time estimate comes from generating the real plan with the student's hours and known skills.
 */
import { keywordsFor } from "@/data/career";
import { questionsFor } from "@/data/interview";
import { progLanguageById } from "@/data/programmingLanguages";
import { roleById, type Role } from "@/data/roles";
import { skillById } from "@/data/skills";
import { TYPES, type TypeId } from "@/data/thinkingTypes";
import { topicsForSkill } from "@/data/topics";
import { generatePlan, skillOverlap, type KnownSkill } from "./plan";

/** Why each language matters, in plain words. */
const LANGUAGE_WHY: Record<string, string> = {
  python: "the main language for data, AI, automation and many backends",
  javascript: "runs every website and web app; you can't build for the web without it",
  typescript: "JavaScript with safety checks; most companies use it for big apps",
  sql: "how you ask databases for data; used in almost every tech job",
  java: "powers big company backends and Android apps",
  c: "teaches how computers really work; used in hardware and systems",
  cpp: "fast code for games, systems and competitive programming",
  csharp: "used for Windows apps, enterprise backends and Unity games",
  go: "simple, fast language for cloud and backend services",
  kotlin: "the modern language for Android apps",
  swift: "the language for iPhone and Mac apps",
  dart: "used with Flutter to build Android and iPhone apps together",
  r: "a language for statistics and data analysis",
  bash: "automates tasks on servers and in the terminal",
};

export type RoleExplained = {
  role: Role;
  suits: string[];
  languages: { name: string; why: string }[];
  skills: { id: string; name: string; topics: number }[];
  daysEstimate: number;
  interview: string[];
  keywords: string[];
  firstSteps: string[];
  compare: { name: string; days: number; salary: [number, number]; codeLevel: string; shared: number } | null;
};

const dayCount = (roleId: string, hours: string | null, known: KnownSkill[]) =>
  generatePlan({ roleIds: [roleId], mode: "focus", split: 100, known, hours, days: null }).length;

export function explainRole(roleId: string, o: { hours: string | null; known: KnownSkill[]; secondId?: string | null }): RoleExplained | null {
  const role = roleById(roleId);
  if (!role) return null;
  const suits = (Object.entries(role.traits) as [TypeId, number][]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => TYPES[t]?.name).filter((x): x is string => !!x);
  const languages = role.languages.map((id) => ({ name: progLanguageById(id)?.label ?? id, why: LANGUAGE_WHY[id] ?? "used often in this role" }));
  const skills = role.skillIds.map((id) => ({ id, name: skillById(id)?.name ?? id, topics: topicsForSkill(id).length }));
  // One question from each group (fundamentals, practical, HR) where possible.
  const qs = questionsFor(roleId);
  const seen = new Set<string>();
  const interview = qs.filter((q) => (seen.has(q.group) ? false : (seen.add(q.group), true))).slice(0, 3).map((q) => q.question);
  const firstSkill = skills[0];
  const firstSteps = [
    firstSkill ? `Start Day 1: ${firstSkill.name} (${firstSkill.topics} short topics).` : "Start Day 1 of your plan.",
    role.tools[0] ? `Set up your first tool: ${role.tools[0]}.` : "Set up your learning tools.",
    role.projects[0] ? `Write down your first project idea: ${role.projects[0]}.` : "Pick a small first project.",
  ];
  const second = o.secondId && o.secondId !== roleId ? roleById(o.secondId) : null;
  return {
    role, suits, languages, skills, interview,
    daysEstimate: dayCount(roleId, o.hours, o.known),
    keywords: keywordsFor(role).slice(0, 10),
    firstSteps,
    compare: second ? { name: second.name, days: dayCount(second.id, o.hours, o.known), salary: second.salary, codeLevel: second.codeLevel, shared: skillOverlap(role, second) } : null,
  };
}
