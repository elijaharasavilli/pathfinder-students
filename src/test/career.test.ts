import { describe, expect, it } from "vitest";
import { APT_SETS, TRACKS } from "@/data/aptitude";
import { GROUP_COUNT, questionsFor } from "@/data/interview";
import { ROLES } from "@/data/roles";
import { earnedBadges } from "@/lib/badges";
import { autoDone, codingStreak, mockScore, type CareerFacts } from "@/lib/career";
import { readiness, READINESS_WEIGHTS } from "@/lib/readiness";
import { atsCheck, atsPrompt, gradYear, hasKeyword, prefillResume, resumePlainText, startsWithVerb, wordCount, writeBullet, writeSummary, type Resume } from "@/lib/resume";
import { keywordsFor, ROLE_KEYWORDS } from "@/data/career";

const F: CareerFacts = { planPct: 0, daysDone: 0, bestStreak: 0, projectsDone: 0, mastered: 0, masteryPct: 0, practiced: 0, mocks: 0, aptSetsDone: 0, appsSent: 0, offers: 0, resumeScore: 0 };

describe("interview content", () => {
  it("every one of the 38 roles has exactly 8 fundamentals, 8 practical and 4 HR", () => {
    expect(ROLES).toHaveLength(38);
    for (const r of ROLES) {
      const qs = questionsFor(r.id);
      expect(qs.filter((q) => q.group === "f"), r.id).toHaveLength(GROUP_COUNT.f);
      expect(qs.filter((q) => q.group === "p"), r.id).toHaveLength(GROUP_COUNT.p);
      expect(qs.filter((q) => q.group === "h"), r.id).toHaveLength(GROUP_COUNT.h);
      for (const q of qs) {
        expect(q.outline.length, q.id).toBeGreaterThanOrEqual(2);
        expect(q.outline.length, q.id).toBeLessThanOrEqual(5);
        expect(q.mistake.length, q.id).toBeGreaterThan(5);
      }
    }
  });
});

describe("aptitude content", () => {
  it("3 tracks × 5 sets × 10 questions", () => {
    for (const t of TRACKS) {
      const sets = APT_SETS.filter((s) => s.track === t.id);
      expect(sets).toHaveLength(5);
      for (const s of sets) expect(s.questions, s.id).toHaveLength(10);
    }
  });
  it("every MCQ has 4 distinct options, exactly 1 correct answer and a solution", () => {
    for (const q of APT_SETS.flatMap((s) => s.questions)) {
      expect(q.options, q.id).toHaveLength(4);
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4, q.id).toBe(true);
      expect(q.solution.trim().length, q.id).toBeGreaterThan(10);
    }
  });
});

describe("readiness", () => {
  it("weights add to 100 and full facts give 100", () => {
    expect(Object.values(READINESS_WEIGHTS).reduce((a, b) => a + b, 0)).toBe(100);
    const full = readiness({ ...F, planPct: 1, projectsDone: 3, masteryPct: 1, practiced: 20, mocks: 1, aptSetsDone: 3 }, 9, 9);
    expect(full.score).toBe(100);
  });
  it("uses 30/20/15/15/10/10", () => {
    expect(readiness({ ...F, planPct: 1 }, 0, 9).score).toBe(30);
    expect(readiness({ ...F, projectsDone: 3 }, 0, 9).score).toBe(20);
    expect(readiness(F, 9, 9).score).toBe(15);
    expect(readiness({ ...F, aptSetsDone: 3 }, 0, 9).score).toBe(10);
  });
  it("next best step picks the biggest gain", () => {
    expect(readiness(F, 0, 9).next.id).toBe("projects");
    expect(readiness({ ...F, projectsDone: 3, aptSetsDone: 0, practiced: 20, mocks: 1 }, 9, 9).next.id).toBe("aptitude");
  });
});

