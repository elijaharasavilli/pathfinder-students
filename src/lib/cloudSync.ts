/**
 * cloudSync.ts — saves each student's progress online (Firestore), safely.
 *
 * SAFETY RULES (a student's progress must never be lost):
 *  1. Never write to the cloud until we have successfully READ the cloud first.
 *     (A slow or offline phone must not overwrite real progress with an empty app.)
 *  2. Every save is stamped with the device and time. When the student opens the
 *     app, the newest copy wins (this device's offline work, or the cloud's).
 *  3. Live updates: if the student uses the app on another device, this device
 *     picks up the change instead of overwriting it later.
 *
 * COST RULES (stay inside Firebase's free daily limits):
 *  - The full state is ONE document: users/{uid}/private/state
 *  - A small summary for the admin page lives on users/{uid}
 *  - Saves are debounced (many taps → one write) and skipped when nothing changed.
 */
import { doc, getDoc, onSnapshot, serverTimestamp, writeBatch } from "firebase/firestore";
import { getFirebase } from "./firebase";
import { load, save } from "./storage";

export const SCHEMA_VERSION = 2;

/** Small, admin-friendly snapshot of a student. Keep it tiny (rules allow < 40 fields). */
export type StudentSummary = {
  name: string;
  email: string;
  year: string | null;
  roles: string[];
  videoLanguages: string[];
  thinkingType: string | null;
  secondType: string | null;
  progressPct: number;
  daysDone: number;
  totalDays: number;
  streak: number;
  xp: number;
  readinessPct: number;
  quizAvg: number;
  weakTopics: string[];
  badges: string[];
  activity: string[];
  onboarded: boolean;
};

/** What we keep in users/{uid}/private/state. */
export type CloudState<T> = { state: T; savedAt: number; deviceId: string };

/* ---------- pure helpers (unit-tested) ---------- */

/** JSON with sorted keys, so the same data always gives the same text (Firestore reorders map keys). */
export function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_k, v: unknown) => {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return Object.fromEntries(Object.keys(v as Record<string, unknown>).sort().map((k) => [k, (v as Record<string, unknown>)[k]]));
    }
    return v;
  });
}

export type InitialDecision = "use-cloud" | "upload-local" | "start-fresh";

/**
 * First successful read after sign-in: which copy of the progress wins?
 * - Another student used this device before → never upload this device's data.
 * - Cloud has progress and this device made newer changes (offline) as the same student → upload local.
 * - Cloud has progress otherwise → cloud wins.
 * - Cloud empty and this device has real progress (from before accounts existed) → upload it.
 */
export function decideInitial(i: {
  uid: string;
  owner: string | null;
  cloud: { savedAt: number } | null;
  localHasProgress: boolean;
  localChangedAt: number;
}): InitialDecision {
  const foreign = i.owner !== null && i.owner !== i.uid;
  if (i.cloud) {
    if (!foreign && i.owner === i.uid && i.localHasProgress && i.localChangedAt > i.cloud.savedAt) return "upload-local";
    return "use-cloud";
  }
  if (!foreign && i.localHasProgress) return "upload-local";
  return "start-fresh";
}

/** A remote update should replace what's on screen only if it came from another device and is newer. */
export function shouldApplyRemote(remote: { deviceId: string; savedAt: number }, myDeviceId: string, lastKnownSavedAt: number) {
  return remote.deviceId !== myDeviceId && remote.savedAt > lastKnownSavedAt;
}

/* ---------- device identity ---------- */

export function getDeviceId(): string {
  let id = load<string | null>("device", null);
  if (!id) {
    id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    save("device", id);
  }
  return id;
}

/* ---------- Firestore I/O ---------- */

const stateRef = (uid: string) => doc(getFirebase().db, "users", uid, "private", "state");
const userRef = (uid: string) => doc(getFirebase().db, "users", uid);
const plain = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function parseCloud<T>(raw: unknown): CloudState<T> | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { data?: T; savedAt?: unknown; deviceId?: unknown };
  if (!r.data) return null;
  return { state: r.data, savedAt: typeof r.savedAt === "number" ? r.savedAt : 0, deviceId: typeof r.deviceId === "string" ? r.deviceId : "" };
}

/** Read the student's saved progress. Throws if the cloud can't be reached. */
export async function loadCloudState<T>(uid: string): Promise<CloudState<T> | null> {
  const snap = await getDoc(stateRef(uid));
  return snap.exists() ? parseCloud<T>(snap.data()) : null;
}

