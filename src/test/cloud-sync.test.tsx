(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* ---- simulated Firebase ---- */
const fb = vi.hoisted(() => ({
  writes: [] as { path: string; data: Record<string, unknown> }[][],
  getDoc: vi.fn(),
  remote: null as null | ((snap: unknown) => void),
  auth: { ready: true, user: { uid: "u1", displayName: "Elijah A", email: "e@x.com" } as unknown, isAdmin: false },
}));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...p: string[]) => ({ path: p.join("/") }),
  getDoc: (...a: unknown[]) => fb.getDoc(...a),
  onSnapshot: (_ref: unknown, cb: (snap: unknown) => void) => { fb.remote = cb; return () => { fb.remote = null; }; },
  serverTimestamp: () => "SERVER_TS",
  writeBatch: () => {
    const ops: { path: string; data: Record<string, unknown> }[] = [];
    return { set: (r: { path: string }, d: Record<string, unknown>) => { ops.push({ path: r.path, data: d }); }, commit: () => { fb.writes.push(ops); return Promise.resolve(); } };
  },
}));
vi.mock("@/context/auth", () => ({ useAuth: () => fb.auth }));
vi.mock("@/lib/auth", () => ({ signOut: vi.fn(() => Promise.resolve()) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => () => {} }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

import { AppProvider, useApp } from "@/context/app-store";
import { CloudSync } from "@/components/pf/CloudSync";

/* ---- helpers ---- */
const P = "pf:v1:";
const setLocal = (k: string, v: unknown) => localStorage.setItem(P + k, JSON.stringify(v));
const getLocal = (k: string) => JSON.parse(localStorage.getItem(P + k) ?? "null");
let app: ReturnType<typeof useApp>;
function Probe() { app = useApp(); return null; }
let root: Root | null = null;
const mount = () => {
  const el = document.createElement("div");
  document.body.appendChild(el);
  root = createRoot(el);
  act(() => { root!.render(<AppProvider><CloudSync /><Probe /></AppProvider>); });
};
const cloudDoc = (state: unknown, savedAt: number, deviceId = "phone") => ({ exists: () => true, data: () => ({ data: state, savedAt, deviceId }) });
const noDoc = { exists: () => false, data: () => undefined };
const stateWrites = () => fb.writes.flat().filter((o) => o.path === "users/u1/private/state");
const flush = async (ms = 0) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const progressState = (doneCount: number, xp: number) => ({
  preferences: { roles: [{ id: "frontend", rank: 1 }], days: 60, videoLanguages: ["ta"] },
  learn: { doneCount, xp, streak: 3, activity: [] },
  profile: { name: "Elijah", phone: "", email: "e@x.com" },
});

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false });
  vi.setSystemTime(new Date("2026-11-29T10:00:00"));
  localStorage.clear();
  fb.writes.length = 0;
  fb.getDoc.mockReset();
  fb.remote = null;
  fb.auth = { ready: true, user: { uid: "u1", displayName: "Elijah A", email: "e@x.com" }, isAdmin: false };
});
afterEach(() => { act(() => root?.unmount()); root = null; vi.useRealTimers(); });

