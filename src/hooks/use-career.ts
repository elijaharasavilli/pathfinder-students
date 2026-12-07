import { useMemo } from "react";
import { useApp } from "@/context/app-store";
import { BADGES } from "@/data/badges";
import { CHECKLIST, keywordsFor } from "@/data/career";
import { questionsFor } from "@/data/interview";
import { roleById } from "@/data/roles";
import { topicById } from "@/data/topics";
import { earnedBadges } from "@/lib/badges";
import { appsSent, checklistStatus, uniqueSets, type CareerFacts } from "@/lib/career";
import { readiness } from "@/lib/readiness";
import { atsCheck } from "@/lib/resume";

export const UNLOCK_AT = 0.6;

/** Everything the Job Ready hub derives from the store (never stored itself). */
export function useCareer() {
  const { learn, plan, career, displayRoleIds } = useApp();
  return useMemo(() => {
    const role1 = roleById(displayRoleIds[0] ?? "") ?? null;
    const role2 = roleById(displayRoleIds[1] ?? "") ?? null;
    const planPct = plan.length ? learn.doneCount / plan.length : 0;
    const doneDays = plan.filter((d) => d.n <= learn.doneCount);
    const projectNames = doneDays.filter((d) => d.kind === "project" && d.project).map((d) => d.project as string);
    const learnedTopics = [...new Set(doneDays.flatMap((d) => (d.kind === "learn" ? d.topicIds : [])))];
    const masteredIds = Object.entries(learn.quizBest).filter(([, s]) => s >= 4).map(([id]) => id);
    const keywords = role1 ? keywordsFor(role1) : [];
    const ats = career.resume ? atsCheck(career.resume, keywords) : null;
    const facts: CareerFacts = {
      planPct, daysDone: learn.doneCount, bestStreak: Math.max(learn.bestStreak, learn.streak),
      projectsDone: projectNames.length, mastered: masteredIds.length,
      masteryPct: learnedTopics.length ? masteredIds.filter((id) => learnedTopics.includes(id)).length / learnedTopics.length : 0,
      practiced: career.practiced.length, mocks: career.mocks.length + (career.aiMocks?.length ?? 0), aptSetsDone: uniqueSets(career.aptitude),
      appsSent: appsSent(career.apps), offers: career.apps.filter((a) => a.stage === "offer").length, resumeScore: ats?.score ?? 0,
    };
    const checklist = checklistStatus(career.checklist, facts);
    const ready = readiness(facts, checklist.filter((c) => c.done).length, CHECKLIST.length);
    const earned = earnedBadges(facts);
    const practicedFor = (roleId: string) => { const ids = new Set(questionsFor(roleId).map((q) => q.id)); return career.practiced.filter((p) => ids.has(p)).length; };
    return {
      role1, role2, planPct, unlocked: planPct >= UNLOCK_AT, facts, checklist, readiness: ready, earned,
      badges: BADGES.map((b) => ({ ...b, earned: earned.includes(b.id) })),
      projectNames, masteredIds, learnedTopics, masteredNames: masteredIds.map((id) => topicById(id)?.title ?? id), keywords, ats, practicedFor,
    };
  }, [learn, plan, career, displayRoleIds]);
}
