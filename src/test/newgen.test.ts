import { describe, expect, it } from "vitest";
import { OPEN_CATEGORIES, ROLES, roleById } from "@/data/roles";
import { SKILLS } from "@/data/skills";
import { TOPICS, topicsForSkill } from "@/data/topics";
import { questionsFor } from "@/data/interview";
import { keywordsFor } from "@/data/career";
import { BTECH_STAGES, OPEN_STAGES, trackOf } from "@/lib/flow";
import { detectSkills } from "@/lib/skillDetect";
import { stageText } from "@/lib/masterPrompt";
import { generatePlan } from "@/lib/plan";

const NEW_ROLES = ["fde", "vibe-coder", "ai-automation", "ai-agent-dev", "youtube-creator", "shortform-creator", "video-editor", "social-media-manager", "digital-marketer", "ai-freelancer"];
const NEW_SKILLS = ["aitools", "prompting", "vibecoding", "automation", "agents", "scripting", "videoedit", "thumbs", "ytgrowth", "social", "marketing", "freelancing"];

describe("new-generation roles", () => {
  it("all 10 exist in the open categories with full details", () => {
    for (const id of NEW_ROLES) {
      const r = roleById(id);
      expect(r, id).toBeDefined();
      expect(OPEN_CATEGORIES).toContain(r!.category);
      expect(r!.projects, id).toHaveLength(3);
      expect(r!.certificates.length, id).toBeGreaterThanOrEqual(3);
      expect(Object.keys(r!.traits).length, id).toBeGreaterThan(0);
      expect(r!.plain, id).not.toBe(r!.description);
      expect(keywordsFor(r!).length, id).toBeGreaterThanOrEqual(10);
    }
  });
  it("creator roles need no coding", () => {
    for (const id of ["youtube-creator", "shortform-creator", "video-editor", "social-media-manager", "digital-marketer"]) expect(roleById(id)!.codeLevel, id).toBe("none");
  });
  it("every role id is unique", () => {
    expect(new Set(ROLES.map((r) => r.id)).size).toBe(ROLES.length);
  });
  it("each new role has 20 interview questions with outlines and mistakes", () => {
    for (const id of NEW_ROLES) {
      const qs = questionsFor(id);
      expect(qs, id).toHaveLength(20);
      for (const q of qs) { expect(q.outline.length, q.question).toBeGreaterThanOrEqual(2); expect(q.mistake.length, q.question).toBeGreaterThan(5); }
    }
  });
});

describe("new-generation skills and lessons", () => {
  it("12 new skills, each with 3 lessons of 5 quiz questions with 4 different options", () => {
    for (const id of NEW_SKILLS) {
      expect(SKILLS.find((s) => s.id === id), id).toBeDefined();
      const ts = topicsForSkill(id);
      expect(ts, id).toHaveLength(3);
      for (const t of ts) {
        expect(t.why.length, t.id).toBeGreaterThan(20);
        expect(t.task.length, t.id).toBeGreaterThan(20);
        expect(t.quiz, t.id).toHaveLength(5);
        for (const q of t.quiz) { expect(new Set(q.options).size, q.q).toBe(4); expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(4); }
      }
    }
  });
  it("quiz answers are spread fairly over A–D in EVERY lesson (guards the old always-D bug)", () => {
    const all = TOPICS.flatMap((t) => t.quiz.map((q) => q.answer));
    for (let p = 0; p < 4; p++) {
      const share = all.filter((a) => a === p).length / all.length;
      expect(share, `option ${"ABCD"[p]}`).toBeGreaterThan(0.15);
      expect(share, `option ${"ABCD"[p]}`).toBeLessThan(0.35);
    }
  });
  it("the right answer isn't always in the same place", () => {
    const positions = NEW_SKILLS.flatMap((id) => topicsForSkill(id).flatMap((t) => t.quiz.map((q) => q.answer)));
    expect(new Set(positions).size).toBe(4);
  });
  it("a creator gets a real day-by-day plan", () => {
    const plan = generatePlan({ roleIds: ["youtube-creator"], mode: "focus", split: 80, known: [], hours: "2", days: 60 });
    expect(plan.length).toBeGreaterThan(5);
    const topics = new Set(plan.flatMap((d) => d.topicIds));
    expect([...topics].some((t) => t.startsWith("yt-") || t.startsWith("story-"))).toBe(true);
  });
  it("resume analysis recognises creator and AI skills", () => {
    const ids = detectSkills("Edited videos in DaVinci Resolve, designed thumbnails in Canva, built n8n workflows, used ChatGPT and prompt engineering.").map((h) => h.id);
    expect(ids).toEqual(expect.arrayContaining(["videoedit", "thumbs", "automation", "aitools", "prompting"]));
  });
});

describe("two starting tracks", () => {
  it("knows B.Tech students from everyone else", () => {
    for (const s of BTECH_STAGES) expect(trackOf(s)).toBe("btech");
    for (const s of OPEN_STAGES) expect(trackOf(s)).toBe("open");
    expect(trackOf(null)).toBeNull();
  });
  it("prompts describe the student's real stage (never 'CSE' for non-B.Tech)", () => {
    expect(stageText("3rd year")).toBe("3rd year (B.Tech CSE, India)");
    expect(stageText("Working professional")).toBe("Working professional (India)");
  });
});
