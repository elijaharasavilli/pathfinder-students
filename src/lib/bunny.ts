/**
 * Talks to Bunny 🐇 (our Cloudflare Worker). Sends the student's Firebase login token
 * so only signed-in students can use the free daily AI allowance.
 */
import { getFirebase } from "./firebase";
import { isDemo } from "./storage";
import { HONESTY_RULES, languageRule } from "./masterPrompt";

export const BUNNY_URL = "https://pathfinder-bunny.elijaharasavilli.workers.dev";

export type BunnyMsg = { role: "user" | "assistant"; content: string; at: number };
export type BunnyContext = { firstName?: string; stage?: string; role?: string; language?: string; todayTopic?: string; page?: string; daysDone?: number };
export type BunnyResult =
  | { ok: true; reply: string; remaining: number | null; limit: number | null }
  | { ok: false; code: "daily-limit" | "resting" | "signin" | "busy" | "network" | "verify-email" };

async function token(): Promise<string | null> {
  if (isDemo()) return null; // the example student has no account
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
    if (res.status === 403 && data.code === "verify-email") return { ok: false, code: "verify-email" };
    return { ok: false, code: "busy" };
  } catch {
    return { ok: false, code: "network" };
  } finally { clearTimeout(timer); }
}

/* ---------- links to app pages inside Bunny's answers ---------- */

/** Pages Bunny may link to (must match APP_PAGES in bunny-worker/src/core.ts — a test checks this). */
export const APP_LINKS = ["/home", "/roadmap", "/videos", "/career", "/career/analyze", "/career/resume", "/career/interview", "/career/aptitude", "/career/coding", "/career/checklist", "/career/builders", "/career/tracker", "/career/guide", "/career/achievements", "/career/portfolio", "/career/certificate", "/career/milestones", "/master-prompt", "/roles", "/progress", "/inbox", "/profile"] as const;

export type Segment = { kind: "text"; text: string } | { kind: "bold"; text: string } | { kind: "link"; label: string; to: string };

/** Splits Bunny's reply into text, **bold** and [page](/path) buttons. Unknown or outside links show as plain text. */
export function splitReply(text: string): Segment[] {
  const out: Segment[] = [];
  const re = /\[([^\]\n]{1,60})\]\(([^)\s]{1,200})\)|\*\*([^*\n]{1,200})\*\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ kind: "text", text: text.slice(last, m.index) });
    if (m[3] !== undefined) out.push({ kind: "bold", text: m[3] });
    else if ((APP_LINKS as readonly string[]).includes(m[2]!)) out.push({ kind: "link", label: m[1]!, to: m[2]! });
    else out.push({ kind: "text", text: m[1]! });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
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

/**
 * Ask Bunny word by word; if streaming gives nothing (network/format hiccup), automatically
 * ask again the normal way so the student still gets an answer. Never throws.
 */
export async function askBunnyStream(history: BunnyMsg[], context: BunnyContext, onText: (text: string) => void, fetchImpl: typeof fetch = fetch): Promise<BunnyResult> {
  const streamed = await streamOnce(history, context, onText, fetchImpl);
  if (streamed.ok || streamed.code !== "busy") return streamed;
  const plain = await askBunny(history, context, fetchImpl);
  if (plain.ok) onText(plain.reply);
  return plain;
}

