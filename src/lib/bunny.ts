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

export async function bunnyUsage(fetchImpl: typeof fetch = fetch): Promise<{ limit: number; students: number; messages: number } | null> {
  const t = await token();
  if (!t) return null;
  try {
    const res = await fetchImpl(`${BUNNY_URL}/usage`, { headers: { Authorization: `Bearer ${t}` } });
    return res.ok ? ((await res.json()) as { limit: number; students: number; messages: number }) : null;
  } catch { return null; }
}
export async function setBunnyLimit(limit: number, fetchImpl: typeof fetch = fetch): Promise<number | null> {
  const t = await token();
  if (!t) return null;
  try {
    const res = await fetchImpl(`${BUNNY_URL}/limit`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify({ limit }) });
    return res.ok ? ((await res.json()) as { limit: number }).limit : null;
  } catch { return null; }
}
