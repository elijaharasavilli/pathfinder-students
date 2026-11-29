import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { Video, VideoSlots } from "@/data/videos";
import { load, save } from "./storage";
import { loadCloudVideos, replaceCloudVideos, saveCloudVideoSlot } from "./videosCloud";

/**
 * Admin-curated videos: overrides[topicId][languageId] = { main, backup }.
 * Source of truth: Firestore (content/videos). A copy is kept on the device
 * (storage.ts) so videos show instantly and offline.
 */
export type VideoOverrides = Record<string, Record<string, VideoSlots>>;
const KEY = "videos";
const EMPTY: VideoOverrides = {};
let cache: VideoOverrides | null = null;
let cloudRequested = false;
const listeners = new Set<() => void>();

export function getVideoOverrides(): VideoOverrides {
  if (cache === null) cache = typeof window === "undefined" ? EMPTY : load<VideoOverrides>(KEY, {});
  return cache;
}
function commit(next: VideoOverrides) {
  cache = next;
  save(KEY, next);
  listeners.forEach((l) => l());
}

/** Fetch the shared videos once per app open (cloud wins over the device copy). */
function pullCloudOnce() {
  if (cloudRequested || typeof window === "undefined") return;
  cloudRequested = true;
  loadCloudVideos()
    .then((cloud) => { if (Object.keys(cloud).length) commit(cloud); })
    .catch((err) => { cloudRequested = false; console.warn("[videos] could not load shared videos", err); });
}

export function setVideoSlot(topicId: string, lang: string, slot: "main" | "backup", video: Video | null) {
  const cur = getVideoOverrides();
  const t = { ...(cur[topicId] ?? {}) };
  const s: VideoSlots = { main: t[lang]?.main ?? null, backup: t[lang]?.backup ?? null, [slot]: video };
  t[lang] = s;
  commit({ ...cur, [topicId]: t });
  saveCloudVideoSlot(topicId, lang, slot, video).catch((err) => {
    console.warn("[videos] cloud save failed", err);
    toast.error("Saved on this device only", { description: "Couldn't save online. Check you're signed in as admin and online." });
  });
}

export function replaceVideoOverrides(next: VideoOverrides) {
  commit(next);
  replaceCloudVideos(next).catch((err) => {
    console.warn("[videos] cloud import failed", err);
    toast.error("Imported on this device only", { description: "Couldn't save online. Check you're signed in as admin and online." });
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  pullCloudOnce();
  const onStorage = (e: StorageEvent) => { if (e.key?.endsWith(KEY)) { cache = null; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

/** Live overrides (empty during SSR and hydration, then the saved ones). */
export function useVideoOverrides() {
  return useSyncExternalStore(subscribe, getVideoOverrides, () => EMPTY);
}

/** (topicId, lang) → curated slots, admin overrides first. */
export function useVideoSlots() {
  const o = useVideoOverrides();
  return useCallback((topicId: string, lang: string): VideoSlots => {
    const x = o[topicId]?.[lang];
    return { main: x?.main ?? null, backup: x?.backup ?? null };
  }, [o]);
}
