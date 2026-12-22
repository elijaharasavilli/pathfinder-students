/**
 * teachers.ts — teacher accounts (view only).
 *
 * A teacher can open /admin and SEE everything a mentor needs (overview, students, practice work,
 * feedback, announcements). A teacher can't change anything: no prompt lock/unlock, no reviews,
 * no announcements, no videos, no settings. firestore.rules enforces this on the server, so even a
 * modified app can't write. Only the admin (the "admins" collection) can add or remove teachers.
 */
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from "firebase/firestore";
import { getFirebase } from "./firebase";

export type Teacher = { uid: string; name: string; email: string; addedAt: Date | null };

export type AdminRole = "admin" | "teacher";

export type AdminTab =
  "overview" | "students" | "feedback" | "announcements" | "videos" | "errors" | "teachers";

/** The tabs each role sees. Teachers get only the view tabs. */
export function tabsFor(role: AdminRole): AdminTab[] {
  return role === "admin"
    ? ["overview", "students", "feedback", "announcements", "videos", "errors", "teachers"]
    : ["overview", "students", "feedback", "announcements"];
}

/** Only the admin can change things. */
export const canEdit = (role: AdminRole) => role === "admin";

/** A Firebase user ID: letters and digits only (Google sign-in IDs are 28 characters). */
export const teacherIdOk = (uid: string) => /^[A-Za-z0-9]{20,128}$/.test(uid.trim());

/** Cleans a name or email before it is saved (the rules also check the size). */
export const cleanName = (s: string, max = 60) => s.replace(/\s+/g, " ").trim().slice(0, max);

export async function checkIsTeacher(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(getFirebase().db, "teachers", uid));
    return snap.exists();
  } catch {
    return false; // rules deny → not a teacher
  }
}

export async function listTeachers(): Promise<Teacher[]> {
  const snap = await getDocs(collection(getFirebase().db, "teachers"));
  return snap.docs
    .map((d) => {
      const x = d.data() as { name?: unknown; email?: unknown; addedAt?: Timestamp | null };
      return {
        uid: d.id,
        name: typeof x.name === "string" ? x.name : "",
        email: typeof x.email === "string" ? x.email : "",
        addedAt: x.addedAt ? x.addedAt.toDate() : null,
      };
    })
    .sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));
}

export async function addTeacher(uid: string, name: string, email: string): Promise<void> {
  const id = uid.trim();
  if (!teacherIdOk(id)) throw new Error("That doesn't look like a user ID.");
  await setDoc(doc(getFirebase().db, "teachers", id), {
    name: cleanName(name) || "Teacher",
    email: cleanName(email, 120),
    addedAt: serverTimestamp(),
  });
}

export async function removeTeacher(uid: string): Promise<void> {
  await deleteDoc(doc(getFirebase().db, "teachers", uid));
}
