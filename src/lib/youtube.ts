/** YouTube search sorted by view count (sp=CAM%253D). */
export function youtubeSearchUrl(topicTitle: string, roleName: string | undefined, languageLabel: string | undefined) {
  const q = [topicTitle, roleName, languageLabel].filter(Boolean).join(" ");
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=CAM%253D`;
}
export const youtubeThumb = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
export const youtubeWatch = (id: string, start?: number) => `https://www.youtube.com/watch?v=${id}${start ? `&t=${Math.floor(start)}` : ""}`;

/** In-app player that plays only the chosen part (privacy-friendly youtube-nocookie domain). */
export const youtubeEmbed = (id: string, start?: number, end?: number) => {
  const p = new URLSearchParams({ rel: "0", modestbranding: "1", playsinline: "1", autoplay: "1" });
  if (start) p.set("start", String(Math.floor(start)));
  if (end) p.set("end", String(Math.floor(end)));
  return `https://www.youtube-nocookie.com/embed/${id}?${p.toString()}`;
};

/** "1:05", "01:05", "1:02:03", "65", 65 → seconds. null when not a valid time. */
export function parseTime(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? Math.floor(v) : null;
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (/^\d+$/.test(s)) return Number(s);
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})$/.exec(s);
  if (!m) return null;
  const [, h, mm, ss] = m;
  if (Number(ss) > 59) return null;
  return Number(h ?? 0) * 3600 + Number(mm) * 60 + Number(ss);
}

/** 65 → "1:05", 3723 → "1:02:03". */
export function fmtTime(sec: number): string {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

/** Topics with two ideas store their second video set under "<topicId>::2". */
export const partKey = (topicId: string, part: number) => (part > 1 ? `${topicId}::${part}` : topicId);
export const baseTopicId = (key: string) => key.split("::")[0]!;

/** Extracts the 11-character video id from any YouTube link (or a bare id). */
export function youtubeIdFrom(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(s);
  return m ? m[1]! : null;
}

const ID = /^[A-Za-z0-9_-]{11}$/;
/** Extracts the 11-character video id from watch, youtu.be, shorts, embed, live or a bare id. Null when invalid. */
export function parseYouTubeId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (ID.test(raw)) return raw;
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`); } catch { return null; }
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (parts[0] && ["shorts", "embed", "live", "v"].includes(parts[0])) id = parts[1] ?? null;
  }
  return id && ID.test(id) ? id : null;
}
