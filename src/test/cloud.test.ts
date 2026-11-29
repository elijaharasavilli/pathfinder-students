import { describe, expect, it } from "vitest";
import { rowFromSummary, weeklyFromActivity } from "@/lib/adminCloud";
import { isOnboarded } from "@/lib/flow";

describe("cloud admin rows", () => {
  const now = new Date("2026-11-29T10:00:00");

  it("counts active days per week, oldest first", () => {
    const w = weeklyFromActivity(["2026-11-29", "2026-11-28", "2026-11-20", "2026-10-01"], now);
    expect(w).toHaveLength(8);
    expect(w[7]).toBe(2);
    expect(w[6]).toBe(1);
    expect(w.reduce((a, b) => a + b, 0)).toBe(3); // October is older than 8 weeks
  });

  it("turns a Firestore summary into an admin row", () => {
    const fakeTs = { toDate: () => new Date("2026-11-25T10:00:00") } as never;
    const row = rowFromSummary("u1", { name: "Elijah", email: "e@x.com", year: "3rd year", roles: ["frontend", "data-analyst"], thinkingType: "BUILD", progressPct: 40, lastActiveAt: fakeTs }, now);
    expect(row.year).toBe("3rd");
    expect(row.role1).toBe("frontend");
    expect(row.role2).toBe("data-analyst");
    expect(row.type).toBe("BUILD");
    expect(row.secondType).toBeNull();
    expect(row.daysInactive).toBe(4);
  });

  it("handles a brand-new account with no summary yet", () => {
    const row = rowFromSummary("u2", { email: "new@x.com" }, now);
    expect(row.name).toBe("new@x.com");
    expect(row.role1).toBe("");
    expect(row.daysInactive).toBe(999);
  });
});

describe("onboarding", () => {
  it("is finished once roles and days are chosen", () => {
    expect(isOnboarded({ roles: [], days: null })).toBe(false);
    expect(isOnboarded({ roles: [{ id: "frontend" }], days: null })).toBe(false);
    expect(isOnboarded({ roles: [{ id: "frontend" }], days: 60 })).toBe(true);
  });
});

import { resumeTarget } from "@/lib/flow";
describe("continue where you left off", () => {
  it("finished students go back to their last app page", () => {
    expect(resumeTarget("/day/7", true)).toBe("/day/7");
    expect(resumeTarget("/career/resume", true)).toBe("/career/resume");
  });
  it("finished students are never sent back into setup", () => {
    expect(resumeTarget("/onboarding/3", true)).toBe("/home");
    expect(resumeTarget("/quiz/5", true)).toBe("/home");
    expect(resumeTarget(null, true)).toBe("/home");
  });
  it("students mid-setup resume the step they stopped at", () => {
    expect(resumeTarget("/onboarding/3", false)).toBe("/onboarding/3");
    expect(resumeTarget("/roles", false)).toBe("/roles");
    expect(resumeTarget("/home", false)).toBe("/onboarding/1");
    expect(resumeTarget(null, false)).toBe("/onboarding/1");
  });
});
