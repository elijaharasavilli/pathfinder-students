import { describe, expect, it } from "vitest";
import { dayKind, levelForXp, treeGrowth } from "@/lib/progress";

describe("levels", () => {
  it("starts at Lv.1 Explorer", () => expect(levelForXp(0)).toMatchObject({ level: 1, name: "Explorer" }));
  it("tops out at Lv.10 Architect", () => expect(levelForXp(99999)).toMatchObject({ level: 10, name: "Architect", progress: 1 }));
  it("2,560 XP is Lv.6", () => expect(levelForXp(2560).level).toBe(6));
});
describe("tree growth", () => {
  it("grows with completed days", () => expect(treeGrowth(12, 60)).toBeGreaterThan(treeGrowth(0, 60)));
  it("is full at the last day", () => expect(treeGrowth(60, 60)).toBe(1));
  it("marks revision and project days", () => {
    expect(dayKind(5)).toBe("revision");
    expect(dayKind(6)).toBe("project");
    expect(dayKind(1)).toBe("learn");
  });
});
