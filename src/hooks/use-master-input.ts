import { useMemo } from "react";
import { useApp } from "@/context/app-store";
import { videoLanguageById } from "@/data/languages";
import { progLanguageById } from "@/data/programmingLanguages";
import { roleById } from "@/data/roles";
import { skillById } from "@/data/skills";
import { TYPE_IDS, TYPES } from "@/data/thinkingTypes";
import { topicById } from "@/data/topics";
import { TRACKS, aptSetById } from "@/data/aptitude";
import { STAGES } from "@/lib/career";
import { keywordsFor } from "@/data/career";
import { analyzeProject } from "@/lib/projectAnalysis";
import { analyzeResume } from "@/lib/resumeAnalysis";
import type { MPInput } from "@/lib/masterPrompt";
import { skillOverlap } from "@/lib/plan";
import { levelForXp } from "@/lib/progress";
import { rankRoles } from "@/lib/roleFinder";
import { useCareer } from "./use-career";

const FEEDBACK: Record<number, string> = { 10: "loved it", 0: "okay", [-10]: "not for me" };
const CONF: Record<string, string> = { high: "High", medium: "Medium", low: "Low" };

/** Assembles every piece of user data the Master Prompt needs. */
export function useMasterInput(): MPInput {
  const { profile, answers, preferences, finder, learn, plan, currentDay, career, displayRoleIds } = useApp();
  const c = useCareer();
  return useMemo(() => {
    const last = finder.history[finder.history.length - 1];
    const r1 = roleById(displayRoleIds[0] ?? ""), r2 = roleById(displayRoleIds[1] ?? "");
    const known = new Set(preferences.knownSkills.map((k) => k.id));
    const required = [...new Set([...(r1?.skillIds ?? []), ...(r2?.skillIds ?? [])])];
    const upcoming = plan.filter((d) => d.n >= currentDay && d.kind === "learn").flatMap((d) => d.topicIds);
    const next = [...new Set(upcoming)].slice(0, 5).map((id) => { const t = topicById(id); return t ? `${t.title} (${skillById(t.skillId)?.name ?? t.skillId})` : id; });
    const scores = Object.values(learn.quizBest);
    const up = career.uploads;
    const ra = up.resume ? analyzeResume(up.resume.text, r1 ? keywordsFor(r1) : []) : null;
    const accuracy = (track: string) => {
      const a = career.aptitude.filter((x) => aptSetById(x.setId)?.track === track);
      const tot = a.reduce((s, x) => s + x.total, 0);
      return tot ? Math.round((a.reduce((s, x) => s + x.correct, 0) / tot) * 100) : null;
    };
    return {
      name: profile.name, phone: profile.phone, email: profile.email,
      year: answers.year, hours: answers.hours, days: preferences.days ?? (plan.length || null),
      videoLanguages: preferences.videoLanguages.map((id) => videoLanguageById(id)?.label ?? id),
      thinking: last ? {
        primary: TYPES[last.primary].title, secondary: TYPES[last.secondary].title,
        profile: TYPE_IDS.map((t) => ({ name: TYPES[t].name, pct: Math.round(last.profile[t]) })),
        confidence: CONF[last.confidence] ?? last.confidence,
        tasters: Object.entries(finder.tasters).map(([t, f]) => ({ name: TYPES[t as keyof typeof TYPES]?.name ?? t, feedback: FEEDBACK[f as number] ?? "okay" })),
      } : null,
      goal: r1 ? {
        first: r1.name, second: r2?.name, mode: preferences.roleMode === "focus" ? "Focus" : "Blend",
        split: r2 ? preferences.blendSplit : undefined, overlap: r1 && r2 ? skillOverlap(r1, r2) : undefined,
        top3: last ? rankRoles(last.profile, preferences.codeComfort).slice(0, 3).map((x) => ({ name: roleById(x.id)?.name ?? x.id, match: x.match })) : [],
      } : null,
      skillsComfortable: preferences.knownSkills.filter((k) => k.level === "comfortable").map((k) => skillById(k.id)?.name ?? k.id),
      skillsBasics: preferences.knownSkills.filter((k) => k.level === "basics").map((k) => skillById(k.id)?.name ?? k.id),
      langsKnown: preferences.knownLanguages.map((id) => progLanguageById(id)?.label ?? id),
      langsToLearn: preferences.learnLanguages.map((id) => progLanguageById(id)?.label ?? id),
      notStarted: required.filter((id) => !known.has(id) && !(learn.bySkill[id] ?? 0)).map((id) => skillById(id)?.name ?? id),
      next,
      progress: {
        daysDone: learn.doneCount, totalDays: plan.length, streak: learn.streak, level: `Lv.${levelForXp(learn.xp).level} ${levelForXp(learn.xp).name}`, xp: learn.xp,
        completed: c.learnedTopics.map((id) => topicById(id)?.title ?? id), mastered: c.masteredNames, weak: learn.weak.map((id) => topicById(id)?.title ?? id),
        quizAvg: scores.length ? Math.round((scores.reduce((s, x) => s + x, 0) / scores.length) * 10) / 10 : null,
        projectsDone: c.facts.projectsDone, badges: c.badges.filter((b) => b.earned).map((b) => b.name),
      },
      job: {
        readiness: c.readiness.score,
        checklist: c.checklist.map((x) => ({ title: CHECK_TITLE[x.id] ?? x.id, done: x.done })),
        resumeScore: c.ats?.score ?? null, practiced: c.facts.practiced, mocks: [...(career.aiMocks ?? []).map((m) => m.overall), ...career.mocks.map((m) => m.score)],
        aptitude: TRACKS.map((t) => ({ track: t.name, accuracy: accuracy(t.id) })),
        codingSolved: Object.values(career.coding.solved).reduce((s, x) => s + x, 0),
        apps: STAGES.map((s) => ({ stage: s.label, count: career.apps.filter((a) => a.stage === s.id).length })),
      },
      uploads: {
        resume: ra ? {
          score: ra.score,
          skills: ra.skills.map((h) => skillById(h.id)?.name ?? h.id).slice(0, 12),
          missingKeywords: ra.keywords.missing.slice(0, 8),
          topIssues: ra.issues.filter((x) => x.severity !== "low").slice(0, 3).map((x) => x.message),
        } : null,
        projects: up.projects.map((p) => {
          const a = analyzeProject(p.source);
          return { name: p.source.name, url: p.source.url, languages: a.languages.map((l) => l.name), score: a.score };
        }),
      },
    };
  }, [profile, answers, preferences, finder, learn, plan, currentDay, career, displayRoleIds, c]);
}

const CHECK_TITLE: Record<string, string> = {
  github: "GitHub profile", linkedin: "LinkedIn profile", resume: "ATS resume", projects: "3 deployed projects", certs: "Free certificates",
  interview: "20 interview questions", mock: "1 mock interview", aptitude: "3 aptitude sets", applications: "10 applications",
};
