import type { BadgeId } from "@/data/badges";
import type { CareerFacts } from "./career";

const RULES: Record<BadgeId, (f: CareerFacts) => boolean> = {
  "first-day": (f) => f.daysDone >= 1,
  "streak-7": (f) => f.bestStreak >= 7,
  "streak-30": (f) => f.bestStreak >= 30,
  "first-project": (f) => f.projectsDone >= 1,
  "quiz-master": (f) => f.mastered >= 5,
  "resume-ready": (f) => f.resumeScore >= 80,
  "interview-warrior": (f) => f.mocks >= 1,
  "first-application": (f) => f.appsSent >= 1,
  offer: (f) => f.offers >= 1,
};
export const earnedBadges = (f: CareerFacts): BadgeId[] => (Object.keys(RULES) as BadgeId[]).filter((id) => RULES[id](f));