describe("checklist + badges", () => {
  it("auto items tick from activity", () => {
    expect(autoDone("interview", { ...F, practiced: 19 })).toBe(false);
    expect(autoDone("interview", { ...F, practiced: 20 })).toBe(true);
    expect(autoDone("aptitude", { ...F, aptSetsDone: 3 })).toBe(true);
    expect(autoDone("applications", { ...F, appsSent: 10 })).toBe(true);
    expect(autoDone("github", { ...F, practiced: 99 })).toBe(false);
  });
  it("badges unlock at their conditions", () => {
    expect(earnedBadges(F)).toEqual([]);
    const e = earnedBadges({ ...F, daysDone: 1, bestStreak: 7, mastered: 5, mocks: 1, offers: 1 });
    expect(e).toEqual(expect.arrayContaining(["first-day", "streak-7", "quiz-master", "interview-warrior", "offer"]));
    expect(e).not.toContain("streak-30");
  });
  it("mock score and coding streak", () => {
    expect(mockScore(["nailed", "okay", "need", "nailed"])).toBe(63);
    expect(codingStreak(["2026-01-10", "2026-01-09", "2026-01-07"], "2026-01-10")).toBe(2);
    expect(codingStreak(["2026-01-09"], "2026-01-10")).toBe(1);
  });
});

describe("resume", () => {
  const base = (): Resume => ({ ...prefillResume({ name: "Asha K", email: "a@x.com", phone: "", year: "4th", skills: ["HTML", "CSS", "React"], projects: ["Todo app"], roleName: "Frontend" }), summary: "Student.", college: "ABC College" });
  it("bullet writer uses verb + what + tech + result", () => {
    expect(writeBullet({ verb: "Built", what: "a todo app", tech: "React", result: "used by 50 students" })).toBe("Built a todo app using React, used by 50 students.");
    expect(startsWithVerb("Built a thing")).toBe(true);
    expect(startsWithVerb("Worked on a thing")).toBe(false);
  });
  it("ATS check flags missing sections and keywords", () => {
    const r = base();
    const a = atsCheck({ ...r, summary: "" }, ["React", "Git"]);
    expect(a.checks.find((c) => c.id === "sections")!.pass).toBe(false);
    expect(a.matched).toEqual(["React"]);
    expect(a.missing).toEqual(["Git"]);
    const good: Resume = { ...r, summary: "", skills: [...r.skills, "Git"], projects: [{ title: "Todo app", tech: "React", link: "", bullets: ["Built a todo app using React, used by 50 students."] }] };
    expect(atsCheck(good, ["React", "Git"]).checks.find((c) => c.id === "sections")!.detail).toBe("Missing: Summary");
    good.summary = "Student.";
    const b = atsCheck(good, ["React", "Git"]);
    expect(b.checks.every((c) => c.pass)).toBe(true);
    expect(b.score).toBe(100);
    expect(b.score).toBeGreaterThan(a.score);
  });
});

describe("resume — live form data", () => {
  const empty = (): Resume => prefillResume({ name: "", email: "", phone: "", year: null, skills: [], projects: [], roleName: "" });
  it("filled summary, skills, projects and education count as present", () => {
    const r: Resume = { ...empty(), name: "Asha K", phone: "98765 43210", summary: "CS student.", skills: ["React"], projects: [{ title: "Portfolio", tech: "", link: "", bullets: [] }], degree: "", college: "ABC College" };
    expect(atsCheck(r, []).checks.find((c) => c.id === "sections")!.pass).toBe(true);
    expect(atsCheck({ ...r, summary: "  " }, []).checks.find((c) => c.id === "sections")!.detail).toBe("Missing: Summary");
  });
  it("word count counts only real text", () => {
    const r: Resume = { ...empty(), degree: "", name: "Asha K", summary: "Builds fast web apps.", skills: ["React", "Git"] };
    expect(atsCheck(r, []).words).toBe(wordCount("Asha K Builds fast web apps. React, Git"));
    expect(atsCheck(r, []).words).toBe(8);
  });
  it("placeholders never reach the text and empty sections are hidden", () => {
    const t = resumePlainText({ ...empty(), degree: "", name: "Asha" });
    expect(t).toBe("ASHA");
    expect(t).not.toMatch(/hackathon|Your Name|SUMMARY/);
  });
  it("keywords match whole words only", () => {
    expect(hasKeyword(" css html ", "C")).toBe(false);
    expect(hasKeyword(" c++, unity ", "C++")).toBe(true);
    expect(hasKeyword(" c#. ", "C#")).toBe(true);
  });
});

