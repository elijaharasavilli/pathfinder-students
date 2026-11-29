import { describe, expect, it } from "vitest";
import { daysSaved, matchesComfort, paceFor, planDays, scoreQuiz, skillOverlap } from "@/lib/plan";
import { rankOf, swapFirstTwo, toggleRanked } from "@/lib/ranked";
import { roleById, ROLES } from "@/data/roles";
import { SKILLS } from "@/data/skills";
import { QUIZ } from "@/data/quiz";

describe("ranked select", () => {
  it("tap order is preference order", () => {
    let l: string[] = [];
    l = toggleRanked(l, "ta", 2).next;
    l = toggleRanked(l, "en", 2).next;
    expect(rankOf(l, "ta")).toBe(1);
    expect(rankOf(l, "en")).toBe(2);
  });
  it("removing re-numbers the rest", () => {
    expect(toggleRanked(["a", "b", "c"], "a", 4).next).toEqual(["b", "c"]);
  });
  it("refuses past max", () => {
    expect(toggleRanked(["a", "b"], "c", 2)).toEqual({ next: ["a", "b"], limited: true });
  });
  it("swaps 1 and 2", () => {
    expect(swapFirstTwo(["a", "b", "c"])).toEqual(["b", "a", "c"]);
  });
});

describe("data", () => {
  it("has 28 roles with skills from skills.ts", () => {
    expect(ROLES).toHaveLength(28);
    const ids = new Set(SKILLS.map((s) => s.id));
    for (const r of ROLES) for (const s of r.skillIds) expect(ids.has(s), `${r.id}:${s}`).toBe(true);
  });
  it("quiz roles exist", () => {
    for (const q of QUIZ) for (const o of q.options) for (const r of o.roles) expect(roleById(r), r).toBeDefined();
  });
});

describe("plan rules", () => {
  it("known skills save 1 day for basics, 2 for comfortable", () => {
    expect(daysSaved([{ id: "html", level: "basics" }, { id: "css", level: "comfortable" }])).toBe(3);
  });
  it("code comfort filters roles", () => {
    expect(matchesComfort("none", "low")).toBe(false);
    expect(matchesComfort("little", "low")).toBe(true);
    expect(matchesComfort("little", "high")).toBe(false);
    expect(matchesComfort("love", "high")).toBe(true);
  });
  it("focus uses the 1st role's days minus known skills it needs", () => {
    const b = planDays({ roleIds: ["frontend", "data-analyst"], mode: "focus", split: 70, known: [{ id: "html", level: "comfortable" }, { id: "excel", level: "basics" }], hours: "2" });
    expect(b.base).toBe(75);
    expect(b.known).toBe(2);
    expect(b.blend).toBe(0);
    expect(b.total).toBe(73);
  });
  it("blend adds the 2nd role's unique skills by its share", () => {
    const b = planDays({ roleIds: ["frontend", "data-analyst"], mode: "blend", split: 70, known: [], hours: "2" });
    // data analyst: 60 days, 6 skills, none shared with frontend -> 60 * 1 * 0.3
    expect(b.blend).toBe(18);
    expect(b.total).toBe(93);
  });
  it("more hours per day shortens the plan", () => {
    expect(planDays({ roleIds: ["frontend"], mode: "focus", split: 70, known: [], hours: "4+" }).total).toBe(38);
  });
  it("pace states", () => {
    expect(paceFor(90, 93)).toBe("great");
    expect(paceFor(70, 93)).toBe("tight");
    expect(paceFor(40, 93)).toBe("fast");
  });
  it("overlap is shared over all skills", () => {
    expect(skillOverlap(roleById("frontend")!, roleById("fullstack")!)).toBe(60);
  });
  it("quiz gives 2 points to 1st answer, 1 to 2nd", () => {
    const res = scoreQuiz({ q6: ["d", "a"] });
    expect(res.find((r) => r.id === "pentester")?.score).toBe(2);
    expect(res.find((r) => r.id === "ui-ux")?.score).toBe(1);
    expect(res[0]?.match).toBe(97);
  });
});

import { placeAt } from "@/lib/ranked";
describe("placeAt", () => {
  it("sets a role as 1st and pushes the old 1st to 2nd", () => {
    expect(placeAt(["a", "b"], "c", 1, 2)).toEqual(["c", "a"]);
  });
  it("2nd choice on an empty list becomes 1st", () => {
    expect(placeAt([], "c", 2, 2)).toEqual(["c"]);
  });
});
