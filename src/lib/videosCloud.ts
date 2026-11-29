/**
 * videosCloud.ts — curated YouTube videos, shared by ALL students.
 *
 * Everything lives in ONE document: content/videos
 *   { overrides: { [topicId]: { [lang]: { main, backup } } }, updatedAt }
 * (same shape as videoStore's VideoOverrides). One read per app open gives
 * every student every video. Only admins can write (enforced by firestore.rules).
 */
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import type { Video } from "@/data/videos";
import { getFirebase } from "./firebase";
import type { VideoOverrides } from "./videoStore";

function videosRef() {
  return doc(getFirebase().db, "content", "videos");
}

/** Everyone: load all curated videos ({} if none yet). */
export async function loadCloudVideos(): Promise<VideoOverrides> {
  const snap = await getDoc(videosRef());
  if (!snap.exists()) return {};
  return ((snap.data() as { overrides?: VideoOverrides }).overrides ?? {}) as VideoOverrides;
}

/** Admin: save (or clear with null) one Main/Backup slot. */
export async function saveCloudVideoSlot(topicId: string, lang: string, slot: "main" | "backup", video: Video | null) {
  await setDoc(
    videosRef(),
    { overrides: { [topicId]: { [lang]: { [slot]: video ? { ...video } : null } } }, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** Admin: replace ALL videos (used by "Import JSON"). */
export async function replaceCloudVideos(all: VideoOverrides) {
  await setDoc(videosRef(), { overrides: JSON.parse(JSON.stringify(all)), updatedAt: serverTimestamp() });
}