/**
 * Queue a write. Firestore keeps queued writes on the device and sends them when
 * online, so we don't wait for the server here.
 */
export function writeCloud<T>(uid: string, opts: { state?: CloudState<T>; summary?: StudentSummary | null }): Promise<void> {
  const { db } = getFirebase();
  const batch = writeBatch(db);
  if (opts.state) {
    const data = plain(opts.state.state);
    const kb = new Blob([JSON.stringify(data)]).size / 1024;
    if (kb > 900) console.warn(`[cloudSync] progress is ${kb.toFixed(0)} KB, close to the 1 MB limit`);
    batch.set(stateRef(uid), { data, savedAt: opts.state.savedAt, deviceId: opts.state.deviceId, schemaVersion: SCHEMA_VERSION, updatedAt: serverTimestamp() });
  }
  if (opts.summary !== undefined) {
    batch.set(userRef(uid), { ...(opts.summary ? plain(opts.summary) : {}), lastActiveAt: serverTimestamp() }, { merge: true });
  }
  return batch.commit();
}

/** Live updates from other devices (our own pending writes are ignored). */
export function watchCloudState<T>(uid: string, onRemote: (c: CloudState<T>) => void): () => void {
  return onSnapshot(stateRef(uid), (snap) => {
    if (snap.metadata.hasPendingWrites || !snap.exists()) return;
    const c = parseCloud<T>(snap.data());
    if (c) onRemote(c);
  }, (err) => console.warn("[cloudSync] live updates stopped", err));
}

/* ---------- the saver ---------- */

export type CloudSaver<T> = {
  /** Call on every change. The actual write happens a few seconds later. */
  save: (state: T, summary: StudentSummary) => void;
  /** Tell the saver "this state is already in the cloud" (after loading or a remote update). */
  prime: (state: T, savedAt: number) => void;
  /** Drop a pending save (a newer copy arrived from another device). */
  cancelPending: () => void;
  /** Write now (e.g. before signing out). */
  flush: () => Promise<void>;
  /** savedAt of the newest copy this device knows about. */
  lastSavedAt: () => number;
  dispose: () => void;
};

export function createCloudSaver<T>(uid: string, deviceId: string, opts: { delayMs?: number; onError?: (e: unknown) => void; now?: () => number } = {}): CloudSaver<T> {
  const delayMs = opts.delayMs ?? 4000;
  const now = opts.now ?? Date.now;
  const ACTIVE_REFRESH_MS = 30 * 60 * 1000;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: { state: T; summary: StudentSummary } | null = null;
  let lastStateJson = "";
  let lastSummaryJson = "";
  let lastUserWriteAt = 0;
  let known = 0;
  let inflight: Promise<void> = Promise.resolve();

  const flush = async () => {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!pending) return inflight;
    const { state, summary } = pending;
    pending = null;

    const stateJson = stableStringify(state);
    const summaryJson = stableStringify(summary);
    const stateChanged = stateJson !== lastStateJson;
    const summaryChanged = summaryJson !== lastSummaryJson;
    const activeStale = now() - lastUserWriteAt > ACTIVE_REFRESH_MS;
    if (!stateChanged && !summaryChanged && !activeStale) return inflight;

    const savedAt = Math.max(now(), known + 1);
    const write = writeCloud<T>(uid, {
      state: stateChanged ? { state, savedAt, deviceId } : undefined,
      summary: summaryChanged ? summary : activeStale ? null : undefined,
    });
    // Count it as saved right away: Firestore queues it on the device even when offline.
    if (stateChanged) { lastStateJson = stateJson; known = savedAt; }
    if (summaryChanged) lastSummaryJson = summaryJson;
    lastUserWriteAt = now();
    inflight = write.catch((err) => {
      if (stateChanged) lastStateJson = ""; // try again with the next change
      opts.onError?.(err);
    });
    return inflight;
  };

  const onHide = () => { if (document.visibilityState === "hidden") void flush(); };
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
  }

  return {
    save(state, summary) {
      pending = { state, summary };
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void flush(), delayMs);
    },
    prime(state, savedAt) {
      lastStateJson = stableStringify(state);
      known = Math.max(known, savedAt);
    },
    cancelPending() {
      if (timer) { clearTimeout(timer); timer = null; }
      pending = null;
    },
    flush,
    lastSavedAt: () => known,
    dispose() {
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onHide);
        window.removeEventListener("pagehide", onHide);
      }
      if (timer) clearTimeout(timer);
      timer = null;
      pending = null;
    },
  };
}
