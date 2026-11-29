import { useMemo } from "react";
import { useApp } from "@/context/app-store";
import { videoLanguageById } from "@/data/languages";
import { roleById } from "@/data/roles";
import { skillById } from "@/data/skills";
import { topicById } from "@/data/topics";
import type { Learner } from "@/lib/prompts";

/** The student's details every task prompt starts from. */
export function useLearner(): Learner {
  const { profile, answers, preferences, learn, displayRoleIds } = useApp();
  return useMemo(() => ({
    name: profile.name,
    year: answers.year,
    hours: answers.hours,
    role: roleById(displayRoleIds[0] ?? "")?.name ?? "software developer",
    videoLanguages: preferences.videoLanguages.map((id) => videoLanguageById(id)?.label ?? id),
    known: preferences.knownSkills.map((k) => `${skillById(k.id)?.name ?? k.id} (${k.level})`),
    weak: learn.weak.map((id) => topicById(id)?.title ?? id),
  }), [profile.name, answers.year, answers.hours, preferences.videoLanguages, preferences.knownSkills, learn.weak, displayRoleIds]);
}
