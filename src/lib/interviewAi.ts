/**
 * AI mock interview: Bunny asks 5 questions, the student types or speaks, Bunny scores.
 * Pure helpers here (unit-tested); the screen is in routes/career_.interview.tsx.
 */
import type { InterviewQ, QGroup } from "@/data/interview";
import type { InterviewScores } from "./bunny";

export type AiKind = "mixed" | "technical" | "practical" | "hr" | "job";
export const AI_KINDS: { id: AiKind; label: string; hint: string }[] = [
  { id: "mixed", label: "Mixed", hint: "Like a real interview: basics, practical and HR" },
  { id: "technical", label: "Technical", hint: "Core concepts for your role" },
  { id: "practical", label: "Practical", hint: "How you would build, fix or decide" },
  { id: "hr", label: "HR", hint: "About you, teamwork and goals" },
  { id: "job", label: "From a job post", hint: "Paste a real job post and practise for exactly that job" },
];
export const AI_QUESTIONS = 5;
export const MAX_AI_ANSWER = 1500;
export const MAX_AI_HISTORY = 10;

export type AiItem = { qid: string; question: string; answer: string; score: number; feedback: string };
export type AiMock = { id: string; at: string; roleId: string; kind: AiKind; overall: number; technical: number; communication: number; problem: number; items: AiItem[]; good: string[]; improve: string[] };

const shuffle = <T,>(a: T[], rand: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; };

/** Picks the 5 questions. Mixed = 2 fundamentals, 2 practical, 1 HR (like a real fresher interview). */
export function pickAiSet(qs: InterviewQ[], kind: AiKind, rand: () => number = Math.random): InterviewQ[] {
  const from = (g: QGroup, n: number) => shuffle(qs.filter((q) => q.group === g), rand).slice(0, n);
  if (kind === "technical") return from("f", AI_QUESTIONS);
  if (kind === "practical") return from("p", AI_QUESTIONS);
  if (kind === "hr") {
    const hr = from("h", AI_QUESTIONS);
    return hr.length >= AI_QUESTIONS ? hr : [...hr, ...from("f", AI_QUESTIONS - hr.length)];
  }
  return [...from("f", 2), ...from("p", 2), ...from("h", 1)];
}

/** Overall score out of 100 from the per-answer scores (0–10 each). */
export const overallScore = (scores: number[]) => (scores.length ? Math.round((scores.reduce((s, n) => s + n, 0) / scores.length) * 10) : 0);

/** Builds the saved record from the questions, the student's answers and Bunny's scores. */
export function makeAiMock(roleId: string, kind: AiKind, set: InterviewQ[], answers: string[], s: InterviewScores, now: Date = new Date()): AiMock {
  const items = set.map((q, i) => ({ qid: q.id, question: q.question, answer: (answers[i] ?? "").slice(0, MAX_AI_ANSWER), score: s.items[i]?.score ?? 0, feedback: s.items[i]?.feedback ?? "" }));
  return {
    id: `ai-${now.getTime().toString(36)}`, at: now.toISOString(), roleId, kind,
    overall: overallScore(items.map((x) => x.score)), technical: s.technical, communication: s.communication, problem: s.problem,
    items, good: s.good.slice(0, 3), improve: s.improve.slice(0, 3),
  };
}

/** Newest first, at most 10 kept (keeps saved progress small). */
export const addAiMock = (list: AiMock[] | undefined, m: AiMock) => [m, ...(list ?? [])].slice(0, MAX_AI_HISTORY);

/** "Up 12 from last time" style change vs the previous interview for the same role, or null. */
export function aiTrend(list: AiMock[], m: AiMock): number | null {
  const prev = list.find((x) => x.id !== m.id && x.roleId === m.roleId && x.at < m.at);
  return prev ? m.overall - prev.overall : null;
}

export const scoreWord = (overall: number) => (overall >= 75 ? "Interview ready energy." : overall >= 50 ? "Good base. Sharpen the weak answers." : overall >= 30 ? "A real start. Practise the tips below." : "Every pro started here. Try again tomorrow.");

/** Friendly words when Bunny can't score right now. */
export const AI_ERROR: Record<string, string> = {
  "daily-limit": "You've used today's Bunny messages. Your answers are saved here — score them tomorrow, or use the self-rated Mock.",
  resting: "Bunny's free AI is resting for today. Your answers are saved here — try again later.",
  signin: "Please sign in again to use the AI interview.",
  "verify-email": "Verify your email first (check your inbox), then try again.",
  busy: "Bunny is busy right now. Tap Try again in a moment.",
  demo: "Bunny scores with a free AI, so this last step needs a free account. Your answers stay here. To see a finished result, go back and open Asha's interview.",
  network: "No internet connection. Your answers are saved — tap Try again when you're back online.",
};
