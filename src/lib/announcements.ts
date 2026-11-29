/**
 * Info box: announcements from the PathFinder admin (workshops, updates, tips).
 * Stored in Firestore "announcements" — everyone signed in can read, only admins can write.
 * The visibility rules below are pure and unit-tested.
 */
import { collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, setDoc } from "firebase/firestore";
import { getFirebase } from "./firebase";

export type Audience = "all" | "btech" | "open" | `role:${string}`;
export type Announcement = {
  id: string;
  title: string;
  body: string;
  link: string | null; // e.g. Google Meet or a registration form
  linkLabel: string | null; // e.g. "Join workshop"
  eventAt: string | null; // ISO date-time of a workshop
  audience: Audience;
  important: boolean; // shows once as a pop-up
  pinned: boolean;
  expiresAt: string | null; // ISO; hidden after this
  createdAt: number; // ms
};

/** Only announcements meant for this student, not expired; pinned first, then newest. */
export function visibleFor(list: Announcement[], me: { track: "btech" | "open" | null; roleIds: string[] }, now: Date = new Date()): Announcement[] {
  const t = now.getTime();
  return list
    .filter((a) => !a.expiresAt || new Date(a.expiresAt).getTime() > t)
    .filter((a) => a.audience === "all"
      || (a.audience === "btech" && me.track === "btech")
      || (a.audience === "open" && me.track === "open")
      || (a.audience.startsWith("role:") && me.roleIds.includes(a.audience.slice(5))))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt);
}

/** The newest important announcement the student hasn't opened yet (for the pop-up). */
export const popupFor = (visible: Announcement[], read: string[]) =>
  [...visible].sort((a, b) => b.createdAt - a.createdAt).find((a) => a.important && !read.includes(a.id)) ?? null;

export const unreadCount = (visible: Announcement[], read: string[]) => visible.filter((a) => !read.includes(a.id)).length;

/** Only allow normal web links (no javascript: or other tricks). */
export function safeLink(url: string | null): string | null {
  if (!url) return null;
  const u = url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`;
  try { const p = new URL(u); return p.protocol === "https:" || p.protocol === "http:" ? p.href : null; } catch { return null; }
}

const ics = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");

/** An "Add to calendar" file (works with Google Calendar, Apple Calendar and Outlook). 1-hour event. */
export function calendarFile(a: Announcement): string | null {
  if (!a.eventAt) return null;
  const start = new Date(a.eventAt);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const link = safeLink(a.link);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PathFinder//Info box//EN", "BEGIN:VEVENT",
    `UID:${a.id}@pathfinder`, `DTSTAMP:${ics(new Date(a.createdAt || Date.now()))}`, `DTSTART:${ics(start)}`, `DTEND:${ics(end)}`,
    `SUMMARY:${esc(a.title)}`, `DESCRIPTION:${esc(`${a.body}${link ? `\n${link}` : ""}`)}`, ...(link ? [`URL:${link}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

/* ---------- Firestore ---------- */

const col = () => collection(getFirebase().db, "announcements");

/** Live list of the 30 newest announcements (1 read each on first load, then only changes). */
export function watchAnnouncements(cb: (list: Announcement[]) => void): () => void {
  return onSnapshot(query(col(), orderBy("createdAt", "desc"), limit(30)),
    (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Omit<Announcement, "id">), id: d.id }))),
    (err) => { console.warn("[inbox] could not load announcements", err); cb([]); });
}

/** Admin: create or update. */
export async function saveAnnouncement(a: Announcement) {
  const { id, ...data } = a;
  await setDoc(doc(col(), id), { ...data, link: safeLink(data.link), title: data.title.trim().slice(0, 120), body: data.body.trim().slice(0, 2000) });
}
export const deleteAnnouncement = (id: string) => deleteDoc(doc(col(), id));
export const newAnnouncementId = () => `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
