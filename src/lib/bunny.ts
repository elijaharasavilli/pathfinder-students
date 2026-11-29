/**
 * Talks to Bunny 🐇 (our Cloudflare Worker). Sends the student's Firebase login token
 * so only signed-in students can use the free daily AI allowance.
 */
import { getFirebase } from "./firebase";
import { HONESTY_RULES, languageRule } from "./masterPrompt";

export const BUNNY_URL = "https://pathfinder-bunny.elijaharasavilli.workers.dev";

export type BunnyMsg = { role: "user" | "assistant"; content: string; at: number };
export type BunnyContext = { firstName?: string; stage?: string; role?: string; language?: string; todayTopic?: string; page?: string; daysDone?: number };
export type BunnyResult =
  | { ok: true; reply: string; remaining: number | null; limit: number | null }
  | { ok: false; code: "daily-limit" | "resting" | "signin" | "busy" | "network" };

async function token(): Promise<string | null> {
  try { return (await getFirebase().auth.currentUser?.getIdToken()) ?? null; } catch { return null; }
}

/** Ask Bunny. Never throws: every problem becomes a friendly code the chat can show. */
export async function askBunny(history: BunnyMsg[], context: BunnyContext, fetchImpl: typeof fetch = fetch): Promise<BunnyResult> {
  const t = await token();
  if (!t) return { ok: false, code: "signin" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const res = await fetchImpl(`${BUNNY_URL}/chat`, {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` },
      body: JSON.stringify({ messages: history.slice(-8).map(({ role, content }) => ({ role, content })), context }),
    });
    const data = (await res.json().catch(() => ({}))) as { reply?: string; remaining?: number; limit?: number; code?: string };
    if (res.ok && data.reply) return { ok: true, reply: data.reply, remaining: data.remaining ?? null, limit: data.limit ?? null };
    if (res.status === 429) return { ok: false, code: "daily-limit" };
    if (res.status === 503) return { ok: false, code: "resting" };
    if (res.status === 401) return { ok: false, code: "signin" };
    return { ok: false, code: "busy" };
  } catch {
    return { ok: false, code: "network" };
  } finally { clearTimeout(timer); }
}

/* ---------- word-by-word (streamed) answers ---------- */

/** Removes hidden "thinking" text some models add, even mid-stream. */
export const stripThinking = (s: string) => s.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").replace(/^\s+/, "");

/** Splits a chunk of server-sent events into complete "data:" payloads + leftover text. */
export function parseSSE(buffer: string): { data: string[]; rest: string } {
  const parts = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = parts.pop() ?? "";
  const data = parts.flatMap((block) => block.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()));
  return { data, rest };
}

/** The text piece inside one streamed event (Workers AI and OpenAI-style shapes). */
export function pieceOf(payload: string): string | null {
  if (payload === "[DONE]") return null;
  try {
    const o = JSON.parse(payload) as { response?: unknown; choices?: { delta?: { content?: unknown } }[] };
    if (typeof o.response === "string") return o.response;
    const d = o.choices?.[0]?.delta?.content;
    return typeof d === "string" ? d : "";
  } catch { return ""; }
}

/** Ask Bunny and receive the answer word by word through onText(fullTextSoFar). Never throws. */
export async function askBunnyStream(history: BunnyMsg[], context: BunnyContext, onText: (text: string) => void, fetchImpl: typeof fetch = fetch): Promise<BunnyResult> {
  const t = await token();
  if (!t) return { ok: false, code: "signin" };
  const ctrl = new AbortController();
  let timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const res = await fetchImpl(`${BUNNY_URL}/chat`, {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` },
      body: JSON.stringify({ messages: history.slice(-8).map(({ role, content }) => ({ role, content })), context, stream: true }),
    });
    const num = (h: string) => { const v = res.headers.get(h); return v === null ? null : Number(v); };
    if (!(res.headers.get("Content-Type") ?? "").includes("text/event-stream") || !res.body) {
      // Not a stream: either an error code or a normal JSON answer.
      const data = (await res.json().catch(() => ({}))) as { reply?: string; remaining?: number; limit?: number };
      if (res.ok && data.reply) { onText(data.reply); return { ok: true, reply: data.reply, remaining: data.remaining ?? null, limit: data.limit ?? null }; }
      if (res.status === 429) return { ok: false, code: "daily-limit" };
      if (res.status === 503) return { ok: false, code: "resting" };
      if (res.status === 401) return { ok: false, code: "signin" };
      return { ok: false, code: "busy" };
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "", full = "", done = false;
    while (!done) {
      const chunk = await reader.read();
      if (chunk.done) break;
      clearTimeout(timer); timer = setTimeout(() => ctrl.abort(), 30_000); // still talking → keep waiting
      const parsed = parseSSE(buf + decoder.decode(chunk.value, { stream: true }));
      buf = parsed.rest;
      for (const p of parsed.data) {
        const piece = pieceOf(p);
        if (piece === null) { done = true; break; }
        full += piece;
      }
      const shown = stripThinking(full);
      if (shown) onText(shown);
    }
    const reply = stripThinking(full).trim();
    return reply ? { ok: true, reply, remaining: num("X-Bunny-Remaining"), limit: num("X-Bunny-Limit") } : { ok: false, code: "busy" };
  } catch {
    return { ok: false, code: "network" };
  } finally { clearTimeout(timer); }
}

/** When Bunny is resting: a ready prompt to continue in ChatGPT, Claude or Gemini. */
export function fallbackPrompt(question: string, c: BunnyContext, languages: string[]): string {
  return [
    "You are a friendly, patient tutor for an Indian student. Answer simply in under 150 words, with one small example.",
    `About me: ${c.stage ?? "student"}${c.role ? `, learning to become a ${c.role}` : ""}${c.todayTopic ? `; today's topic: ${c.todayTopic}` : ""}.`,
    `My question: ${question.trim() || "(I'll ask in the next message)"}`,
    "Rules:", ...[...HONESTY_RULES.slice(0, 2), languageRule(languages)].map((r) => `- ${r}`),
  ].join("\n");
}

/* ---------- admin ---------- */

export type BunnyUsage = { limit: number; students: number; messages: number; model?: string; models?: { id: string; label: string }[] };
export async function bunnyUsage(fetchImpl: typeof fetch = fetch): Promise<BunnyUsage | null> {
  const t = await token();
  if (!t) return null;
  try {
    const res = await fetchImpl(`${BUNNY_URL}/usage`, { headers: { Authorization: `Bearer ${t}` } });
    return res.ok ? ((await res.json()) as BunnyUsage) : null;
  } catch { return null; }
}
/** Admin: change the daily limit and/or the AI model. */
export async function setBunnySettings(s: { limit?: number; model?: string }, fetchImpl: typeof fetch = fetch): Promise<{ limit: number; model: string } | null> {
  const t = await token();
  if (!t) return null;
  try {
    const res = await fetchImpl(`${BUNNY_URL}/limit`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify(s) });
    return res.ok ? ((await res.json()) as { limit: number; model: string }) : null;
  } catch { return null; }
}
