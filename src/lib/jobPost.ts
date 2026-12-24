/**
 * Interview from a real job post. The student pastes the post; Bunny writes five questions from it.
 * If Bunny can't (offline, resting, daily limit), the questions come from PathFinder's own bank,
 * chosen by the skills and the role that the post names. Pure helpers here (unit-tested).
 */
import { questionsFor, type InterviewQ } from "@/data/interview";
import { ROLES } from "@/data/roles";
import { skillById } from "@/data/skills";
import { AI_QUESTIONS, type AiKind } from "./interviewAi";
import { detectSkills } from "./skillDetect";

export const MIN_JOB = 80;
export const MAX_JOB = 6000;

export type JobRead = { roleId: string; roleName: string; skills: { id: string; name: string; word: string }[] };

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();

/** Which PathFinder role is closest, and which skills the post names. null when it doesn't look like a post for any role. */
export function readJobPost(text: string): JobRead | null {
  const post = text.slice(0, MAX_JOB);
  const hits = detectSkills(post);
  const flat = ` ${words(post)} `;
  const first = ` ${words(post.split("\n").filter((l) => l.trim()).slice(0, 3).join(" "))} `;
  const strong = new Map(hits.map((h) => [h.id, Math.min(3, h.count)]));
  let best: { id: string; name: string; score: number } | null = null;
  for (const r of ROLES) {
    const name = words(r.name);
    const title = first.includes(` ${name} `) ? 12 : flat.includes(` ${name} `) ? 6 : 0;
    const skills = r.skillIds.reduce((n, id) => n + (strong.get(id) ?? 0), 0);
    const score = title + (skills * 6) / (3 + r.skillIds.length);
    if (score > 0 && (!best || score > best.score)) best = { id: r.id, name: r.name, score };
  }
  if (!best || best.score < 1.2) return null;
  return { roleId: best.id, roleName: best.name, skills: hits.slice(0, 8).map((h) => ({ id: h.id, name: skillById(h.id)?.name ?? h.id, word: h.evidence })) };
}

/** Five questions from the bank: the ones about the skills in the post come first. 2 basics, 2 practical, 1 HR. */
export function bankSet(job: JobRead, rand: () => number = Math.random): InterviewQ[] {
  const wanted = new Set(job.skills.map((s) => s.id));
  const rate = (q: InterviewQ) => detectSkills(`${q.question} ${q.outline.join(" ")}`).filter((h) => wanted.has(h.id)).length;
  const pool = questionsFor(job.roleId).map((q) => ({ q, n: rate(q) + rand() * 0.9 })).sort((a, b) => b.n - a.n).map((x) => x.q);
  const take = (g: InterviewQ["group"], n: number) => pool.filter((q) => q.group === g).slice(0, n);
  return [...take("f", 2), ...take("p", 2), ...take("h", 1)];
}

/** Questions Bunny wrote, in the shape of the question bank (so asking, scoring and history stay the same). */
export function jobQuestions(list: string[], roleId: string): InterviewQ[] {
  const clean = [...new Set(list.map((q) => q.replace(/\s+/g, " ").trim()).filter((q) => q.length >= 12))].slice(0, AI_QUESTIONS);
  return clean.map((question, i) => ({ id: `job-${i + 1}`, roleId, group: "p", difficulty: "medium", question: question.slice(0, 300), outline: [], mistake: "" }));
}

export const JOB_KIND: AiKind = "job";
