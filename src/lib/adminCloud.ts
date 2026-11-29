/**
 * adminCloud.ts — real admin data (replaces the temporary passcode + mock students).
 *
 * Who is admin? Anyone whose user id exists in the "admins" collection.
 * You add yourself ONCE in the Firebase console. Students can never make
 * themselves admin: firestore.rules blocks all writes to "admins".
 */
import { collection, doc, getDoc, getDocs, limit, orderBy, query, type Timestamp } from "firebase/firestore";
import { TYPE_IDS, type TypeId } from "@/data/thinkingTypes";
import { getFirebase } from "./firebase";
import { isoDate } from "./progress";
import type { MockStudent } from "./admin";
import type { StudentSummary } from "./cloudSync";

export async function checkIsAdmin(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(getFirebase().db, "admins", uid));
    return snap.exists();
  } catch {
    return false; // rules deny → not an admin
  }
}

const DAY = 86_400_000;
const YEARS: MockStudent["year"][] = ["1st", "2nd", "3rd", "4th", "Graduate"];
const asType = (t: unknown): TypeId | null => (TYPE_IDS as readonly string[]).includes(t as string) ? (t as TypeId) : null;
const asYear = (y: unknown): MockStudent["year"] => {
  const short = String(y ?? "").replace(/\s*year$/i, "").trim();
  return (YEARS as string[]).includes(short) ? (short as MockStudent["year"]) : "1st";
};
const num = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? n : 0);
const strs = (xs: unknown) => (Array.isArray(xs) ? xs.filter((x): x is string => typeof x === "string") : []);

/** Active days in each of the last 8 weeks (oldest first), from ISO activity dates. */
export function weeklyFromActivity(activity: string[], now: Date = new Date()): number[] {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const weeks = Array.from({ length: 8 }, () => 0);
  for (const d of new Set(activity)) {
    const [y, m, day] = d.split("-").map(Number);
    if (!y || !m || !day) continue;
    const ago = Math.round((today - Date.UTC(y, m - 1, day)) / DAY);
    if (ago < 0 || ago >= 56) continue;
    const w = 7 - Math.floor(ago / 7);
    weeks[w] = (weeks[w] ?? 0) + 1;
  }
  return weeks;
}

/** Turns one users/{uid} document into the row the admin screens already understand. */
export function rowFromSummary(uid: string, data: Partial<StudentSummary> & { lastActiveAt?: Timestamp | null }, now: Date = new Date()): MockStudent {
  const last = data.lastActiveAt ? data.lastActiveAt.toDate() : null;
  const daysInactive = last ? Math.max(0, Math.floor((now.getTime() - last.getTime()) / DAY)) : 999;
  const roles = strs(data.roles);
  return {
    id: uid,
    name: data.name || data.email || "Unnamed student",
    city: data.email ?? "",
    year: asYear(data.year),
    role1: roles[0] ?? "",
    role2: roles[1] ?? null,
    videoLangs: strs(data.videoLanguages),
    type: asType(data.thinkingType),
    secondType: asType(data.secondType),
    progress: num(data.progressPct),
    daysDone: num(data.daysDone),
    totalDays: num(data.totalDays),
    streak: num(data.streak),
    lastActive: last ? isoDate(last) : "—",
    daysInactive,
    readiness: num(data.readinessPct),
    weakTopics: strs(data.weakTopics),
    quizAvg: num(data.quizAvg),
    badges: strs(data.badges),
    xp: num(data.xp),
    weekly: weeklyFromActivity(strs(data.activity), now),
  };
}

/** Real students, most recently active first. Costs 1 read per student. */
export async function listStudents(max = 500): Promise<MockStudent[]> {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, "users"), orderBy("lastActiveAt", "desc"), limit(max)));
  const now = new Date();
  return snap.docs.map((d) => rowFromSummary(d.id, d.data() as Partial<StudentSummary> & { lastActiveAt?: Timestamp | null }, now));
}
