/**
 * Error reports for the admin page. Only signed-in students, at most 5 per visit, duplicates skipped,
 * harmless browser noise ignored. Never includes the student's work or personal details.
 */
import { addDoc, collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp } from "firebase/firestore";
import { getFirebase } from "./firebase";

export const MAX_PER_VISIT = 5;
const NOISE = [/ResizeObserver loop/i, /^Script error\.?$/i, /chrome-extension:\/\//i, /moz-extension:\/\//i, /AbortError/i, /Load failed/i, /The operation was aborted/i];

/** Pure: should this error be reported? */
export function shouldReport(msg: string, stack: string, seen: Set<string>, sentCount: number): boolean {
  if (!msg || sentCount >= MAX_PER_VISIT || seen.has(msg)) return false;
  return !NOISE.some((r) => r.test(msg) || r.test(stack));
}

/** Pure: a short, safe report (emails and phone numbers removed). */
export function makeReport(msg: string, stack: string, path: string, ua: string) {
  const scrub = (s: string) => s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/\+?\d[\d\s-]{8,}\d/g, "[phone]");
  return { msg: scrub(msg).slice(0, 300), stack: scrub(stack).slice(0, 1500), path: path.slice(0, 120), ua: ua.slice(0, 200) };
}

/** Starts listening for crashes. Returns a stop function. */
export function startErrorReports(uid: string): () => void {
  const seen = new Set<string>();
  let sent = 0;
  const send = (msg: string, stack: string) => {
    if (!shouldReport(msg, stack, seen, sent)) return;
    seen.add(msg); sent++;
    const r = makeReport(msg, stack, location.pathname, navigator.userAgent);
    void addDoc(collection(getFirebase().db, "errors"), { ...r, uid, at: serverTimestamp() }).catch(() => {});
  };
  const onError = (e: ErrorEvent) => send(String(e.message ?? ""), String(e.error?.stack ?? ""));
  const onRejection = (e: PromiseRejectionEvent) => { const r = e.reason as { message?: string; stack?: string } | undefined; send(String(r?.message ?? r ?? ""), String(r?.stack ?? "")); };
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => { window.removeEventListener("error", onError); window.removeEventListener("unhandledrejection", onRejection); };
}

/* ---------- admin ---------- */
export type ErrorRow = { id: string; msg: string; stack: string; path: string; ua: string; uid: string; at: Date | null };
export async function listErrors(max = 50): Promise<ErrorRow[]> {
  const snap = await getDocs(query(collection(getFirebase().db, "errors"), orderBy("at", "desc"), limit(max)));
  return snap.docs.map((d) => { const x = d.data(); return { id: d.id, msg: String(x["msg"] ?? ""), stack: String(x["stack"] ?? ""), path: String(x["path"] ?? ""), ua: String(x["ua"] ?? ""), uid: String(x["uid"] ?? ""), at: (x["at"] as { toDate?: () => Date } | undefined)?.toDate?.() ?? null }; });
}
export const deleteError = (id: string) => deleteDoc(doc(getFirebase().db, "errors", id));
