import { VIDEO_LANGUAGES } from "./languages";
import { TOPICS } from "./topics";

/** A curated YouTube video. Filled by the admin page later — never invented. */
/** start/end: the part of the video to watch, in seconds (optional; whole video when missing). */
export type Video = { youtubeId: string; title: string; channel: string; start?: number; end?: number };
export type VideoSlots = { main: Video | null; backup: Video | null };

/** Curated picks: CURATED[topicId][languageId]. Empty until an admin fills it. */
const CURATED: Record<string, Record<string, Partial<VideoSlots>>> = {};

export const VIDEOS: Record<string, Record<string, VideoSlots>> = Object.fromEntries(
  TOPICS.map((t) => [
    t.id,
    Object.fromEntries(VIDEO_LANGUAGES.map((l) => [l.id, { main: CURATED[t.id]?.[l.id]?.main ?? null, backup: CURATED[t.id]?.[l.id]?.backup ?? null }])),
  ]),
);

export const videoSlots = (topicId: string, lang: string): VideoSlots => VIDEOS[topicId]?.[lang] ?? { main: null, backup: null };
export const hasAnyVideo = (topicId: string) => Object.values(VIDEOS[topicId] ?? {}).some((s) => s.main || s.backup);
