import { describe, expect, it, vi } from "vitest";
import { detectStyle, modelOrder, MODELS, pickStyle, stripThinking as workerStrip, systemPrompt } from "../../bunny-worker/src/core";
import { askBunnyStream, parseSSE, pieceOf } from "@/lib/bunny";
import { snapSpot } from "@/components/bunny/BunnyButton";

vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: { currentUser: { getIdToken: async () => "TOKEN" } } }) }));
vi.mock("@/context/auth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@tanstack/react-router", () => ({ useRouterState: () => "/home" }));

describe("Bunny understands how students really type", () => {
  it("Elijah's real messages are Tenglish, not Tamil", () => {
    expect(detectStyle("Tamil vacha niku")).toBe("tenglish");
    expect(detectStyle("Niku telugu vacha")).toBe("tenglish");
    expect(detectStyle("loop ante enti? konchem cheppu")).toBe("tenglish");
  });
  it("Tanglish, Hinglish, native scripts and plain English", () => {
    expect(detectStyle("loop na enna? konjam sollu")).toBe("tanglish");
    expect(detectStyle("enaku puriyala da")).toBe("tanglish");
    expect(detectStyle("loop kya hota hai bhai samjhao")).toBe("hinglish");
    expect(detectStyle("లూప్ అంటే ఏమిటి?")).toBe("telugu");
    expect(detectStyle("லூப் என்றால் என்ன?")).toBe("tamil");
    expect(detectStyle("लूप क्या है?")).toBe("hindi");
    expect(detectStyle("What is a loop in Python?")).toBe("english");
  });
  it("a short 'ok thanks' keeps the student's style; ties use their own language", () => {
    const h = [{ role: "user" as const, content: "loop ante enti cheppu" }, { role: "assistant" as const, content: "..." }, { role: "user" as const, content: "ok thanks" }];
    expect(pickStyle(h)).toBe("tenglish");
    expect(pickStyle([{ role: "user", content: "What is recursion? Please explain with an example." }])).toBe("english");
    expect(detectStyle("seri ok", "tanglish")).toBe("tanglish");
  });
  it("tells the AI exactly how to reply, with an example", () => {
    const p = systemPrompt({ language: "Telugu" }, "tenglish");
    expect(p).toMatch(/TENGLISH/);
    expect(p).toMatch(/NOT Tamil/);
    expect(p).toContain("Loop ante");
    expect(systemPrompt({}, "tanglish")).toMatch(/TANGLISH[\s\S]*NOT Telugu/);
  });
  it("the admin's chosen model goes first; unknown choices are ignored", () => {
    expect(modelOrder(MODELS[2]!)[0]).toBe(MODELS[2]);
    expect(modelOrder(MODELS[2]!)).toHaveLength(MODELS.length);
    expect(modelOrder("@cf/evil/model")).toEqual(MODELS);
    expect(workerStrip("<think>hmm</think>Hello")).toBe("Hello");
  });
});

/** A fake streamed answer, split at awkward places like a real network. */
function streamResponse(chunks: string[], headers: Record<string, string> = {}) {
  const enc = new TextEncoder();
  const body = new ReadableStream({ start(c) { for (const ch of chunks) c.enqueue(enc.encode(ch)); c.close(); } });
  return new Response(body, { headers: { "Content-Type": "text/event-stream", ...headers } });
}

