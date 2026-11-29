import { describe, expect, it } from "vitest";
import { buildMasterPrompt, buildQuickPrompt, QUICK_PROMPTS, type MPInput } from "@/lib/masterPrompt";

const input = (): MPInput => ({
  name: "Asha Kumar", phone: "9876543210", email: "asha@example.com", year: "3rd", hours: "2", days: 60, videoLanguages: ["Tamil", "English"],
  thinking: { primary: "The Builder", secondary: "The Designer", profile: [{ name: "Builder", pct: 80 }], confidence: "High", tasters: [{ name: "Builder", feedback: "loved it" }] },
  goal: { first: "Frontend Developer", second: "UI/UX Designer", mode: "Blend", split: 70, overlap: 25, top3: [{ name: "Frontend Developer", match: 95 }] },
  skillsComfortable: ["HTML"], skillsBasics: ["CSS"], langsKnown: ["Python"], langsToLearn: ["JavaScript"],
  notStarted: ["React basics"], next: ["Flexbox (CSS)"],
  progress: { daysDone: 12, totalDays: 60, streak: 5, level: "Lv.3 Tinkerer", xp: 900, completed: ["HTML tags"], mastered: [], weak: ["Grid"], quizAvg: 3.5, projectsDone: 1, badges: ["First Day"] },
  job: { readiness: 34, checklist: [{ title: "GitHub profile", done: true }], resumeScore: 70, practiced: 12, mocks: [], aptitude: [{ track: "Quantitative", accuracy: 80 }, { track: "Logical", accuracy: 40 }], codingSolved: 4, apps: [{ stage: "Applied", count: 2 }] },
});

describe("master prompt", () => {
  it("has a role, the student's data in <my_profile>, then instructions", () => {
    const { sections, text, words } = buildMasterPrompt(input(), { includeContact: false });
    expect(sections.map((s) => s.title)).toEqual(["YOUR ROLE", "ABOUT ME", "MY THINKING TYPE", "MY CAREER GOAL", "WHAT I ALREADY KNOW", "WHAT I DON'T KNOW YET", "WHAT I SHOULD LEARN NEXT", "MY PROGRESS", "MY JOB READINESS", "WHAT I NEED FROM YOU"]);
    const role = text.indexOf("career mentor"), open = text.indexOf("<my_profile>"), close = text.indexOf("</my_profile>"), how = text.indexOf("HOW TO WORK WITH ME");
    expect(role).toBeGreaterThan(-1);
    expect(role).toBeLessThan(open);
    expect(open).toBeLessThan(close);
    expect(close).toBeLessThan(how);
    expect(words).toBeGreaterThan(300);
  });
  it("is personal, not generic", () => {
    const t = buildMasterPrompt(input(), { includeContact: false }).text;
    expect(t).toContain("First name: Asha");
    expect(t).not.toContain("Kumar");
    expect(t).toContain("fresher Frontend Developer in India");
    expect(t).toContain("2 hours a day");
    expect(t).toContain("YouTube search terms in Tamil and English");
    expect(t).toContain('"switch?"'); // only because a 2nd role exists
    expect(t).toMatch(/If I write in Tamil/);
  });
  it("tells the AI never to invent facts or links, and to ask first", () => {
    const t = buildMasterPrompt(input(), { includeContact: false }).text;
    expect(t).toMatch(/Never invent facts about me/);
    expect(t).toMatch(/Don't paste YouTube or website links from memory/);
    expect(t).toMatch(/at most 3 short questions/);
  });
  it("leaves out phone and email unless the toggle is on", () => {
    expect(buildMasterPrompt(input(), { includeContact: false }).text).not.toMatch(/9876543210|asha@example\.com/);
    const on = buildMasterPrompt(input(), { includeContact: true }).text;
    expect(on).toContain("9876543210");
    expect(on).toContain("asha@example.com");
  });
  it("skips sections when data is missing", () => {
    const i = { ...input(), thinking: null, goal: null, skillsComfortable: [], skillsBasics: [], langsKnown: [], langsToLearn: [], notStarted: [], next: [] };
    const { sections, text } = buildMasterPrompt(i, { includeContact: false });
    expect(sections.map((s) => s.title)).toEqual(["YOUR ROLE", "ABOUT ME", "MY PROGRESS", "MY JOB READINESS", "WHAT I NEED FROM YOU"]);
    expect(text).not.toContain('"switch?"');
  });
  it("includes uploaded resume and projects when present", () => {
    const i = { ...input(), uploads: { resume: { score: 62, skills: ["React basics"], missingKeywords: ["TypeScript"], topIssues: ["No GitHub profile link."] }, projects: [{ name: "PathFinder", url: "https://github.com/a/b", languages: ["TypeScript"], score: 71 }] } };
    const t = buildMasterPrompt(i, { includeContact: false }).text;
    expect(t).toContain("MY RESUME & PROJECTS");
    expect(t).toContain("scored 62/100");
    expect(t).toContain('Project "PathFinder"');
  });
});

describe("quick prompts", () => {
  it("each has a role, context, task, format and rules — and no contact details", () => {
    for (const q of QUICK_PROMPTS) {
      const t = buildQuickPrompt(q.id, input(), { includeContact: false });
      for (const part of ["<my_profile>", "</my_profile>", "## WHAT I NEED", "## FORMAT", "## RULES", "ABOUT ME", "Frontend Developer"]) expect(t, `${q.id}: ${part}`).toContain(part);
      expect(t, q.id).not.toContain("9876543210");
      expect(t, q.id).toMatch(/Never invent facts about me/);
    }
  });
  it("uses the student's real data inside the task", () => {
    expect(buildQuickPrompt("weak", input(), { includeContact: false })).toContain("Teach me my weak topics one at a time: Grid");
    expect(buildQuickPrompt("aptitude", input(), { includeContact: false })).toContain("My weakest track is Logical (40%)");
    expect(buildQuickPrompt("switch", input(), { includeContact: false })).toContain("switch to UI/UX Designer");
    expect(buildQuickPrompt("week", input(), { includeContact: false })).toContain("Each day must fit 2 hours");
  });
});
