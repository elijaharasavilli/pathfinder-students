/**
 * Import curated videos in bulk (Admin → Videos → Import).
 * Accepts every format the research prompts produce:
 *  - JSON per topic:   { "topic": "css-flexbox", "en": { "MAIN": {...}, "BACKUP": {...} }, ..., "part2": {...} }
 *  - Master JSON file: { "css-flexbox": { "en": {...}, "part2": {...} }, "html-forms": {...} }
 *  - "languages" JSON: { "topic_id": "...", "languages": { "en": { "main": { ..., "parts": [...] } } } }
 *  - Lines:            topic_id | part | lang | slot | url | title | channel | start | end
 *                      topic_id | lang | slot | url | title | channel | start | end   (older, no part)
 * Pure and unit-tested. Nothing is saved until the admin presses Apply.
 */
import type { Video } from "@/data/videos";
import { TOPICS } from "@/data/topics";
import type { VideoOverrides } from "./videoStore";
import { parseTime, partKey, youtubeIdFrom } from "./youtube";

export const LANGS = ["en", "ta", "te", "hi"] as const;
export type ImportRow = { topicId: string; part: number; lang: string; slot: "main" | "backup"; video: Video };
export type ImportResult = { rows: ImportRow[]; problems: string[]; notFound: number };

const TOPIC_IDS = new Set(TOPICS.map((t) => t.id));
const MAX_SEC = 36_000;

/** Turns one video object (any of the shapes above) into a Video, or an error message. */
function toVideo(raw: Record<string, unknown>): Video | string {
  const status = String(raw["status"] ?? "").toUpperCase();
  if (status === "NOT FOUND" || status === "NOT_FOUND") return "NOT FOUND";
  const id = youtubeIdFrom(String(raw["url"] ?? raw["video_id"] ?? raw["youtube_id"] ?? raw["youtubeId"] ?? ""));
  if (!id) return "missing or invalid YouTube link";
  let start = parseTime(raw["start"] ?? raw["start_seconds"]);
  let end = parseTime(raw["end"] ?? raw["end_seconds"]);
  // "parts": [{start,end},...] → one range from the first start to the last end
  if (Array.isArray(raw["parts"]) && raw["parts"].length) {
    const ps = (raw["parts"] as Record<string, unknown>[]).map((p) => [parseTime(p["start"] ?? p["start_seconds"]), parseTime(p["end"] ?? p["end_seconds"])] as const);
    const starts = ps.map((p) => p[0]).filter((x): x is number => x !== null);
    const ends = ps.map((p) => p[1]).filter((x): x is number => x !== null);
    if (starts.length) start = Math.min(...starts);
    if (ends.length) end = Math.max(...ends);
  }
  if (end !== null && start !== null && end <= start) return `end time must be after start time`;
  if ((start ?? 0) > MAX_SEC || (end ?? 0) > MAX_SEC) return "time is too large";
  const title = String(raw["title"] ?? "").trim().slice(0, 200) || "YouTube video";
  const channel = String(raw["channel"] ?? "").trim().slice(0, 120);
  return { youtubeId: id, title, channel, ...(start ? { start } : {}), ...(end ? { end } : {}) };
}

const slotOf = (k: string): "main" | "backup" | null => (/^main$/i.test(k) ? "main" : /^backup$/i.test(k) ? "backup" : null);

/** Reads { en: {MAIN, BACKUP}, ta: {...} } for one topic part. */
function readLangs(topicId: string, part: number, langs: unknown, out: ImportResult) {
  if (!langs || typeof langs !== "object") return;
  for (const [lang, slots] of Object.entries(langs as Record<string, unknown>)) {
    if (!(LANGS as readonly string[]).includes(lang) || !slots || typeof slots !== "object") continue;
    for (const [k, v] of Object.entries(slots as Record<string, unknown>)) {
      const slot = slotOf(k);
      if (!slot || !v || typeof v !== "object") continue;
      const video = toVideo(v as Record<string, unknown>);
      if (video === "NOT FOUND") { out.notFound++; continue; }
      if (typeof video === "string") { out.problems.push(`${topicId} part ${part} ${lang} ${slot}: ${video}`); continue; }
      out.rows.push({ topicId, part, lang, slot, video });
    }
  }
}

function readTopicObject(topicId: string, obj: Record<string, unknown>, out: ImportResult) {
  if (!TOPIC_IDS.has(topicId)) { out.problems.push(`Unknown topic id "${topicId}" (check spelling)`); return; }
  readLangs(topicId, 1, (obj["languages"] as unknown) ?? obj, out);
  if (obj["part2"] && typeof obj["part2"] === "object") readLangs(topicId, 2, obj["part2"], out);
}

function parseJson(data: unknown, out: ImportResult) {
  const list = Array.isArray(data) ? data : [data];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const single = (o["topic"] ?? o["topic_id"]) as unknown;
    if (typeof single === "string") { readTopicObject(single.trim(), o, out); continue; }
    for (const [k, v] of Object.entries(o)) if (v && typeof v === "object") readTopicObject(k, v as Record<string, unknown>, out);
  }
}

/** "1", "part1", "part 2", "js-dom part2 (fetch API)" → 1 or 2 */
const partFrom = (s: string) => (/(^|part\s*)2(\b|$)/i.test(s.trim()) ? 2 : 1);

