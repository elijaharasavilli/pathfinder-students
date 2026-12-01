import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ user: { uid: "u1" } as null | { uid: string }, path: "/home", ask: vi.fn() }));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: { currentUser: { getIdToken: async () => "TOKEN", emailVerified: true } } }) }));
vi.mock("@/context/auth", () => ({ useAuth: () => ({ ready: true, user: h.user, isAdmin: false, promptMode: "auto" }) }));
vi.mock("@tanstack/react-router", () => ({ useRouterState: ({ select }: { select: (s: { location: { pathname: string } }) => string }) => select({ location: { pathname: h.path } }), Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>, useNavigate: () => () => {} }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

import { askBunny, fallbackPrompt, type BunnyMsg } from "@/lib/bunny";
import { AppProvider } from "@/context/app-store";
import BunnyChat from "@/components/bunny/BunnyChat";
import { BunnyButton } from "@/components/bunny/BunnyButton";
import * as bunnyLib from "@/lib/bunny";

const res = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const msgs = (n: number): BunnyMsg[] => Array.from({ length: n }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}`, at: i }));

describe("talking to Bunny", () => {
  it("sends the login token and only the last 8 messages", async () => {
    const f = vi.fn(async () => res(200, { reply: "Hi!", remaining: 29, limit: 30 }));
    const r = await askBunny(msgs(11), { firstName: "Asha" }, f as unknown as typeof fetch);
    expect(r).toEqual({ ok: true, reply: "Hi!", remaining: 29, limit: 30 });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/chat$/);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer TOKEN");
    const body = JSON.parse(init.body as string);
    expect(body.messages).toHaveLength(8);
    expect(body.messages[0]).toEqual({ role: "assistant", content: "m3" }); // no timestamps sent
  });
  it("turns every problem into a friendly code (never crashes)", async () => {
    const code = async (r: Response | Error) => askBunny(msgs(1), {}, (async () => { if (r instanceof Error) throw r; return r; }) as unknown as typeof fetch);
    expect(await code(res(429, {}))).toEqual({ ok: false, code: "daily-limit" });
    expect(await code(res(503, {}))).toEqual({ ok: false, code: "resting" });
    expect(await code(res(401, {}))).toEqual({ ok: false, code: "signin" });
    expect(await code(res(500, {}))).toEqual({ ok: false, code: "busy" });
    expect(await code(new Error("offline"))).toEqual({ ok: false, code: "network" });
  });
  it("fallback prompt carries the question and language rule", () => {
    const p = fallbackPrompt("What is a jump cut?", { stage: "School student", role: "Video Editor" }, ["Tamil", "English"]);
    expect(p).toContain("What is a jump cut?");
    expect(p).toContain("Video Editor");
    expect(p).toMatch(/Tamil/);
  });
});

let root: Root | null = null; let el: HTMLDivElement;
const mount = (n: React.ReactNode) => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(n)); };
const wait = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const type = (t: HTMLTextAreaElement, v: string) => act(() => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(t, v); t.dispatchEvent(new Event("input", { bubbles: true })); });
const btn = (label: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
beforeEach(() => { localStorage.clear(); h.user = { uid: "u1" }; h.path = "/home"; });
afterEach(() => { act(() => root?.unmount()); el?.remove(); vi.restoreAllMocks(); delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition; });

describe("Bunny chat screen", () => {
  it("answers, shows messages left, and remembers the chat", async () => {
    vi.spyOn(bunnyLib, "askBunnyStream").mockImplementation(async (_h, _c, onText) => { onText("A loop"); onText("A loop repeats code 🔁"); return { ok: true, reply: "A loop repeats code 🔁", remaining: 29, limit: 30 }; });
    mount(<AppProvider><BunnyChat open onClose={() => {}} /></AppProvider>);
    expect(el.textContent).toContain("I'm Bunny");
    type(el.querySelector("textarea")!, "What is a loop?");
    await act(async () => { btn("Send").click(); });
    await wait(50);
    expect(el.textContent).toContain("A loop repeats code");
    expect(el.textContent).toContain("29 left today");
    expect(JSON.parse(localStorage.getItem("pf:v1:bunny")!)).toHaveLength(2);
  });
  it("sleeps when the daily limit is reached and offers a ready prompt instead", async () => {
    vi.spyOn(bunnyLib, "askBunnyStream").mockResolvedValue({ ok: false, code: "daily-limit" });
    mount(<AppProvider><BunnyChat open onClose={() => {}} /></AppProvider>);
    type(el.querySelector("textarea")!, "Help me");
    await act(async () => { btn("Send").click(); });
    await wait(50);
    expect(el.textContent).toContain("used today's Bunny messages");
    expect(el.querySelector('img[src="/bunny/sleep.webp"]')).not.toBeNull();
    expect(el.textContent).toContain("Copy question for ChatGPT");
    expect(el.querySelector("textarea")!.disabled).toBe(true);
  });
  it("listens in the student's own language", async () => {
    const { SPEECH_LANGS } = await import("@/lib/speech");
    expect([SPEECH_LANGS.ta, SPEECH_LANGS.hi, SPEECH_LANGS.te, SPEECH_LANGS.en]).toEqual(["ta-IN", "hi-IN", "te-IN", "en-IN"]);
  });
  it("mic types what you say", async () => {
    let inst: { lang: string; onresult: (e: unknown) => void; onend: () => void } | null = null;
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition = class { lang = ""; interimResults = false; continuous = false; maxAlternatives = 1; onresult = null; onerror = null; onend = null; start() { inst = this as never; } stop() { (this as unknown as { onend: () => void }).onend?.(); } abort() {} };
    mount(<AppProvider><BunnyChat open onClose={() => {}} /></AppProvider>);
    act(() => btn("Speak").click());
    expect(inst!.lang).toBe("en-IN"); // no language chosen yet → Indian English
    act(() => inst!.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "loop enna" } }] }));
    expect(el.querySelector("textarea")!.value).toBe("loop enna");
  });
});

describe("Try again", () => {
  it("re-asks without showing the question twice", async () => {
    const spy = vi.spyOn(bunnyLib, "askBunnyStream").mockResolvedValueOnce({ ok: false, code: "busy" }).mockImplementationOnce(async (_h, _c, onText) => { onText("Done!"); return { ok: true, reply: "Done!", remaining: 28, limit: 30 }; });
    vi.spyOn(bunnyLib, "askBunny").mockResolvedValue({ ok: false, code: "busy" }); // the quiet normal-way retry also fails the first time
    mount(<AppProvider><BunnyChat open onClose={() => {}} /></AppProvider>);
    type(el.querySelector("textarea")!, "Explain this app");
    await act(async () => { btn("Send").click(); }); await wait(30);
    expect(el.textContent).toContain("Bunny is a bit busy");
    await act(async () => { [...el.querySelectorAll("button")].find((b) => b.textContent?.includes("Try again"))!.click(); }); await wait(30);
    expect(el.textContent!.split("Explain this app").length - 1).toBe(1);
    expect(el.textContent).toContain("Done!");
    expect((spy.mock.calls[1]![0] as { content: string }[]).filter((m) => m.content === "Explain this app")).toHaveLength(1);
  });
});

describe("Bunny button", () => {
  it("shows on app pages for signed-in students, hidden on welcome, admin and when signed out", () => {
    mount(<AppProvider><BunnyButton /></AppProvider>);
    expect(el.querySelector('[aria-label="Ask Bunny, your AI helper"]')).not.toBeNull();
    for (const [path, user] of [["/", { uid: "u1" }], ["/admin", { uid: "u1" }], ["/home", null]] as const) {
      act(() => root?.unmount()); el.remove();
      h.path = path; h.user = user; mount(<AppProvider><BunnyButton /></AppProvider>);
      expect(el.querySelector('[aria-label="Ask Bunny, your AI helper"]'), `${path} ${user ? "in" : "out"}`).toBeNull();
    }
  });
});
