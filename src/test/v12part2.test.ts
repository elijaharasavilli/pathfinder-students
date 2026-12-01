import { describe, expect, it, vi } from "vitest";
import { freshSet } from "@/lib/quizShuffle";
import { daysAway, quizNudge } from "@/lib/dayRules";
import { isSlowConnection } from "@/lib/device";
import { myExport } from "@/lib/exportData";
import { needsEmailVerification } from "@/lib/auth";
import { bunnyCheck, askBunny } from "@/lib/bunny";
import { emailVerified } from "../../bunny-worker/src/core";
import { TOPICS } from "@/data/topics";

vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: { currentUser: { getIdToken: async () => "TOKEN", emailVerified: false } } }) }));

describe("quiz fresh set", () => {
  const quiz = TOPICS[0]!.quiz;
  it("the first attempt keeps the normal order", () => {
    expect(freshSet(quiz, 0)).toBe(quiz);
  });
  it("a fresh set changes the order but the right answer stays right, for every quiz in the app", () => {
    for (const t of TOPICS) {
      const f = freshSet(t.quiz, 12345);
      expect(f).toHaveLength(t.quiz.length);
      for (const item of f) {
        const original = t.quiz.find((o) => o.q === item.q)!;
        expect(item.options[item.answer], t.id).toBe(original.options[original.answer]);
        expect([...item.options].sort()).toEqual([...original.options].sort());
      }
    }
    expect(freshSet(quiz, 1).map((q) => q.q).join()).not.toBe(freshSet(quiz, 2).map((q) => q.q).join());
  });
});

describe("next-day nudge", () => {
  const last = { topicId: "py-basics", score: 2, at: "2026-12-01" };
  it("shows the day after a tough quiz (2+ wrong), once", () => {
    expect(quizNudge(last, undefined, "2026-12-02")?.key).toBe("py-basics@2026-12-01");
    expect(quizNudge(last, "py-basics@2026-12-01", "2026-12-02")).toBeNull();
  });
  it("not the same day, not after a good score, not when it's too old", () => {
    expect(quizNudge(last, undefined, "2026-12-01")).toBeNull();
    expect(quizNudge({ ...last, score: 4 }, undefined, "2026-12-02")).toBeNull();
    expect(quizNudge(last, undefined, "2026-12-09")).toBeNull();
  });
});

describe("welcome back, faster load, exports", () => {
  it("counts days away", () => {
    expect(daysAway("2026-11-28", "2026-12-01")).toBe(3);
    expect(daysAway(null, "2026-12-01")).toBe(0);
  });
  it("skips heavy visuals on slow networks or Data Saver", () => {
    expect(isSlowConnection({ saveData: true })).toBe(true);
    expect(isSlowConnection({ effectiveType: "3g" })).toBe(true);
    expect(isSlowConnection({ effectiveType: "4g" })).toBe(false);
    expect(isSlowConnection(undefined)).toBe(false);
  });
  it("a student's export is labelled and complete", () => {
    const e = myExport({ learn: { xp: 10 } }, new Date("2026-12-01T00:00:00Z"));
    expect(e).toEqual({ app: "PathFinder", kind: "my-data", exportedAt: "2026-12-01T00:00:00.000Z", data: { learn: { xp: 10 } } });
  });
});

describe("email verification before Bunny", () => {
  it("Google accounts pass; unverified email accounts must verify", () => {
    expect(needsEmailVerification({ emailVerified: true })).toBe(false);
    expect(needsEmailVerification({ emailVerified: false })).toBe(true);
    expect(needsEmailVerification(null)).toBe(false);
  });
  it("Bunny's server only accepts tokens that say the email is verified", () => {
    expect(emailVerified({ email_verified: true })).toBe(true);
    expect(emailVerified({ email_verified: false })).toBe(false);
    expect(emailVerified({})).toBe(false);
  });
  it("the app shows the verify card when the server says so", async () => {
    const f = (async () => new Response(JSON.stringify({ code: "verify-email" }), { status: 403 })) as unknown as typeof fetch;
    expect(await askBunny([{ role: "user", content: "hi", at: 1 }], {}, f)).toEqual({ ok: false, code: "verify-email" });
    expect(await bunnyCheck("t", "w", "en", f)).toEqual({ ok: false, code: "verify-email" });
  });
});
