import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bunnyInterview, bunnyQuestions } from "@/lib/bunny";
import { DEMO_USER, demoSnapshot, endDemo, isDemo, startDemo } from "@/lib/demo";
import { isOnboarded } from "@/lib/flow";
import { load, save } from "@/lib/storage";
import { questionsFor } from "@/data/interview";
import { roleById } from "@/data/roles";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe("the example student", () => {
  it("never touches the progress of a real student on this device", () => {
    save("learn", { doneCount: 42 });
    save("profile", { name: "Real student" });
    const before = JSON.stringify({ ...localStorage });
    const go = vi.fn();
    startDemo(go);
    expect(go).toHaveBeenCalledWith("/home");
    expect(load("profile", { name: "" }).name).toBe("Asha");
    save("learn", { doneCount: 1 });
    expect(JSON.stringify({ ...localStorage })).toBe(before);
    endDemo("/signup", go);
    expect(isDemo()).toBe(false);
    expect(load("learn", { doneCount: 0 }).doneCount).toBe(42);
    expect(Object.keys({ ...sessionStorage }).filter((k) => k.startsWith("pf:demo:"))).toEqual([]);
  });

  it("is a complete student: set up, days done, known roles and an example interview that adds up", () => {
    const s = demoSnapshot(new Date("2026-12-24T10:00:00"));
    expect(isOnboarded(s.preferences)).toBe(true);
    expect(s.preferences.roles.every((r) => roleById(r.id))).toBe(true);
    expect(Object.keys(s.learn.tasks)).toHaveLength(s.learn.doneCount);
    expect(new Set(s.learn.activity).size).toBe(s.learn.activity.length);
    expect(s.learn.lastActive).toBe("2026-12-23");
    const ids = new Set(questionsFor("frontend").map((q) => q.id));
    expect(s.career.practiced.every((id) => ids.has(id))).toBe(true);
    const m = s.career.aiMocks![0]!;
    expect(m.overall).toBe(Math.round((m.items.reduce((n, x) => n + x.score, 0) / m.items.length) * 10));
    expect(DEMO_USER.email).toBeNull();
  });

  it("never calls Bunny's server", async () => {
    startDemo(() => {});
    const f = vi.fn();
    expect(await bunnyInterview("x", [{ question: "q", answer: "a" }], undefined, f)).toEqual({ ok: false, code: "signin" });
    expect(await bunnyQuestions("x".repeat(100), f)).toEqual({ ok: false, code: "signin" });
    expect(f).not.toHaveBeenCalled();
  });
});
