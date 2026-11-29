import { SKILLS } from "./skills";
import { DATA } from "./topics/data";
import { PROGRAMMING } from "./topics/programming";
import { SYSTEMS } from "./topics/systems";
import { TOOLS } from "./topics/tools";
import type { RawSkillTopics } from "./topics/types";
import { WEB } from "./topics/web";
import { NEWGEN } from "./topics/newgen";

export type QuizQuestion = { q: string; options: string[]; answer: number };
export type Topic = { id: string; title: string; skillId: string; order: number; minutes: number; why: string; task: string; quiz: QuizQuestion[] };

/** Deterministic option shuffle so the right answer isn't always in the same place. */
function shuffle(id: string, opts: string[], answer: number): { options: string[]; answer: number } {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const order = opts.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    // Math.imul keeps exact 32-bit maths (a plain * loses precision above 2^53 and
    // made the right answer land on option D almost every time). Use the high bits,
    // which are the well-mixed part of this generator.
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = (h >>> 16) % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { options: order.map((i) => opts[i]!), answer: order.indexOf(answer) };
}

const RAW: RawSkillTopics = { ...WEB, ...PROGRAMMING, ...DATA, ...SYSTEMS, ...TOOLS, ...NEWGEN };

export const TOPICS: Topic[] = SKILLS.flatMap((s) =>
  (RAW[s.id] ?? []).map(([id, title, minutes, why, task, qs], order) => ({
    id, title, skillId: s.id, order, minutes, why, task,
    quiz: qs.map(([q, opts, ans], qi) => ({ q, ...shuffle(`${id}-${qi}`, opts, ans) })),
  })),
);

const BY_ID = new Map(TOPICS.map((t) => [t.id, t]));
export const topicById = (id: string) => BY_ID.get(id);
export const topicsForSkill = (skillId: string) => TOPICS.filter((t) => t.skillId === skillId);