describe("resume writers", () => {
  it("summary is natural, mentions only the 1st role, handles one project", () => {
    const s = writeSummary({ roleName: "Game Developer", skills: ["C#", "Unity"], projects: ["2D platformer game with three levels"], year: "3rd" });
    expect(s).toBe("Computer Science student focused on Game Development, with hands-on experience building a 2D platformer game with three levels. Skilled in C# and Unity. Looking for a Game Developer role to keep learning and deliver clean, reliable work.");
    expect(s).not.toMatch(/Built 1 project|including/);
  });
  it("summary lists two projects and never the 2nd role", () => {
    const s = writeSummary({ roleName: "Frontend Developer", skills: [], projects: ["portfolio site", "expense tracker"], year: "Graduate" });
    expect(s).toContain("graduate focused on Frontend Development, with hands-on experience building a portfolio site and an expense tracker.");
  });
  it("bullet is one natural action-verb sentence with the tech", () => {
    expect(writeBullet({ verb: "Developed", what: "a 2D platformer with three levels", tech: "Unity, C#", result: "implementing player physics and collectibles" }))
      .toBe("Developed a 2D platformer with three levels using Unity and C#, implementing player physics and collectibles.");
  });
  it("graduation year comes from year of study on a 4-year degree", () => {
    const now = new Date("2026-11-29");
    expect(gradYear("1st", now)).toBe("Expected 2029");
    expect(gradYear("2nd", now)).toBe("Expected 2028");
    expect(gradYear("3rd", now)).toBe("Expected 2027");
    expect(gradYear("4th", now)).toBe("Expected 2026");
  });
  it("project days get the role's main tools as tech", () => {
    const r = prefillResume({ name: "A", email: "", phone: "", year: null, skills: [], projects: ["Shooter"], roleName: "Game Developer", tools: ["Unity", "Unreal Engine", "Blender", "Git LFS"] });
    expect(r.projects[0]!.tech).toBe("Unity, Unreal Engine and Blender");
  });
});

describe("role keywords", () => {
  it("every role has its own curated list", () => {
    for (const r of ROLES) expect(ROLE_KEYWORDS[r.id]?.length ?? 0).toBeGreaterThanOrEqual(8);
  });
  it("game developer keywords are relevant", () => {
    const k = keywordsFor(ROLES.find((r) => r.id === "game-dev")!);
    expect(k).toEqual(["C++", "C#", "Unity", "Unreal Engine", "Blender", "OOP", "DSA", "Git", "Game physics", "Shaders"]);
  });
});

describe("ATS prompt", () => {
  const r = prefillResume({ name: "Asha", email: "", phone: "", year: null, skills: ["React"], projects: [], roleName: "" });
  it("includes resume, role, keywords and the job description when given", () => {
    const p = atsPrompt({ resume: r, roleName: "Frontend Developer", matched: ["React"], missing: ["Git"], jobDescription: "We need TypeScript." });
    expect(p).toContain("TARGET ROLE: Frontend Developer");
    expect(p).toContain("KEYWORDS MISSING FROM MY RESUME: Git");
    expect(p).toContain("We need TypeScript.");
    expect(p).toContain("ASHA");
    expect(p).toMatch(/Never invent experience/);
  });
  it("leaves out the job description block when empty", () => {
    expect(atsPrompt({ resume: r, roleName: "X", matched: [], missing: [] })).not.toContain("JOB DESCRIPTION");
  });
});
