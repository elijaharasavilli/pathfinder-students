/**
 * videosCloud.ts — curated YouTube videos, shared by ALL students.
 *
 * All slots live in ONE document: content/videos
 *   { slots: { "<topicId>:<lang>": { main?: Video, backup?: Video } }, updatedAt }
 * One read per app open gives every student every video (cheap and fast).
 * Only admins can write (enforced by firestore.rules).
 */
import { deleteField, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebase } from "./firebase";

export type Video = { youtubeId: string; title: string; channel: string };
export type VideoSlot = { main?: Video | null; backup?: Video | null };
export type VideoSlots = Record<string, VideoSlot>;
export type Lang = "ta" | "en" | "hi" | "te";

export const slotKey = (topicId: string, lang: Lang) => `${topicId}:${lang}`;

function videosRef() {
  const { db } = getFirebase();
  return doc(db, "content", "videos");
}

/** Everyone: load all curated videos. */
export async function loadVideos(): Promise<VideoSlots> {
  const snap = await getDoc(videosRef());
  return (snap.exists() ? (snap.data().slots as VideoSlots) : {}) ?? {};
}

/** Admin: save (or clear) one slot. Pass null to clear Main or Backup. */
export async function saveVideoSlot(
  topicId: string,
  lang: Lang,
  which: "main" | "backup",
  video: Video | null,
): Promise<void> {
  const key = slotKey(topicId, lang);
  await setDoc(
    videosRef(),
    {
      slots: { [key]: { [which]: video ? { ...video } : deleteField() } },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/** Admin: replace ALL videos (used by "Import JSON"). */
export async function importAllVideos(slots: VideoSlots): Promise<void> {
  await setDoc(videosRef(), {
    slots: JSON.parse(JSON.stringify(slots)),
    updatedAt: serverTimestamp(),
  });
}

/** Accepts watch, youtu.be, shorts and embed links. Returns the 11-char id or null. */
export function extractYouTubeId(input: string): string | null {
  const text = input.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  const match = text.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/,
  );
  return match ? match[1] : null;
}
