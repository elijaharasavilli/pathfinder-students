import type { CareerFacts } from "./career";

export type PartId = "plan" | "projects" | "mastery" | "checklist" | "interview" | "aptitude";
export const READINESS_WEIGHTS: Record<PartId, number> = { plan: 30, projects: 20, mastery: 15, checklist: 15, interview: 10, aptitude: 10 };
const LABELS: Record<PartId, string> = { plan: "Plan", projects: "Projects", mastery: "Topic mastery", checklist: "Checklist", interview: "Interviews", aptitude: "Aptitude" };
export type NextPath = "/home" | "/roadmap" | "/career/checklist" | "/career/interview" | "/career/aptitude";
const NEXT: Record<PartId, { title: string; body: string; to: NextPath }> = {
  plan: { title: "Finish today's plan day", body: "Your plan is the biggest part of your score. One day moves it most.", to: "/home" },
  projects: { title: "Complete a project day", body: "3 deployed projects prove you can do the job.", to: "/roadmap" },
  mastery: { title: "Retake a topic quiz", body: "Score 4/5 or more to master a topic.", to: "/roadmap" },
  checklist: { title: "Tick off a checklist item", body: "Each item has a simple step-by-step guide.", to: "/career/checklist" },
  interview: { title: "Practise interview questions", body: "Say 5 answers out loud and mark them practiced.", to: "/career/interview" },
  aptitude: { title: "Do an aptitude set", body: "10 questions, about 12 minutes.", to: "/career/aptitude" },
};

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Part values 0..1; score 0..100 is their weighted sum. */
export function readiness(f: CareerFacts, checklistDone: number, checklistTotal: number) {
  const values: Record<PartId, number> = {
    plan: clamp(f.planPct),
    projects: clamp(f.projectsDone / 3),
    mastery: clamp(f.masteryPct),
    checklist: clamp(checklistTotal ? checklistDone / checklistTotal : 0),
    interview: clamp(f.practiced / 20 * 0.8 + (f.mocks > 0 ? 0.2 : 0)),
    aptitude: clamp(f.aptSetsDone / 3),
  };
  const ids = Object.keys(READINESS_WEIGHTS) as PartId[];
  const parts = ids.map((id) => ({ id, label: LABELS[id], weight: READINESS_WEIGHTS[id], value: values[id] }));
  const score = Math.round(parts.reduce((s, p) => s + p.weight * p.value, 0));
  return { score, parts, next: nextBestStep(values) };
}

/** The part where one small step gains the most points. A step is a fixed slice of each part. */
const STEP: Record<PartId, (v: number) => number> = {
  plan: () => 0.05, projects: () => 1 / 3, mastery: () => 0.2, checklist: () => 1 / 9, interview: () => 0.2, aptitude: () => 1 / 3,
};
export function nextBestStep(values: Record<PartId, number>) {
  let best: PartId = "plan", gain = -1;
  for (const id of Object.keys(READINESS_WEIGHTS) as PartId[]) {
    const g = READINESS_WEIGHTS[id] * Math.min(1 - values[id], STEP[id](values[id]));
    if (g > gain) { gain = g; best = id; }
  }
  return { id: best, gain: Math.round(gain * 10) / 10, ...NEXT[best] };
}
