import { describe, expect, it } from "vitest";
import { canTick, checkSubmission, careerUnlocked, dayReady, DEFAULT_TESTING, MAX_SUBMISSION, MIN_SUBMISSION, stepXp, TICKABLE } from "@/lib/dayRules";
import { dayTasks } from "@/lib/progress";
import { XP } from "@/lib/progress";

describe("XP is earned only by real completion, once per step", () => {
  it("a step pays XP the first time only", () => {
    expect(stepXp([], "video", XP.task)).toEqual({ award: true, xp: 50 });
    expect(stepXp(["video"], "video", XP.task)).toEqual({ award: false, xp: 0 }); // untick + tick again = no extra XP
  });
  it("only project steps can be ticked; video, quiz and practice need real actions", () => {
    expect(canTick("practice")).toBe(false);
    // Video completes by opening a video and quiz by passing it — never by a tick (the Home/Progress bug).
    expect(canTick("video")).toBe(false);
    expect(canTick("quiz")).toBe(false);
    expect(canTick("build")).toBe(true); // project-day steps stay tickable
    expect(TICKABLE.has("practice")).toBe(false);
  });
  it("a day completes only when every step is done (no free XP for skipped steps)", () => {
    const steps = dayTasks("learn").map((t) => t.id);
    expect(steps.sort()).toEqual(["practice", "quiz", "video"]);
    expect(dayReady(steps, ["video", "quiz"])).toBe(false);
    expect(dayReady(steps, ["video", "quiz", "practice"])).toBe(true);
    expect(dayReady(steps, [])).toBe(false);
  });
});

describe("practice submissions", () => {
  it("rejects empty or tiny work", () => {
    expect(checkSubmission("   ").ok).toBe(false);
    expect(checkSubmission("print(1)").ok).toBe(false); // under 20 characters
    expect(checkSubmission("x".repeat(MIN_SUBMISSION - 1)).ok).toBe(false);
  });
  it("accepts real work and trims it", () => {
    const r = checkSubmission("  def add(a, b):\r\n    return a + b  ");
    expect(r).toEqual({ ok: true, text: "def add(a, b):\n    return a + b" });
  });
  it("rejects very long work", () => {
    expect(checkSubmission("x".repeat(MAX_SUBMISSION + 1)).ok).toBe(false);
  });
});

describe("testing switches", () => {
  it("while testing, everything is open by default", () => {
    expect(DEFAULT_TESTING).toEqual({ careerOpen: true, promptsOpen: true });
    expect(careerUnlocked(false, DEFAULT_TESTING)).toBe(true);
  });
  it("switching Career Hub OFF restores the 60% rule, and prompts are independent", () => {
    const careerOff = { careerOpen: false, promptsOpen: true };
    expect(careerUnlocked(false, careerOff)).toBe(false);
    expect(careerUnlocked(true, careerOff)).toBe(true);
  });
});
