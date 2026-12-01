import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import routeTreeSource from "@/routeTree.gen.ts?raw";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: { currentUser: { getIdToken: async () => "TOKEN", emailVerified: true } } }) }));
vi.mock("@/context/auth", () => ({ useAuth: () => ({ ready: true, user: { uid: "u1" }, isAdmin: false, promptMode: "auto" }) }));
vi.mock("@tanstack/react-router", () => ({ useRouterState: ({ select }: { select: (s: { location: { pathname: string } }) => string }) => select({ location: { pathname: "/career" } }), useNavigate: () => h.navigate, Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

import { APP_PAGES, systemPrompt } from "../../bunny-worker/src/core";
import { APP_LINKS, splitReply } from "@/lib/bunny";
import * as bunnyLib from "@/lib/bunny";
import { AppProvider } from "@/context/app-store";
import BunnyChat from "@/components/bunny/BunnyChat";

describe("Bunny knows PathFinder", () => {
  it("the app and Bunny's server agree on the linkable pages", () => {
    expect([...APP_LINKS].sort()).toEqual(Object.keys(APP_PAGES).sort());
  });
  it("every page Bunny can link to really exists (no broken links)", () => {
    for (const p of APP_LINKS) expect(routeTreeSource, p).toContain(`'${p}'`);
  });
  it("Bunny's instructions include the app guide and what the current page does", () => {
    const p = systemPrompt({ page: "/career/resume" });
    expect(p).toContain("ABOUT PATHFINDER");
    expect(p).toContain("[Resume builder](/career/resume)");
    expect(p).toContain("current page: /career/resume (Resume builder");
    expect(p).toMatch(/ONLY these paths, never invent others/);
  });
  it("turns page links into buttons, keeps bold, and never links outside the app", () => {
    expect(splitReply("Open [Resume builder](/career/resume) and tap **Download**.")).toEqual([
      { kind: "text", text: "Open " }, { kind: "link", label: "Resume builder", to: "/career/resume" },
      { kind: "text", text: " and tap " }, { kind: "bold", text: "Download" }, { kind: "text", text: "." },
    ]);
    expect(splitReply("See [this](https://evil.example) or [secret](/admin)")).toEqual([
      { kind: "text", text: "See " }, { kind: "text", text: "this" }, { kind: "text", text: " or " }, { kind: "text", text: "secret" },
    ]);
  });
});

let root: Root | null = null; let el: HTMLDivElement;
const mount = (n: React.ReactNode) => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(n)); };
const wait = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const type = (t: HTMLTextAreaElement, v: string) => act(() => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(t, v); t.dispatchEvent(new Event("input", { bubbles: true })); });
const btn = (label: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
beforeEach(() => { localStorage.clear(); h.navigate.mockReset(); });
afterEach(() => { act(() => root?.unmount()); el?.remove(); vi.restoreAllMocks(); });

describe("Bunny chat fixes", () => {
  it("if word-by-word fails, it quietly asks again the normal way and still answers", async () => {
    vi.spyOn(bunnyLib, "askBunnyStream").mockResolvedValue({ ok: false, code: "busy" });
    const normal = vi.spyOn(bunnyLib, "askBunny").mockResolvedValue({ ok: true, reply: "PathFinder turns your goal into a daily plan.", remaining: 28, limit: 30 });
    mount(<AppProvider><BunnyChat open onClose={() => {}} /></AppProvider>);
    type(el.querySelector("textarea")!, "Explain this app");
    await act(async () => { btn("Send").click(); });
    await wait(50);
    expect(normal).toHaveBeenCalledTimes(1);
    expect(el.textContent).toContain("daily plan");
    expect(el.textContent).not.toContain("a bit busy");
  });
  it("Try again does NOT show the question twice", async () => {
    vi.spyOn(bunnyLib, "askBunnyStream").mockResolvedValue({ ok: false, code: "busy" });
    vi.spyOn(bunnyLib, "askBunny").mockResolvedValueOnce({ ok: false, code: "busy" }).mockResolvedValue({ ok: true, reply: "Here you go!", remaining: 28, limit: 30 });
    mount(<AppProvider><BunnyChat open onClose={() => {}} /></AppProvider>);
    type(el.querySelector("textarea")!, "Explain brief about this application");
    await act(async () => { btn("Send").click(); });
    await wait(50);
    expect(el.textContent).toContain("a bit busy");
    await act(async () => { [...el.querySelectorAll("button")].find((b) => b.textContent?.includes("Try again"))!.click(); });
    await wait(50);
    expect(el.textContent!.split("Explain brief about this application").length - 1).toBe(1);
    expect(el.textContent).toContain("Here you go!");
  });
  it("tapping a page button in an answer opens that page", async () => {
    vi.spyOn(bunnyLib, "askBunnyStream").mockImplementation(async (_h, _c, onText) => { onText("Go to [Resume builder](/career/resume)."); return { ok: true, reply: "Go to [Resume builder](/career/resume).", remaining: 29, limit: 30 }; });
    const close = vi.fn();
    mount(<AppProvider><BunnyChat open onClose={close} /></AppProvider>);
    type(el.querySelector("textarea")!, "where is resume");
    await act(async () => { btn("Send").click(); });
    await wait(50);
    const link = [...el.querySelectorAll("button")].find((b) => b.textContent === "Resume builder")!;
    act(() => link.click());
    expect(close).toHaveBeenCalled();
    expect(h.navigate).toHaveBeenCalledWith({ to: "/career/resume" });
  });
});
