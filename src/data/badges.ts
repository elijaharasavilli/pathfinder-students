import { Award, Briefcase, Flame, FileCheck, Mic, PartyPopper, Rocket, Sprout, Trophy, type LucideIcon } from "lucide-react";

export type BadgeId = "first-day" | "streak-7" | "streak-30" | "first-project" | "quiz-master" | "resume-ready" | "interview-warrior" | "first-application" | "offer";
export type Badge = { id: BadgeId; name: string; condition: string; icon: LucideIcon };

export const BADGES: Badge[] = [
  { id: "first-day", name: "First Day", condition: "Complete Day 1 of your plan", icon: Sprout },
  { id: "streak-7", name: "7-Day Streak", condition: "Learn 7 days in a row", icon: Flame },
  { id: "streak-30", name: "30-Day Streak", condition: "Learn 30 days in a row", icon: Trophy },
  { id: "first-project", name: "First Project", condition: "Finish your first project day", icon: Rocket },
  { id: "quiz-master", name: "Quiz Master", condition: "Master 5 topics (4/5 or better)", icon: Award },
  { id: "resume-ready", name: "Resume Ready", condition: "Reach a resume score of 80", icon: FileCheck },
  { id: "interview-warrior", name: "Interview Warrior", condition: "Finish a mock interview", icon: Mic },
  { id: "first-application", name: "First Application", condition: "Move a job card to Applied", icon: Briefcase },
  { id: "offer", name: "Offer Received", condition: "Move a job card to Offer", icon: PartyPopper },
];
