/** Free backups: students download their own data; the admin downloads everyone's. */
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { getFirebase } from "./firebase";

/** Saves a JSON file on the device. */
export function downloadJson(fileName: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const dateStamp = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Pure: the student's export (their whole saved state, clearly labelled). */
export function myExport(snapshot: unknown, now = new Date()) {
  return { app: "PathFinder", kind: "my-data", exportedAt: now.toISOString(), data: snapshot };
}

/** Admin: every student's profile summary and saved progress (one read each). */
export async function adminExport(): Promise<{ app: string; kind: string; exportedAt: string; students: unknown[] }> {
  const { db } = getFirebase();
  const users = await getDocs(collection(db, "users"));
  const students = await Promise.all(users.docs.map(async (u) => {
    const state = await getDoc(doc(db, "users", u.id, "private", "state")).catch(() => null);
    return { uid: u.id, profile: u.data(), progress: state?.exists() ? state.data()["data"] ?? null : null };
  }));
  return { app: "PathFinder", kind: "all-students", exportedAt: new Date().toISOString(), students };
}
