/**
 * "Try it without an account": the real app with one example student, Asha.
 * Her data lives in this browser tab only (see storage.ts), so it can never mix with the progress of a
 * real student on this device, and nothing is written online. Closing the tab forgets everything.
 */
import type { User } from "firebase/auth";
import type { Snapshot } from "@/context/app-store";
import type { AiMock } from "./interviewAi";
import { isoDate, weekKey } from "./progress";
import { clearDemoData, isDemo, save, setDemo } from "./storage";
import { generatePlan } from "./plan";
import { EMPTY_PORTFOLIO } from "./showcase";
import { topicById, topicsForSkill } from "@/data/topics";

export { isDemo } from "./storage";
export const DEMO_UID = "demo";
/** Looks like a signed-in student to the screens. It has no token, so every online service refuses it. */
export const DEMO_USER = { uid: DEMO_UID, displayName: "Asha (example)", email: null, emailVerified: false, providerData: [] } as unknown as User;

const DAYS_DONE = 9;
const daysAgo = (now: Date, n: number) => { const d = new Date(now); d.setDate(d.getDate() - n); return d; };

const EXAMPLE_INTERVIEW: Omit<AiMock, "at"> = {
  id: "ai-example", roleId: "frontend", kind: "mixed", overall: 64, technical: 7, communication: 6, problem: 6,
  items: [
    { qid: "x1", question: "What is the difference between let, const and var?", score: 8, answer: "let and const live inside the block, var lives in the whole function. const can't be assigned again, but an object inside it can still change.", feedback: "Correct, and the object part is a nice detail. Add one line about hoisting." },
    { qid: "x2", question: "How does the browser show a page?", score: 6, answer: "It reads the HTML and makes the DOM, then CSS, and then it paints.", feedback: "The order is right. Name the render tree and the layout step to sound sure." },
    { qid: "x3", question: "A page is slow on a cheap phone. What do you check first?", score: 7, answer: "I open the network tab and look for big images and big JavaScript. Then I run Lighthouse.", feedback: "Good plan. Say what you would change: smaller images, lazy loading, less JavaScript." },
    { qid: "x4", question: "How do you make a form easy for everyone?", score: 5, answer: "I add labels and clear errors.", feedback: "Right start. Mention the keyboard, focus and contrast." },
    { qid: "x5", question: "Tell me about a time you were stuck.", score: 6, answer: "My React list was not updating. I found out I changed the old array instead of making a new one.", feedback: "A real story, good. Finish with what you do differently now." },
  ],
  good: ["You explain with real things you did."], improve: ["Finish each answer with one example.", "Practise accessibility questions."],
};

/** Asha: third year, front-end first and data second, nine days done. The plan is made by the same code as for everyone. */
export function demoSnapshot(now: Date = new Date()): Snapshot {
  const roles = [{ id: "frontend", rank: 1 }, { id: "data-analyst", rank: 2 }];
  const plan = generatePlan({ roleIds: roles.map((r) => r.id), mode: "blend", split: 70, known: [], hours: "1 hour", days: 90, weak: [] });
  const bySkill: Record<string, number> = {};
  const quizBest: Record<string, number> = {};
  const tasks: Record<string, string[]> = {};
  let minutes = 0;
  plan.slice(0, DAYS_DONE).forEach((d, i) => {
    tasks[String(i + 1)] = ["video", "quiz", "practice"];
    minutes += d.minutes;
    if (d.kind !== "learn") return;
    d.topicIds.forEach((id, k) => {
      const t = topicById(id);
      if (!t) return;
      bySkill[t.skillId] = Math.min(1, (bySkill[t.skillId] ?? 0) + 1 / Math.max(1, topicsForSkill(t.skillId).length));
      quizBest[id] = [5, 4, 3, 4][(i + k) % 4]!;
    });
  });
  const yesterday = isoDate(daysAgo(now, 1));
  return {
    answers: { year: "3rd year", hours: "1 hour", knowsRole: "yes" },
    preferences: { videoLanguages: ["en"], roles, learnLanguages: ["js"], knownLanguages: [], knownSkills: [], codeComfort: null, roleMode: "blend", blendSplit: 70, days: 90 },
    finder: { answers: {}, tasters: {}, history: [] },
    profile: { name: "Asha", phone: "", email: "" },
    learn: {
      doneCount: DAYS_DONE, tasks, weak: [], notes: {}, quizBest, saved: [], watched: [], xp: DAYS_DONE * 250, streak: 5, bestStreak: 5, freezesLeft: 1, freezeWeek: weekKey(now),
      activity: Array.from({ length: DAYS_DONE }, (_, i) => isoDate(daysAgo(now, i < 5 ? i + 1 : i + 3))), minutes, focusSessions: 2,
      lastActive: yesterday, checkedOn: isoDate(now), adjust: null, bySkill, lastRecapWeek: 9,
    },
    career: {
      checklist: [], resume: null, template: "classic", practiced: ["frontend-f1", "frontend-f2", "frontend-p1"], mocks: [], aptitude: [], coding: { target: 10, solved: {}, days: [] }, apps: [],
      badgesSeen: [], promptSeen: true, uploads: { resume: null, projects: [] }, inboxRead: [], portfolio: EMPTY_PORTFOLIO, milestones: {}, certificateId: null,
      aiMocks: [{ ...EXAMPLE_INTERVIEW, at: daysAgo(now, 1).toISOString() }], guideSeen: now.toISOString(),
    },
    theme: "dark", sounds: false,
  };
}

/** Opens the real app as Asha. `go` is replaced in tests. */
export function startDemo(go: (to: string) => void = (to) => window.location.assign(to)) {
  setDemo(true);
  const s = demoSnapshot();
  for (const k of ["answers", "preferences", "finder", "profile", "learn", "career", "theme"] as const) save(k, s[k]);
  go("/home");
}

/** Leaves the example. A full page load, so no example data stays in memory. */
export function endDemo(to = "/signup", go: (to: string) => void = (x) => window.location.assign(x)) {
  if (isDemo()) { clearDemoData(); setDemo(false); }
  go(to);
}
