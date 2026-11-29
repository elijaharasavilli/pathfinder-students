/**
 * cloudSync.ts — saves each student's progress online.
 *
 * DESIGN (keeps us inside Firebase's free daily limits):
 *  - The full app state lives in ONE document: users/{uid}/private/state
 *  - A small "summary" (progress %, streak, roles...) lives on users/{uid}
 *    so the admin page can list all students with 1 read per student.
 *  - Saves are DEBOUNCED: many quick taps = one write a few seconds later.
 *  - The summary is only re-written when it actually changed.
 *  - Pending saves are flushed when the student leaves or hides the app.
 *
 * The device still saves instantly (local storage), so the app always feels fast.
 */
import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { getFirebase } from "./firebase";

export const SCHEMA_VERSION = 1;

/** Small, admin-friendly snapshot of a student. Keep it tiny. */
export type StudentSummary = {
  name?: string;
  year?: string;
  roles?: string[]; // [1st role id, 2nd role id]
  videoLanguages?: string[]; // ranked
  thinkingType?: string; // e.g. "BUILD+DESIGN"
  progressPct?: number;
  streak?: number;
  readinessPct?: number;
  onboarded?: boolean;
  lastRoute?: string; // last visited tab, for "continue where you left off"
};

function stateRef(uid: string) {
  const { db } = getFirebase();
  return doc(db, "users", uid, "private", "state");
}

function userRef(uid: string) {
  const { db } = getFirebase();
  return doc(db, "users", uid);
}

/** Removes undefined values and functions (Firestore rejects undefined). */
function toPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Load the student's saved state. Returns null if nothing is saved yet. */
export async function loadCloudState<T>(uid: string): Promise<T | null> {
  const snap = await getDoc(stateRef(uid));
  if (!snap.exists()) return null;
  const data = snap.data() as { data?: T; schemaVersion?: number };
  return data.data ?? null;
}

/**
 * First login on a device that already has progress (from before Firebase):
 * upload it so nothing is lost. Returns the state the app should use.
 */
export async function resolveInitialState<T>(
  uid: string,
  localState: T | null,
  summarize: (state: T) => StudentSummary,
): Promise<T | null> {
  const cloud = await loadCloudState<T>(uid);
  if (cloud) return cloud; // cloud wins: same progress on every device
  if (localState) {
    await writeNow(uid, localState, summarize(localState));
    return localState;
  }
  return null;
}

/**
 * Writes the state doc, and (only when needed) the small summary on users/{uid}.
 * summary === undefined → skip the user doc entirely (saves 1 write).
 */
async function writeNow<T>(
  uid: string,
  state: T,
  summary: StudentSummary | null | undefined,
) {
  const { db } = getFirebase();
  const plain = toPlain(state);

  const sizeKb = new Blob([JSON.stringify(plain)]).size / 1024;
  if (sizeKb > 900) {
    console.warn(`[cloudSync] State is ${sizeKb.toFixed(0)} KB, close to the 1 MB document limit.`);
  }

  const batch = writeBatch(db);
  batch.set(stateRef(uid), {
    data: plain,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: serverTimestamp(),
  });
  if (summary !== undefined) {
    batch.set(
      userRef(uid),
      { ...(summary ? toPlain(summary) : {}), lastActiveAt: serverTimestamp() },
      { merge: true },
    );
  }
  await batch.commit();
}

export type CloudSaver<T> = {
  save: (state: T) => void; // call on every state change (cheap)
  flush: () => Promise<void>; // force-save now (e.g. before logout)
  dispose: () => void; // stop listening (e.g. on logout)
};

/**
 * Creates a saver for one logged-in student.
 * Usage: const saver = createCloudSaver(uid, summarize); store.subscribe(s => saver.save(s));
 */
export function createCloudSaver<T>(
  uid: string,
  summarize: (state: T) => StudentSummary,
  delayMs = 4000,
): CloudSaver<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: T | null = null;
  let lastSummaryJson = "";
  let lastActiveWriteAt = 0; // ms timestamp of the last users/{uid} write
  const ACTIVE_REFRESH_MS = 30 * 60 * 1000; // refresh "last active" at most every 30 min
  let saving: Promise<void> = Promise.resolve();

  const flush = async () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (!pending) return saving;
    const state = pending;
    pending = null;

    const summary = summarize(state);
    const summaryJson = JSON.stringify(summary);
    const summaryChanged = summaryJson !== lastSummaryJson;
    const activeStale = Date.now() - lastActiveWriteAt > ACTIVE_REFRESH_MS;
    // Summary changed → write it. Otherwise only refresh lastActiveAt occasionally.
    const userWrite = summaryChanged ? summary : activeStale ? null : undefined;

    saving = saving
      .then(() => writeNow(uid, state, userWrite))
      .then(() => {
        if (summaryChanged) lastSummaryJson = summaryJson;
        if (userWrite !== undefined) lastActiveWriteAt = Date.now();
      })
      .catch((err) => {
        // Offline or temporary error: Firestore's offline cache retries on its own.
        console.warn("[cloudSync] save failed, will retry with next change", err);
      });
    return saving;
  };

  const onHide = () => {
    if (document.visibilityState === "hidden") void flush();
  };
  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", onHide);

  return {
    save(state: T) {
      pending = state;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void flush(), delayMs);
    },
    flush,
    dispose() {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
      if (timer) clearTimeout(timer);
    },
  };
}