function parseLines(text: string, out: ImportResult) {
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || !line.includes("|")) continue;
    const f = line.split("|").map((x) => x.trim().replace(/^\[|\]$/g, "").replace(/^\[(.*)\]\(.*\)$/, "$1"));
    if (/^topic_id$/i.test(f[0] ?? "")) continue; // header row
    const topicField = f[0] ?? "";
    const topicId = topicField.split(/\s+/)[0]!;
    // With part: topic | part | lang | slot | url | title | channel | start | end
    const hasPart = !(LANGS as readonly string[]).includes(f[1] ?? "");
    const off = hasPart ? 1 : 0;
    const part = hasPart ? partFrom(f[1] ?? "1") : partFrom(topicField);
    const lang = (f[1 + off] ?? "").toLowerCase();
    const slot = slotOf(f[2 + off] ?? "");
    if (!TOPIC_IDS.has(topicId)) { out.problems.push(`Unknown topic id "${topicId}"`); continue; }
    if (!(LANGS as readonly string[]).includes(lang) || !slot) { out.problems.push(`Could not read language/slot in: ${line.slice(0, 80)}`); continue; }
    if (/not.?found/i.test(f[3 + off] ?? "")) { out.notFound++; continue; }
    const video = toVideo({ url: f[3 + off], title: f[4 + off], channel: f[5 + off], start: f[6 + off], end: f[7 + off] });
    if (video === "NOT FOUND") { out.notFound++; continue; }
    if (typeof video === "string") { out.problems.push(`${topicId} ${lang} ${slot}: ${video}`); continue; }
    out.rows.push({ topicId, part, lang, slot, video });
  }
}

/** Merges rows for the same slot and same video (e.g. one video split into two time pieces). */
function mergeSplits(rows: ImportRow[]): ImportRow[] {
  const byKey = new Map<string, ImportRow>();
  for (const r of rows) {
    const k = `${r.topicId}|${r.part}|${r.lang}|${r.slot}`;
    const prev = byKey.get(k);
    if (prev && prev.video.youtubeId === r.video.youtubeId) {
      const starts = [prev.video.start ?? 0, r.video.start ?? 0];
      const ends = [prev.video.end, r.video.end].filter((x): x is number => typeof x === "number");
      byKey.set(k, { ...prev, video: { ...prev.video, start: Math.min(...starts) || undefined, end: ends.length ? Math.max(...ends) : undefined } });
    } else byKey.set(k, r); // a different video for the same slot: the later line wins
  }
  return [...byKey.values()];
}

/** Read pasted text in any supported format. */
export function parseVideoImport(text: string): ImportResult {
  const out: ImportResult = { rows: [], problems: [], notFound: 0 };
  const trimmed = text.trim();
  if (!trimmed) return out;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try { parseJson(JSON.parse(trimmed), out); }
    catch { out.problems.push("This looks like JSON but has a mistake (a missing comma or bracket). Paste it again or use the line format."); }
  } else parseLines(trimmed, out);
  out.rows = mergeSplits(out.rows);
  // Main and backup must be different videos.
  for (const r of out.rows) {
    if (r.slot !== "backup") continue;
    const main = out.rows.find((m) => m.slot === "main" && m.topicId === r.topicId && m.part === r.part && m.lang === r.lang);
    if (main && main.video.youtubeId === r.video.youtubeId) out.problems.push(`${r.topicId} part ${r.part} ${r.lang}: backup is the same video as main (skipped)`);
  }
  out.rows = out.rows.filter((r) => !(r.slot === "backup" && out.rows.some((m) => m.slot === "main" && m.topicId === r.topicId && m.part === r.part && m.lang === r.lang && m.video.youtubeId === r.video.youtubeId)));
  return out;
}

/** Returns new overrides with the imported rows applied (existing slots not in the import stay). */
export function applyVideoImport(current: VideoOverrides, rows: ImportRow[]): VideoOverrides {
  const next: VideoOverrides = { ...current };
  for (const r of rows) {
    const key = partKey(r.topicId, r.part);
    const t = { ...(next[key] ?? {}) };
    const s = { main: t[r.lang]?.main ?? null, backup: t[r.lang]?.backup ?? null };
    s[r.slot] = r.video;
    t[r.lang] = s;
    next[key] = t;
  }
  return next;
}

/** How many topics have a main video, per language. */
export function videoCoverage(current: VideoOverrides): Record<string, number> {
  return Object.fromEntries(LANGS.map((l) => [l, TOPICS.filter((t) => current[t.id]?.[l]?.main).length]));
}

/** Topics with no main video yet, per language, grouped by skill (for the admin "missing videos" list). */
export function missingVideos(current: VideoOverrides): { skillId: string; topics: { id: string; title: string; missing: string[] }[] }[] {
  const bySkill = new Map<string, { id: string; title: string; missing: string[] }[]>();
  for (const t of TOPICS) {
    const missing = LANGS.filter((l) => !current[t.id]?.[l]?.main);
    if (!missing.length) continue;
    const list = bySkill.get(t.skillId) ?? [];
    list.push({ id: t.id, title: t.title, missing: [...missing] });
    bySkill.set(t.skillId, list);
  }
  return [...bySkill.entries()].map(([skillId, topics]) => ({ skillId, topics }));
}