describe("CloudSync — student scenarios", () => {
  it("returning student on a NEW phone gets their saved progress", async () => {
    fb.getDoc.mockResolvedValue(cloudDoc(progressState(12, 2400), 5_000));
    mount();
    await flush();
    expect(app.synced).toBe(true);
    expect(app.learn.doneCount).toBe(12);
    expect(app.learn.xp).toBe(2400);
    expect(app.preferences.roles[0]?.id).toBe("frontend");
    await flush(5000);
    // Nothing older was written over the cloud copy.
    for (const w of stateWrites()) expect((w.data["data"] as { learn: { doneCount: number } }).learn.doneCount).toBe(12);
  });

  it("brand-new student starts at Day 1 with no fake demo progress", async () => {
    fb.getDoc.mockResolvedValue(noDoc);
    mount();
    await flush();
    expect(app.learn.doneCount).toBe(0);
    expect(app.learn.xp).toBe(0);
    expect(getLocal("owner")).toBe("u1");
  });

  it("OFFLINE on a new phone: never overwrites the cloud, then loads it when back online", async () => {
    fb.getDoc.mockRejectedValue(new Error("offline"));
    mount();
    await flush();
    expect(app.synced).toBe(true); // student can still use the app
    act(() => app.addXp(50)); // student does something while offline
    await flush(5000);
    expect(fb.writes).toHaveLength(0); // nothing written online before a successful read

    fb.getDoc.mockResolvedValue(cloudDoc(progressState(20, 4000), 9_000));
    await flush(15_000); // automatic retry
    expect(app.learn.doneCount).toBe(20); // real progress restored, not wiped
    expect(app.learn.xp).toBe(4000);
  });

  it("same phone, offline work is newer than the cloud → this phone's work is kept", async () => {
    setLocal("owner", "u1");
    setLocal("preferences", progressState(8, 0).preferences);
    setLocal("learn", { doneCount: 8, xp: 1600, streak: 2, activity: [] });
    setLocal("changedAt", new Date("2026-11-29T09:59:00").getTime());
    fb.getDoc.mockResolvedValue(cloudDoc(progressState(7, 1400), new Date("2026-11-29T09:00:00").getTime()));
    mount();
    await flush();
    expect(app.learn.doneCount).toBe(8);
    const up = stateWrites();
    expect(up.length).toBeGreaterThan(0);
    expect((up[0]!.data["data"] as { learn: { doneCount: number } }).learn.doneCount).toBe(8);
  });

  it("SHARED phone: the next student never sees or uploads the previous student's data", async () => {
    setLocal("owner", "previous-student");
    setLocal("profile", { name: "Previous Student", phone: "9999999999", email: "prev@x.com" });
    setLocal("preferences", progressState(30, 0).preferences);
    setLocal("learn", { doneCount: 30, xp: 9000, streak: 9, activity: [] });
    fb.getDoc.mockResolvedValue(noDoc);
    mount();
    await flush(5000);
    expect(app.learn.doneCount).toBe(0);
    expect(app.profile.name).not.toBe("Previous Student");
    for (const w of stateWrites()) {
      const d = w.data["data"] as { learn: { doneCount: number }; profile: { name: string } };
      expect(d.learn.doneCount).toBe(0);
      expect(d.profile.name).not.toBe("Previous Student");
    }
  });

  it("friends who used the app BEFORE accounts keep their progress (uploaded once)", async () => {
    setLocal("preferences", progressState(5, 0).preferences);
    setLocal("learn", { doneCount: 5, xp: 900, streak: 1, activity: [] });
    fb.getDoc.mockResolvedValue(noDoc);
    mount();
    await flush();
    expect(app.learn.doneCount).toBe(5);
    expect((stateWrites()[0]!.data["data"] as { learn: { doneCount: number } }).learn.doneCount).toBe(5);
  });

  it("progress made on the laptop appears live on the phone (no overwrite later)", async () => {
    fb.getDoc.mockResolvedValue(cloudDoc(progressState(3, 500), 1_000));
    mount();
    await flush();
    expect(app.learn.doneCount).toBe(3);
    // Laptop finishes 2 more days.
    await act(async () => { fb.remote?.({ metadata: { hasPendingWrites: false }, exists: () => true, data: () => ({ data: progressState(5, 900), savedAt: 2_000_000_000_000, deviceId: "laptop" }) }); });
    expect(app.learn.doneCount).toBe(5);
    await flush(5000);
    for (const w of stateWrites()) expect((w.data["data"] as { learn: { doneCount: number } }).learn.doneCount).toBe(5);
  });

  it("student edits are saved online in one batched write", async () => {
    fb.getDoc.mockResolvedValue(cloudDoc(progressState(3, 500), 1_000));
    mount();
    await flush(5000);
    fb.writes.length = 0;
    act(() => { app.addXp(10); app.addXp(10); app.addXp(10); });
    await flush(5000);
    const s = stateWrites();
    expect(s).toHaveLength(1);
    expect((s[0]!.data["data"] as { learn: { xp: number } }).learn.xp).toBe(530);
  });

  it("fills name and email from Google for new Google sign-ups", async () => {
    fb.getDoc.mockResolvedValue(noDoc);
    mount();
    await flush();
    expect(app.profile.name).toBe("Elijah A");
    expect(app.profile.email).toBe("e@x.com");
  });

  it("signed out: nothing is ever written online", async () => {
    fb.auth = { ready: true, user: null, isAdmin: false };
    mount();
    await flush();
    act(() => app.addXp(50));
    await flush(10_000);
    expect(fb.writes).toHaveLength(0);
    expect(app.synced).toBe(true);
  });
});
