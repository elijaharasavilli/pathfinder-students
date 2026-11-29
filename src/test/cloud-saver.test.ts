import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fs = vi.hoisted(() => {
  const writes: { ops: { path: string; data: Record<string, unknown> }[] }[] = [];
  return {
    writes,
    commit: vi.fn(() => Promise.resolve()),
  };
});
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...p: string[]) => ({ path: p.join("/") }),
  getDoc: vi.fn(),
  onSnapshot: vi.fn(() => () => {}),
  serverTimestamp: () => "SERVER_TS",
  writeBatch: () => {
    const ops: { path: string; data: Record<string, unknown> }[] = [];
    return {
      set: (ref: { path: string }, data: Record<string, unknown>) => { ops.push({ path: ref.path, data }); },
      commit: () => { fs.writes.push({ ops }); return fs.commit(); },
    };
  },
}));

import { createCloudSaver, decideInitial, shouldApplyRemote, stableStringify, type StudentSummary } from "@/lib/cloudSync";

const summary = (over: Partial<StudentSummary> = {}): StudentSummary => ({
  name: "Elijah", email: "e@x.com", year: "3rd year", roles: ["frontend"], videoLanguages: ["ta"], thinkingType: null, secondType: null,
  progressPct: 0, daysDone: 0, totalDays: 60, streak: 0, xp: 0, readinessPct: 0, quizAvg: 0, weakTopics: [], badges: [], activity: [], onboarded: true, ...over,
});
const statePath = "users/u1/private/state";
const userPath = "users/u1";
const paths = (i: number) => fs.writes[i]!.ops.map((o) => o.path);

describe("stableStringify", () => {
  it("gives the same text whatever the key order (Firestore reorders keys)", () => {
    expect(stableStringify({ b: 1, a: { d: 2, c: [3, { f: 1, e: 2 }] } })).toBe(stableStringify({ a: { c: [3, { e: 2, f: 1 }], d: 2 }, b: 1 }));
  });
});

describe("decideInitial — which copy of progress wins", () => {
  const base = { uid: "u1", localHasProgress: true, localChangedAt: 100 };
  it("cloud wins on a new device", () => {
    expect(decideInitial({ ...base, owner: null, cloud: { savedAt: 50 } })).toBe("use-cloud");
  });
  it("cloud wins when it is newer than this device's last change", () => {
    expect(decideInitial({ ...base, owner: "u1", cloud: { savedAt: 200 } })).toBe("use-cloud");
  });
  it("this device wins when the same student made newer changes offline", () => {
    expect(decideInitial({ ...base, owner: "u1", cloud: { savedAt: 50 } })).toBe("upload-local");
  });
  it("never uploads another student's data from a shared device", () => {
    expect(decideInitial({ ...base, owner: "someone-else", cloud: null })).toBe("start-fresh");
    expect(decideInitial({ ...base, owner: "someone-else", cloud: { savedAt: 1 } })).toBe("use-cloud");
  });
  it("uploads progress made before accounts existed", () => {
    expect(decideInitial({ ...base, owner: null, cloud: null })).toBe("upload-local");
  });
  it("starts fresh for a brand-new student", () => {
    expect(decideInitial({ ...base, owner: null, cloud: null, localHasProgress: false })).toBe("start-fresh");
  });
});

describe("shouldApplyRemote", () => {
  it("ignores our own writes and older copies", () => {
    expect(shouldApplyRemote({ deviceId: "me", savedAt: 999 }, "me", 1)).toBe(false);
    expect(shouldApplyRemote({ deviceId: "phone", savedAt: 5 }, "me", 10)).toBe(false);
    expect(shouldApplyRemote({ deviceId: "phone", savedAt: 11 }, "me", 10)).toBe(true);
  });
});

describe("cloud saver", () => {
  let t = 1_000;
  beforeEach(() => { vi.useFakeTimers(); fs.writes.length = 0; fs.commit.mockReset(); fs.commit.mockImplementation(() => Promise.resolve()); t = 1_000; });
  afterEach(() => { vi.useRealTimers(); });
  const make = (onError?: (e: unknown) => void) => createCloudSaver<{ n: number }>("u1", "dev-A", { delayMs: 4000, now: () => t, onError });

  it("batches many quick changes into ONE write", async () => {
    const s = make();
    for (let n = 1; n <= 10; n++) { s.save({ n }, summary()); await vi.advanceTimersByTimeAsync(500); }
    expect(fs.writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(4000);
    expect(fs.writes).toHaveLength(1);
    const st = fs.writes[0]!.ops.find((o) => o.path === statePath)!;
    expect(st.data["data"]).toEqual({ n: 10 });
    expect(st.data["deviceId"]).toBe("dev-A");
    s.dispose();
  });

  it("skips writing when nothing changed", async () => {
    const s = make();
    s.save({ n: 1 }, summary());
    await vi.advanceTimersByTimeAsync(4000);
    s.save({ n: 1 }, summary());
    await vi.advanceTimersByTimeAsync(4000);
    expect(fs.writes).toHaveLength(1);
    s.dispose();
  });

  it("writes only the small summary when only the summary changed", async () => {
    const s = make();
    s.save({ n: 1 }, summary());
    await vi.advanceTimersByTimeAsync(4000);
    s.save({ n: 1 }, summary({ streak: 3 }));
    await vi.advanceTimersByTimeAsync(4000);
    expect(paths(1)).toEqual([userPath]);
    s.dispose();
  });

  it("does not echo back data it just loaded (prime)", async () => {
    const s = make();
    s.prime({ n: 7 }, 500);
    s.save({ n: 7 }, summary());
    await vi.advanceTimersByTimeAsync(4000);
    expect(paths(0)).toEqual([userPath]); // first summary only, no state echo
    s.dispose();
  });

  it("always stamps newer times than any copy it has seen", async () => {
    const s = make();
    s.prime({ n: 0 }, 50_000); // cloud copy from a device whose clock is ahead
    s.save({ n: 1 }, summary());
    await vi.advanceTimersByTimeAsync(4000);
    const st = fs.writes[0]!.ops.find((o) => o.path === statePath)!;
    expect(st.data["savedAt"]).toBe(50_001);
    expect(s.lastSavedAt()).toBe(50_001);
    s.dispose();
  });

  it("drops a pending save when a newer copy arrives from another device", async () => {
    const s = make();
    s.save({ n: 1 }, summary());
    s.cancelPending();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fs.writes).toHaveLength(0);
    s.dispose();
  });

  it("saves immediately when the app is hidden (student switches apps)", async () => {
    const s = make();
    s.save({ n: 3 }, summary());
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(0);
    expect(fs.writes).toHaveLength(1);
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    s.dispose();
  });

  it("retries after a failed save instead of thinking it was saved", async () => {
    const errors: unknown[] = [];
    const s = make((e) => errors.push(e));
    fs.commit.mockImplementationOnce(() => Promise.reject(new Error("permission")));
    s.save({ n: 1 }, summary());
    await vi.advanceTimersByTimeAsync(4000);
    expect(errors).toHaveLength(1);
    s.save({ n: 1 }, summary()); // same data again → must be written this time
    await vi.advanceTimersByTimeAsync(4000);
    expect(fs.writes.at(-1)!.ops.map((o) => o.path)).toContain(statePath);
    s.dispose();
  });

  it("stops saving after dispose (sign out)", async () => {
    const s = make();
    s.save({ n: 1 }, summary());
    s.dispose();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fs.writes).toHaveLength(0);
  });
});
