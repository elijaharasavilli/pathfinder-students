/**
 * In-app feedback: students send a bug, idea or praise; the admin reads them in Admin → Feedback.
 * Never includes the student's work, email or phone (scrubbed) — only what they type.
 */
import { addDoc, collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp } from "firebase/firestore";
import { getFirebase } from "./firebase";

export type FeedbackKind = "bug" | "idea" | "confusing" | "love";
export const FEEDBACK_KINDS: { id: FeedbackKind; label: string; hint: string }[] = [
  { id: "bug", label: "Something broke", hint: "What did you tap, and what happened?" },
  { id: "confusing", label: "Confusing", hint: "Which screen or step was hard to understand?" },
  { id: "idea", label: "Idea", hint: "What would make PathFinder more useful for you?" },
  { id: "love", label: "I like it", hint: "What do you like most? It helps us keep it." },
];
export const FEEDBACK_MIN = 10;
export const FEEDBACK_MAX = 1000;
export const FEEDBACK_PER_DAY = 5;

/** Pure: a safe feedback record, or an error message for the student. */
export function makeFeedback(kind: FeedbackKind, text: string, path: string, name: string): { ok: true; data: { kind: FeedbackKind; text: string; path: string; name: string } } | { ok: false; error: string } {
  const t = text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/\+?\d[\d\s-]{8,}\d/g, "[phone]").trim();
  if (t.length < FEEDBACK_MIN) return { ok: false, error: `Please write a little more (at least ${FEEDBACK_MIN} letters).` };
  return { ok: true, data: { kind, text: t.slice(0, FEEDBACK_MAX), path: path.slice(0, 120), name: name.trim().split(/\s+/)[0]?.slice(0, 40) ?? "" } };
}

/** Pure: has this phone already sent the daily maximum? (Stops accidental floods.) */
export function underDailyCap(sentDates: string[], today: string) {
  return sentDates.filter((d) => d === today).length < FEEDBACK_PER_DAY;
}

export async function sendFeedback(uid: string, f: { kind: FeedbackKind; text: string; path: string; name: string }) {
  await addDoc(collection(getFirebase().db, "feedback"), { ...f, uid, at: serverTimestamp() });
}

/* ---------- admin ---------- */
export type FeedbackRow = { id: string; kind: FeedbackKind; text: string; path: string; name: string; uid: string; at: Date | null };
export async function listFeedback(max = 100): Promise<FeedbackRow[]> {
  const snap = await getDocs(query(collection(getFirebase().db, "feedback"), orderBy("at", "desc"), limit(max)));
  return snap.docs.map((d) => {
    const x = d.data();
    const kind = (["bug", "idea", "confusing", "love"] as const).find((k) => k === x["kind"]) ?? "idea";
    return { id: d.id, kind, text: String(x["text"] ?? ""), path: String(x["path"] ?? ""), name: String(x["name"] ?? ""), uid: String(x["uid"] ?? ""), at: (x["at"] as { toDate?: () => Date } | undefined)?.toDate?.() ?? null };
  });
}
export const deleteFeedback = (id: string) => deleteDoc(doc(getFirebase().db, "feedback", id));
