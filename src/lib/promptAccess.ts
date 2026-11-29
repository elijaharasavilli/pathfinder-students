/**
 * Who can use PathFinder's expert prompts.
 *  - "auto"    (default): unlocks by itself after the student completes UNLOCK_DAYS learning days
 *  - "granted": the admin unlocked it early
 *  - "blocked": the admin paused it
 * Stored in Firestore at access/{uid}. Only admins can write it (see firestore.rules),
 * so a student can't unlock themselves from the app.
 */
import { doc, getDocs, collection, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebase } from "./firebase";

export type AccessMode = "auto" | "granted" | "blocked";
export const UNLOCK_DAYS = 4;
export const ACCESS_MODES: AccessMode[] = ["auto", "granted", "blocked"];

export type PromptAccess = { open: boolean; reason: "admin" | "granted" | "earned" | "locked" | "blocked"; daysDone: number; needed: number };

/** Pure rule, unit-tested. */
export function promptAccess(mode: AccessMode, daysDone: number, isAdmin = false): PromptAccess {
  const base = { daysDone, needed: UNLOCK_DAYS };
  if (isAdmin) return { ...base, open: true, reason: "admin" };
  if (mode === "blocked") return { ...base, open: false, reason: "blocked" };
  if (mode === "granted") return { ...base, open: true, reason: "granted" };
  return daysDone >= UNLOCK_DAYS ? { ...base, open: true, reason: "earned" } : { ...base, open: false, reason: "locked" };
}

const asMode = (v: unknown): AccessMode => (ACCESS_MODES as unknown[]).includes(v) ? (v as AccessMode) : "auto";

/** Live: the student's own access mode (updates instantly when the admin changes it). */
export function watchMyAccess(uid: string, cb: (m: AccessMode) => void): () => void {
  return onSnapshot(doc(getFirebase().db, "access", uid), (snap) => cb(asMode(snap.data()?.prompts)), () => cb("auto"));
}

/** Admin: set one student's access. */
export async function setAccess(uid: string, mode: AccessMode) {
  await setDoc(doc(getFirebase().db, "access", uid), { prompts: mode, updatedAt: serverTimestamp() });
}

/** Admin: everyone's access (1 read per student who has a non-default setting). */
export async function listAccess(): Promise<Record<string, AccessMode>> {
  const snap = await getDocs(collection(getFirebase().db, "access"));
  return Object.fromEntries(snap.docs.map((d) => [d.id, asMode(d.data().prompts)]));
}
