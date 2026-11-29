import { describe, expect, it } from "vitest";
import { buildMasterPrompt, buildQuickPrompt, QUICK_PROMPTS, type MPInput } from "@/lib/masterPrompt";

const input = (): MPInput => ({
  name: "Asha Kumar", phone: "9876543210", email: "asha@example.com", year: "3rd", hours: "2", days: 60, videoLanguages: ["Tamil", "English"],
  thinking: { primary: "The Builder", secondary: "The Designer", profile: [{ name: "Builder", pct: 80 }], confidence: "High", tasters: [{ name: "Builder", feedback: "loved it" }] },
  goal: { first: "Frontend Developer", second: "UI/UX Designer", mode: "Blend", split: 70, overlap: 25, top3: [{ name: "Frontend Developer", match: 95 }] },
  skillsComfortable: ["HTML"], skillsBasics: ["CSS"], langsKnown: ["Python"], langsToLearn: ["JavaScript"],
  notStarted: ["React basics"], next: ["Flexbox (CSS)"],
  progress: { daysDone: 12, totalDays: 60, streak: 5, level: "Lv.3 Tinkerer", xp: 900, completed: ["HTML tags"], mastered: [], weak: ["Grid"], quizAvg: 3.5, projectsDone: 1, badges: ["First Day"] },
  job: { readiness: 34, checklist: [{ title: "GitHub profile", done: true }], resumeScore: 70, practiced: 12, mocks: [], aptitude: [{ track: "Quantitative", accuracy: 80 }], codingSolved: 4, apps: [{ stage: "Applied", count: 2 }] },
});

describe("master prompt", () => {
  it("includes every section when data exists", () => {
    const { sections, text, words } = buildMasterPrompt(input(), { includeContact: false });
    expect(sections.map((s) => s.title)).toEqual(["ABOUT ME", "MY THINKING TYPE", "MY CAREER GOAL", "WHAT I ALREADY KNOW", "WHAT I DON'T KNOW YET", "WHAT I SHOULD LEARN NEXT", "MY PROGRESS", "MY JOB READINESS", "WHAT I NEED FROM YOU"]);
    expect(text).toContain("First name: Asha");
    expect(text).not.toContain("Kumar");
    expect(text).toContain("ask me up to 3 clarifying questions");
    expect(words).toBeGreaterThan(100);
  });
  it("leaves out phone and email unless the toggle is on", () => {
    expect(buildMasterPrompt(input(), { includeContact: false }).text).not.toMatch(/9876543210|asha@example\.com/);
    const on = buildMasterPrompt(input(), { includeContact: true }).text;
    expect(on).toContain("9876543210");
    expect(on).toContain("asha@example.com");
  });
  it("skips sections when data is missing", () => {
    const i = { ...input(), thinking: null, goal: null, skillsComfortable: [], skillsBasics: [], langsKnown: [], langsToLearn: [], notStarted: [], next: [] };
    const titles = buildMasterPrompt(i, { includeContact: false }).sections.map((s) => s.title);
    expect(titles).toEqual(["ABOUT ME", "MY PROGRESS", "MY JOB READINESS", "WHAT I NEED FROM YOU"]);
  });
  it("quick prompts carry the same context", () => {
    for (const q of QUICK_PROMPTS) {
      const t = buildQuickPrompt(q.id, input(), { includeContact: false });
      expect(t, q.id).toContain("ABOUT ME");
      expect(t, q.id).toContain("Frontend Developer");
      expect(t, q.id).toContain("WHAT I NEED");
      expect(t, q.id).not.toContain("9876543210");
    }
  });
});