async function streamOnce(history: BunnyMsg[], context: BunnyContext, onText: (text: string) => void, fetchImpl: typeof fetch = fetch): Promise<BunnyResult> {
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
      const data = (await res.json().catch(() => ({}))) as { reply?: string; remaining?: number; limit?: number; code?: string };
      if (res.ok && data.reply) { onText(data.reply); return { ok: true, reply: data.reply, remaining: data.remaining ?? null, limit: data.limit ?? null }; }
      if (res.status === 429) return { ok: false, code: "daily-limit" };
      if (res.status === 503) return { ok: false, code: "resting" };
      if (res.status === 401) return { ok: false, code: "signin" };
      if (res.status === 403 && data.code === "verify-email") return { ok: false, code: "verify-email" };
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

/* ---------- Level 2 practice check ---------- */

export type Verdict = "complete" | "partial" | "mismatch";
export type CheckResult = { ok: true; verdict: Verdict; feedback: string } | { ok: false; code: "daily-limit" | "resting" | "signin" | "busy" | "network" | "verify-email" };

/** Bunny reads the task and the work and gives a verdict. Uses one daily Bunny message. Never throws. */
export async function bunnyCheck(task: string, work: string, language: string | undefined, fetchImpl: typeof fetch = fetch): Promise<CheckResult> {
  const t = await token();
  if (!t) return { ok: false, code: "signin" };
  try {
    const res = await fetchImpl(`${BUNNY_URL}/check`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify({ task, work, language }) });
    const data = (await res.json().catch(() => ({}))) as { verdict?: string; feedback?: string; code?: string };
    if (res.ok && (data.verdict === "complete" || data.verdict === "partial" || data.verdict === "mismatch")) return { ok: true, verdict: data.verdict, feedback: data.feedback ?? "" };
    if (res.status === 429) return { ok: false, code: "daily-limit" };
    if (res.status === 503) return { ok: false, code: "resting" };
    if (res.status === 401) return { ok: false, code: "signin" };
    if (res.status === 403 && data.code === "verify-email") return { ok: false, code: "verify-email" };
    return { ok: false, code: "busy" };
  } catch { return { ok: false, code: "network" }; }
}

export const VERDICT_LABEL: Record<Verdict, string> = { complete: "Looks complete", partial: "Partly done", mismatch: "Doesn't match the task" };

/* ---------- interview questions from a job post ---------- */

export type JobQuestions = { ok: true; title: string; questions: string[] } | { ok: false; code: "daily-limit" | "resting" | "signin" | "busy" | "network" | "verify-email" };

/** Bunny reads a job post and writes five questions for it. Uses one daily Bunny message. Never throws. */
export async function bunnyQuestions(job: string, fetchImpl: typeof fetch = fetch): Promise<JobQuestions> {
  const t = await token();
  if (!t) return { ok: false, code: "signin" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const res = await fetchImpl(`${BUNNY_URL}/questions`, { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify({ job }) });
    const data = (await res.json().catch(() => ({}))) as { title?: unknown; questions?: unknown; code?: string };
    if (res.ok && Array.isArray(data.questions) && data.questions.length === 5 && data.questions.every((q) => typeof q === "string")) {
      return { ok: true, title: typeof data.title === "string" ? data.title : "", questions: data.questions as string[] };
    }
    if (res.status === 429) return { ok: false, code: "daily-limit" };
    if (res.status === 503) return { ok: false, code: "resting" };
    if (res.status === 401) return { ok: false, code: "signin" };
    if (res.status === 403 && data.code === "verify-email") return { ok: false, code: "verify-email" };
    return { ok: false, code: "busy" };
  } catch { return { ok: false, code: "network" }; } finally { clearTimeout(timer); }
}

/* ---------- AI mock interview ---------- */

export type InterviewScores = { items: { score: number; feedback: string }[]; technical: number; communication: number; problem: number; good: string[]; improve: string[] };
export type InterviewResult = ({ ok: true } & InterviewScores) | { ok: false; code: "daily-limit" | "resting" | "signin" | "busy" | "network" | "verify-email" };

/** Bunny scores every answer of a mock interview at once. Uses one daily Bunny message. Never throws. */
export async function bunnyInterview(role: string, items: { question: string; answer: string }[], language: string | undefined, fetchImpl: typeof fetch = fetch): Promise<InterviewResult> {
  const t = await token();
  if (!t) return { ok: false, code: "signin" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45_000);
  try {
    const res = await fetchImpl(`${BUNNY_URL}/interview`, { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify({ role, items, language }) });
    const data = (await res.json().catch(() => ({}))) as Partial<InterviewScores> & { code?: string };
    if (res.ok && Array.isArray(data.items) && data.items.length === items.length) {
      return { ok: true, items: data.items, technical: data.technical ?? 0, communication: data.communication ?? 0, problem: data.problem ?? 0, good: data.good ?? [], improve: data.improve ?? [] };
    }
    if (res.status === 429) return { ok: false, code: "daily-limit" };
    if (res.status === 503) return { ok: false, code: "resting" };
    if (res.status === 401) return { ok: false, code: "signin" };
    if (res.status === 403 && data.code === "verify-email") return { ok: false, code: "verify-email" };
    return { ok: false, code: "busy" };
  } catch { return { ok: false, code: "network" }; } finally { clearTimeout(timer); }
}
