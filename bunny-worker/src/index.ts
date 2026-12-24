/**
 * Bunny 🐇 — PathFinder's AI helper, running free on Cloudflare Workers AI.
 *   POST /chat   { messages, context, stream? } → { reply, remaining, limit }  (or a word-by-word stream)
 *   GET  /usage                              → { limit, model, models, students, messages }   (admins only)
 *   POST /limit  { limit?, model? }          → { limit, model }                (admins only)
 *   POST /check  { task, work, language? }   → { verdict, feedback, remaining }  (practice check)
 *   POST /interview { role, items, language? } → { items, technical, communication, problem, good, improve, remaining }
 *   POST /questions { job }                  → { title, questions, remaining }  (5 interview questions from a job post)
 *   GET  /health                             → { ok: true }
 * Every request (except /health) needs "Authorization: Bearer <Firebase ID token>".
 */
import { keyStore, cleanInterview, combineSingles, interviewPrompt, parseInterview, parseSingle, cleanJob, questionsPrompt, parseQuestions, singleAnswerPrompt, checkPrompt, emailVerified, parseVerdict, AuthError, clampLimit, cleanHistory, dayKey, DEFAULT_LIMIT, isQuotaError, MODELS, MODEL_CHOICES, modelOrder, pickStyle, replyText, systemPrompt, userKey, verifyFirebaseToken, type BunnyContext, type Jwk } from "./core";

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number; metadata?: unknown }): Promise<void>;
  list(opts: { prefix: string; limit?: number; cursor?: string }): Promise<{ keys: { name: string; metadata?: unknown }[]; list_complete: boolean; cursor?: string }>;
}
interface Env {
  AI: { run(model: string, input: unknown): Promise<unknown> };
  BUNNY: KV;
  FIREBASE_PROJECT_ID: string;
  ALLOWED_ORIGINS: string;
}

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const googleKeys = keyStore(async () => {
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error(`Google keys HTTP ${res.status}`);
  const body = (await res.json()) as { keys?: unknown };
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  return { keys: body.keys, maxAge };
});
const getKeys = (): Promise<Jwk[]> => googleKeys.get();

/** Checks the Firebase sign-in token. If Google just changed its keys, tries once more with fresh keys. */
async function verifyToken(token: string, projectId: string) {
  try {
    return await verifyFirebaseToken(token, projectId, getKeys);
  } catch (e) {
    if (e instanceof AuthError && e.message === "unknown key" && googleKeys.refreshIfOld()) return verifyFirebaseToken(token, projectId, getKeys);
    throw e;
  }
}

function cors(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get("Origin") ?? "";
  const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] ?? "",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    "Access-Control-Expose-Headers": "X-Bunny-Remaining, X-Bunny-Limit",
    Vary: "Origin",
  };
}
const json = (body: unknown, status: number, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });

/** Admin check: asks Firestore (with the student's own token) whether admins/{uid} exists. */
async function isAdmin(env: Env, uid: string, token: string): Promise<boolean> {
  const url = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  return res.ok;
}

