/**
 * adminCloud.ts — real admin access (replaces the temporary passcode).
 *
 * Who is admin? Anyone whose user id exists in the "admins" collection.
 * You add yourself ONCE in the Firebase console (see PHASE5_GUIDE.md).
 * Students can never make themselves admin: firestore.rules blocks writes to "admins".
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  type Timestamp,
} from "firebase/firestore";
import { getFirebase } from "./firebase";
import type { StudentSummary } from "./cloudSync";

export async function isAdmin(uid: string): Promise<boolean> {
  const { db } = getFirebase();
  try {
    const snap = await getDoc(doc(db, "admins", uid));
    return snap.exists();
  } catch {
    return false; // rules deny → not an admin
  }
}

export type StudentRow = StudentSummary & {
  uid: string;
  email?: string;
  phone?: string;
  createdAt?: Date | null;
  lastActiveAt?: Date | null;
  daysInactive: number;
  fallingBehind: boolean; // inactive 3+ days
};

const toDate = (t?: Timestamp | null) => (t ? t.toDate() : null);

/** Lists students, most recently active first. 1 read per student. */
export async function listStudents(max = 500): Promise<StudentRow[]> {
  const { db } = getFirebase();
  const snap = await getDocs(
    query(collection(db, "users"), orderBy("lastActiveAt", "desc"), limit(max)),
  );
  const now = Date.now();
  return snap.docs.map((d) => {
    const data = d.data();
    const last = toDate(data.lastActiveAt);
    const daysInactive = last ? Math.floor((now - last.getTime()) / 86_400_000) : 999;
    return {
      uid: d.id,
      ...(data as StudentSummary),
      email: data.email,
      phone: data.phone,
      createdAt: toDate(data.createdAt),
      lastActiveAt: last,
      daysInactive,
      fallingBehind: daysInactive >= 3,
    };
  });
}

/** Full saved state of one student (for the detail sheet). 1 read. */
export async function getStudentState<T>(uid: string): Promise<T | null> {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, "users", uid, "private", "state"));
  return snap.exists() ? ((snap.data().data as T) ?? null) : null;
}