describe("word-by-word answers", () => {
  it("parses stream events even when split across network chunks", () => {
    const a = parseSSE('data: {"response":"Hel"}\n\ndata: {"respo');
    expect(a.data).toEqual(['{"response":"Hel"}']);
    const b = parseSSE(a.rest + 'nse":"lo"}\n\ndata: [DONE]\n\n');
    expect(b.data.map(pieceOf)).toEqual(["lo", null]);
    expect(pieceOf('{"choices":[{"delta":{"content":"Hi"}}]}')).toBe("Hi");
  });
  it("shows the answer growing, then the final text and messages left", async () => {
    const seen: string[] = [];
    const f = vi.fn(async () => streamResponse(['data: {"response":"Loop ante"}\n\n', 'data: {"response":" oka pani"}\n\ndata: {"resp', 'onse":" malli malli."}\n\ndata: [DONE]\n\n'], { "X-Bunny-Remaining": "27", "X-Bunny-Limit": "30" }));
    const r = await askBunnyStream([{ role: "user", content: "loop ante enti", at: 1 }], {}, (t) => seen.push(t), f as unknown as typeof fetch);
    expect(seen[0]).toBe("Loop ante");
    expect(seen.at(-1)).toBe("Loop ante oka pani malli malli.");
    expect(r).toEqual({ ok: true, reply: "Loop ante oka pani malli malli.", remaining: 27, limit: 30 });
    expect(JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).stream).toBe(true);
  });
  it("hides a model's hidden thinking while streaming", async () => {
    const seen: string[] = [];
    const f = async () => streamResponse(['data: {"response":"<think>let me"}\n\n', 'data: {"response":" think</think>Answer!"}\n\n']);
    const r = await askBunnyStream([{ role: "user", content: "hi", at: 1 }], {}, (t) => seen.push(t), f as unknown as typeof fetch);
    expect(seen.join("|")).not.toContain("think");
    expect(r.ok && r.reply).toBe("Answer!");
  });
  it("limits and resting still work with streaming", async () => {
    const code = async (status: number) => askBunnyStream([{ role: "user", content: "hi", at: 1 }], {}, () => {}, (async () => new Response("{}", { status, headers: { "Content-Type": "application/json" } })) as unknown as typeof fetch);
    expect(await code(429)).toEqual({ ok: false, code: "daily-limit" });
    expect(await code(503)).toEqual({ ok: false, code: "resting" });
  });
});

describe("drag Bunny anywhere", () => {
  it("snaps to the nearest side and stays clear of the top bar and bottom navigation", () => {
    expect(snapSpot(50, 400, 400, 800).side).toBe("left");
    expect(snapSpot(350, 400, 400, 800).side).toBe("right");
    expect(snapSpot(350, 400, 400, 800).top).toBeCloseTo((400 - 28) / 800);
    expect(snapSpot(200, -50, 400, 800).top).toBe(0.06); // dragged off the top
    expect(snapSpot(200, 2000, 400, 800).top).toBeCloseTo((800 - 56 - 100) / 800); // dragged off the bottom
  });
});

describe("Bunny never gets stuck on 'busy'", () => {
  it("if word-by-word fails, it asks again the normal way and still answers", async () => {
    const seen: string[] = [];
    let call = 0;
    const f = vi.fn(async () => {
      call++;
      if (call === 1) return new Response("", { headers: { "Content-Type": "text/event-stream" } }); // empty stream
      return new Response(JSON.stringify({ reply: "Hello!", remaining: 28, limit: 30 }), { headers: { "Content-Type": "application/json" } });
    });
    const r = await askBunnyStream([{ role: "user", content: "hi", at: 1 }], {}, (t) => seen.push(t), f as unknown as typeof fetch);
    expect(r).toEqual({ ok: true, reply: "Hello!", remaining: 28, limit: 30 });
    expect(seen.at(-1)).toBe("Hello!");
    expect(f).toHaveBeenCalledTimes(2);
  });
  it("understands more reply shapes and quota messages from Cloudflare", async () => {
    const { replyText, isQuotaError } = await import("../../bunny-worker/src/core");
    expect(replyText({ result: { response: "A" } })).toBe("A");
    expect(replyText({ choices: [{ text: "B" }] })).toBe("B");
    expect(replyText({ response: "   " , choices: [{ message: { content: "C" } }] })).toBe("C");
    expect(isQuotaError(new Error("4006: you have used up your daily free allocation of 10,000 neurons"))).toBe(true);
  });
});
