import { useCallback, useSyncExternalStore } from "react";
import type { Video, VideoSlots } from "@/data/videos";
import { load, save } from "./storage";

/** Admin-curated videos: overrides[topicId][languageId] = { main, backup }. Saved via storage.ts. */
export type VideoOverrides = Record<string, Record<string, VideoSlots>>;
const KEY = "videos";
const EMPTY: VideoOverrides = {};
let cache: VideoOverrides | null = null;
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
export function setVideoSlot(topicId: string, lang: string, slot: "main" | "backup", video: Video | null) {
  const cur = getVideoOverrides();
  const t = { ...(cur[topicId] ?? {}) };
  const s: VideoSlots = { main: t[lang]?.main ?? null, backup: t[lang]?.backup ?? null, [slot]: video };
  t[lang] = s;
  commit({ ...cur, [topicId]: t });
}
export function replaceVideoOverrides(next: VideoOverrides) { commit(next); }

function subscribe(l: () => void) {
  listeners.add(l);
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
