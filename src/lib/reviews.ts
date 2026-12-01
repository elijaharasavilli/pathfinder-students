/**
 * Level 3: the admin marks practice work as reviewed. Stored in reviews/{uid} as { days: { "3": timestampMs } }.
 * Kept apart from the student's own saved progress so the two never overwrite each other.
 * Rules: the student reads their own; only admins write.
 */
import { deleteField, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { getFirebase } from "./firebase";

export type Reviews = Record<string, number>;
const ref = (uid: string) => doc(getFirebase().db, "reviews", uid);

export function watchReviews(uid: string, cb: (r: Reviews) => void): () => void {
  try {
    return onSnapshot(ref(uid), (snap) => {
      const days = (snap.data()?.["days"] ?? {}) as Record<string, unknown>;
      cb(Object.fromEntries(Object.entries(days).filter(([, v]) => typeof v === "number")) as Reviews);
    }, () => cb({}));
  } catch { cb({}); return () => {}; }
}

/** Admin: mark or unmark one day's work as reviewed. */
export async function setReviewed(uid: string, day: number, on: boolean) {
  if (on) await setDoc(ref(uid), { days: { [String(day)]: Date.now() } }, { merge: true });
  else await updateDoc(ref(uid), { [`days.${day}`]: deleteField() });
}