async function currentLimit(env: Env) {
  const v = await env.BUNNY.get("config:limit");
  return v ? clampLimit(v) : DEFAULT_LIMIT;
}
const currentModel = async (env: Env) => (await env.BUNNY.get("config:model")) ?? MODELS[0]!;
const saveCount = async (env: Env, key: string, n: number) => {
  try { await env.BUNNY.put(key, String(n), { expirationTtl: 3 * 86400, metadata: { n } }); } catch (e) { console.warn("bunny: count not saved", e); }
};

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const h = cors(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    const path = new URL(req.url).pathname;
    if (path === "/health") return json({ ok: true }, 200, h);

    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    let uid: string;
    let verified = false;
    try { const claims = await verifyToken(token, env.FIREBASE_PROJECT_ID); uid = claims.sub; verified = emailVerified(claims); }
    catch (e) { return json({ code: "signin", error: e instanceof AuthError ? e.message : "auth failed" }, 401, h); }
    // Chat and practice checks need a verified email (stops fake accounts using up the free daily pool).
    if ((path === "/chat" || path === "/check" || path === "/interview" || path === "/questions") && !verified) return json({ code: "verify-email" }, 403, h);

    if (path === "/chat" && req.method === "POST") {
      const limit = await currentLimit(env);
      const key = userKey(uid);
      const used = Number((await env.BUNNY.get(key)) ?? 0);
      if (used >= limit) return json({ code: "daily-limit", limit, remaining: 0 }, 429, h);

      let body: { messages?: unknown; context?: BunnyContext; stream?: boolean };
      try { body = await req.json(); } catch { return json({ code: "bad-request" }, 400, h); }
      const history = cleanHistory(body.messages);
      if (!history.length || history.at(-1)!.role !== "user") return json({ code: "bad-request" }, 400, h);

      const ctx = body.context ?? {};
      const style = pickStyle(history, ctx.language);
      const input = { messages: [{ role: "system", content: systemPrompt(ctx, style) }, ...history], max_tokens: 450, temperature: 0.4 };
      const remaining = Math.max(0, limit - used - 1);
      const order = modelOrder(await currentModel(env));
      let lastErr: unknown = null;

      // Word-by-word: the reply streams as it's written (first words in ~1 second).
      if (body.stream) {
        for (const model of order) {
          try {
            const stream = (await env.AI.run(model, { ...input, stream: true })) as ReadableStream;
            await saveCount(env, key, used + 1);
            return new Response(stream, { headers: { ...h, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Bunny-Remaining": String(remaining), "X-Bunny-Limit": String(limit) } });
          } catch (e) { lastErr = e; console.warn(`bunny: ${model} stream failed:`, String((e as Error)?.message ?? e)); if (isQuotaError(e)) return json({ code: "resting" }, 503, h); }
        }
        console.warn("bunny: no stream", lastErr);
        return json({ code: "busy" }, 502, h);
      }

      let reply = "";
      for (const model of order) {
        try {
          const out = await env.AI.run(model, input);
          reply = replyText(out);
          if (reply) break;
          console.warn(`bunny: ${model} gave no text:`, JSON.stringify(out).slice(0, 300));
        } catch (e) { lastErr = e; console.warn(`bunny: ${model} failed:`, String((e as Error)?.message ?? e)); if (isQuotaError(e)) return json({ code: "resting" }, 503, h); }
      }
      if (!reply) { console.warn("bunny: no reply", lastErr); return json({ code: "busy" }, 502, h); }
      await saveCount(env, key, used + 1); // count only answered messages
      return json({ reply, remaining, limit }, 200, h);
    }

    // Level 2 practice check: counts as one Bunny message.
    if (path === "/check" && req.method === "POST") {
      const limit = await currentLimit(env);
      const key = userKey(uid);
      const used = Number((await env.BUNNY.get(key)) ?? 0);
      if (used >= limit) return json({ code: "daily-limit", limit, remaining: 0 }, 429, h);
      let body: { task?: unknown; work?: unknown; language?: unknown };
      try { body = await req.json(); } catch { return json({ code: "bad-request" }, 400, h); }
      if (typeof body.task !== "string" || typeof body.work !== "string" || body.work.trim().length < 5) return json({ code: "bad-request" }, 400, h);
      const p = checkPrompt(body.task, body.work, typeof body.language === "string" ? body.language : undefined);
      const input = { messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], max_tokens: 200, temperature: 0.1 };
      for (const model of modelOrder(await currentModel(env))) {
        try {
          const out = parseVerdict(replyText(await env.AI.run(model, input)));
          if (out) { await saveCount(env, key, used + 1); return json({ ...out, remaining: Math.max(0, limit - used - 1) }, 200, h); }
        } catch (e) { console.warn(`bunny: check failed on ${model}`, String(e)); if (isQuotaError(e)) return json({ code: "resting" }, 503, h); }
      }
      return json({ code: "busy" }, 502, h);
    }

    // AI mock interview: all answers scored in one call = one Bunny message.
    if (path === "/interview" && req.method === "POST") {
      const limit = await currentLimit(env);
      const key = userKey(uid);
      const used = Number((await env.BUNNY.get(key)) ?? 0);
      if (used >= limit) return json({ code: "daily-limit", limit, remaining: 0 }, 429, h);
      let body: { role?: unknown; items?: unknown; language?: unknown };
      try { body = await req.json(); } catch { return json({ code: "bad-request" }, 400, h); }
      const items = cleanInterview(body.items);
      if (!items || typeof body.role !== "string") return json({ code: "bad-request" }, 400, h);
      const p = interviewPrompt(body.role, items, typeof body.language === "string" ? body.language : undefined);
      const input = { messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], max_tokens: 1200, temperature: 0.2 };
      const lang = typeof body.language === "string" ? body.language : undefined;
      const order = modelOrder(await currentModel(env));
      const done = async (out: unknown) => { await saveCount(env, key, used + 1); return json({ ...(out as object), remaining: Math.max(0, limit - used - 1) }, 200, h); };
      // 1) All answers in one go, on each model in turn.
      for (const model of order) {
        try {
          const raw = replyText(await env.AI.run(model, input));
          const out = parseInterview(raw, items.length);
          if (out) return done(out);
          console.warn(`bunny: interview unreadable on ${model}:`, raw.slice(0, 300));
        } catch (e) { console.warn(`bunny: interview failed on ${model}`, String(e)); if (isQuotaError(e)) return json({ code: "resting" }, 503, h); }
      }
      // 2) Backup: score each answer on its own (short replies are easier for small models).
      for (const model of order) {
        try {
          const singles = [];
          for (const it of items) {
            const sp = singleAnswerPrompt(body.role, it, lang);
            const one = parseSingle(replyText(await env.AI.run(model, { messages: [{ role: "system", content: sp.system }, { role: "user", content: sp.user }], max_tokens: 250, temperature: 0.1 })));
            if (!one) throw new Error("unreadable single score");
            singles.push(one);
          }
          return done(combineSingles(singles));
        } catch (e) { console.warn(`bunny: single scoring failed on ${model}`, String(e)); if (isQuotaError(e)) return json({ code: "resting" }, 503, h); }
      }
      return json({ code: "busy" }, 502, h);
    }

    // Interview questions from a job post: counts as one Bunny message.
    if (path === "/questions" && req.method === "POST") {
      const limit = await currentLimit(env);
      const key = userKey(uid);
      const used = Number((await env.BUNNY.get(key)) ?? 0);
      if (used >= limit) return json({ code: "daily-limit", limit, remaining: 0 }, 429, h);
      let body: { job?: unknown };
      try { body = await req.json(); } catch { return json({ code: "bad-request" }, 400, h); }
      const job = cleanJob(body.job);
      if (!job) return json({ code: "bad-request" }, 400, h);
      const p = questionsPrompt(job);
      const input = { messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], max_tokens: 600, temperature: 0.4 };
      for (const model of modelOrder(await currentModel(env))) {
        try {
          const out = parseQuestions(replyText(await env.AI.run(model, input)));
          if (out) { await saveCount(env, key, used + 1); return json({ ...out, remaining: Math.max(0, limit - used - 1) }, 200, h); }
          console.warn(`bunny: questions unreadable on ${model}`);
        } catch (e) { console.warn(`bunny: questions failed on ${model}`, String(e)); if (isQuotaError(e)) return json({ code: "resting" }, 503, h); }
      }
      return json({ code: "busy" }, 502, h);
    }

    if (path === "/usage" && req.method === "GET") {
      if (!(await isAdmin(env, uid, token))) return json({ code: "forbidden" }, 403, h);
      let students = 0, messages = 0, cursor: string | undefined;
      do {
        const page = await env.BUNNY.list({ prefix: `d:${dayKey()}:`, cursor });
        for (const k of page.keys) { students++; messages += Number((k.metadata as { n?: number } | undefined)?.n ?? 0); }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return json({ limit: await currentLimit(env), model: await currentModel(env), models: MODEL_CHOICES, students, messages, day: dayKey() }, 200, h);
    }

    if (path === "/limit" && req.method === "POST") {
      if (!(await isAdmin(env, uid, token))) return json({ code: "forbidden" }, 403, h);
      let body: { limit?: unknown; model?: unknown };
      try { body = await req.json(); } catch { return json({ code: "bad-request" }, 400, h); }
      if (body.limit !== undefined) await env.BUNNY.put("config:limit", String(clampLimit(body.limit)));
      if (typeof body.model === "string" && MODELS.includes(body.model)) await env.BUNNY.put("config:model", body.model);
      return json({ limit: await currentLimit(env), model: await currentModel(env) }, 200, h);
    }

    return json({ code: "not-found" }, 404, h);
  },
};
