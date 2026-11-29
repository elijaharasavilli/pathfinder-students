import { CLOUD_INFRA } from "./cloud-infra";
import { DATA_AI } from "./data-ai";
import { DESIGN_PRODUCT } from "./design-product";
import { SECURITY } from "./security";
import { SPECIALIZED } from "./specialized";
import { SUPPORT_QUALITY } from "./support-quality";
import type { Difficulty, QGroup, RoleQuestions } from "./types";
import { WEB_APP } from "./web-app";
import { NEWGEN_Q } from "./newgen";

export type { Difficulty, QGroup } from "./types";
export type InterviewQ = { id: string; roleId: string; group: QGroup; difficulty: Difficulty; question: string; outline: string[]; mistake: string };
export const GROUP_LABEL: Record<QGroup, string> = { f: "Fundamentals", p: "Practical", h: "HR" };
export const GROUP_COUNT: Record<QGroup, number> = { f: 8, p: 8, h: 4 };

const ALL: RoleQuestions = { ...SUPPORT_QUALITY, ...DESIGN_PRODUCT, ...WEB_APP, ...DATA_AI, ...CLOUD_INFRA, ...SECURITY, ...SPECIALIZED, ...NEWGEN_Q };

/** Role-specific questions; ids are stable per role and position (e.g. "frontend-f3"). */
export function questionsFor(roleId: string): InterviewQ[] {
  const raw = ALL[roleId] ?? [];
  const seen: Record<QGroup, number> = { f: 0, p: 0, h: 0 };
  return raw.map(([group, difficulty, question, outline, mistake]) => {
    seen[group] += 1;
    return { id: `${roleId}-${group}${seen[group]}`, roleId, group, difficulty, question, outline: outline.split("|"), mistake };
  });
}
export const INTERVIEW_ROLE_IDS = Object.keys(ALL);
