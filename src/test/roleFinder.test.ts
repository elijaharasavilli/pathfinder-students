import { describe, expect, it } from "vitest";
import { FINDER_QUESTIONS, NOT_SURE } from "@/data/roleFinder";
import { ROLES, roleById } from "@/data/roles";
import { TYPE_IDS } from "@/data/thinkingTypes";
import {
  applyTasters, confidence, diffProfiles, maxPoints, normalize, rawPoints, roleMatch, scoreProfile, selectAnswer, suggestRoles, topTypes, type TypeProfile,
} from "@/lib/roleFinder";

const flat = (v: number): TypeProfile => ({ BUILD: v, DESIGN: v, DATA: v, SECURE: v, SYSTEMS: v, PEOPLE: v });

describe("role finder data", () => {
  it("12 questions, A–D options, every role has traits", () => {
    expect(FINDER_QUESTIONS).toHaveLength(12);
    for (const q of FINDER_QUESTIONS) expect(q.options.map((o) => o.id)).toEqual(["a", "b", "c", "d"]);
    expect(ROLES).toHaveLength(28);
    for (const r of ROLES) expect(Object.keys(r.traits).length, r.id).toBeGreaterThan(0);
  });
});

describe("role finder scoring", () => {
  it("1st pick gives 2 points, 2nd gives 1", () => {
    const p = rawPoints({ q1: ["a", "b"] });
    expect(p.BUILD).toBe(2);
    expect(p.DESIGN).toBe(1);
  });
  it("Q11 splits points equally", () => {
    const p = rawPoints({ q11: ["a", "c"] });
    expect(p.BUILD).toBe(1);
    expect(p.DATA).toBe(1);
    expect(p.SYSTEMS).toBe(0.5);
    expect(p.SECURE).toBe(0.5);
  });
  it("\"I'm not sure yet\" gives 0 and is exclusive", () => {
    expect(Object.values(rawPoints({ q1: [NOT_SURE] })).every((v) => v === 0)).toBe(true);
    expect(selectAnswer(["a"], ["a", NOT_SURE])).toEqual([NOT_SURE]);
    expect(selectAnswer([NOT_SURE], [NOT_SURE, "b"])).toEqual(["b"]);
  });
  it("normalizes each type by its own maximum", () => {
    const max = maxPoints();
    for (const t of TYPE_IDS) expect(max[t]).toBeGreaterThan(0);
    const all = Object.fromEntries(FINDER_QUESTIONS.map((q) => {
      const best = q.options.filter((o) => (o.types.BUILD ?? 0) > 0).sort((a, b) => (b.types.BUILD ?? 0) - (a.types.BUILD ?? 0));
      return [q.id, best.slice(0, 2).map((o) => o.id)];
    }));
    expect(scoreProfile(all).BUILD).toBe(100);
    expect(normalize(flat(0), max).DATA).toBe(0);
  });
  it("tie within 5 points is balanced", () => {
    expect(topTypes({ ...flat(10), BUILD: 70, DESIGN: 66 }).balanced).toBe(true);
    expect(topTypes({ ...flat(10), BUILD: 70, DESIGN: 60 }).balanced).toBe(false);
    expect(topTypes({ ...flat(10), BUILD: 70, DESIGN: 60 }).primary).toBe("BUILD");
  });
  it("confidence levels by not-sure count", () => {
    expect(confidence(1)).toBe("high");
    expect(confidence(2)).toBe("medium");
    expect(confidence(3)).toBe("medium");
    expect(confidence(4)).toBe("low");
  });
  it("code comfort lowers code-heavy roles", () => {
    const p = { ...flat(0), BUILD: 90, SYSTEMS: 60 };
    const backend = roleById("backend")!;
    const base = roleMatch(p, backend, "love");
    expect(roleMatch(p, backend, "none")).toBe(base - 15);
    expect(roleMatch(p, backend, "little")).toBe(base - 5);
    expect(roleMatch(p, roleById("ui-ux")!, "none")).toBe(roleMatch(p, roleById("ui-ux")!, "love"));
  });
  it("taster feedback moves a type by ±10", () => {
    const p = applyTasters(flat(50), { DATA: 10, SECURE: -10, DESIGN: 0 });
    expect(p.DATA).toBe(60);
    expect(p.SECURE).toBe(40);
    expect(p.DESIGN).toBe(50);
  });
  it("suggests the best role for each top type", () => {
    const s = suggestRoles({ ...flat(5), SECURE: 90, DESIGN: 60 }, "love");
    expect(roleById(s[0]!)!.traits.SECURE).toBeGreaterThanOrEqual(0.9);
    expect(roleById(s[1]!)!.traits.DESIGN).toBeGreaterThanOrEqual(0.9);
  });
  it("diff shows what changed", () => {
    expect(diffProfiles(flat(40), { ...flat(40), DESIGN: 52 })).toEqual([{ type: "DESIGN", delta: 12 }]);
  });
});
