import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
const scoreSpy = vi.fn();
vi.mock("@/lib/bunny", async (orig) => ({ ...(await orig<typeof import("@/lib/bunny")>()), bunnyInterview: (...a: unknown[]) => scoreSpy(...a) }));
vi.mock("canvas-confetti", () => ({ default: () => undefined }));
const navSpy = vi.fn();
vi.mock("@tanstack/react-router", async (orig) => ({ ...(await orig<typeof import("@tanstack/react-router")>()), useNavigate: () => navSpy }));
import { AppProvider, useApp } from "@/context/app-store";
import { AiInterview } from "@/components/pf/AiInterview";
import { AppGuide } from "@/components/pf/AppGuide";
import { questionsFor, INTERVIEW_ROLE_IDS } from "@/data/interview";
import { GUIDE_STEPS } from "@/lib/guide";

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
// Primary buttons fire after a short 80ms "press" animation, so wait a moment after each tap.
const click = async (el: Element | null | undefined) => { act(() => { (el as HTMLElement).click(); }); await act(async () => { await new Promise((r) => setTimeout(r, 120)); }); };
const byText = (root: Element, text: string) => [...root.querySelectorAll("button")].find((b) => b.textContent?.includes(text));
const type = (ta: HTMLTextAreaElement, v: string) => act(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ta), "value")!.set!.call(ta, v);
  ta.dispatchEvent(new Event("input", { bubbles: true }));
});

function mount(node: React.ReactNode) {
  localStorage.clear();
  let app!: ReturnType<typeof useApp>;
  function Probe() { app = useApp(); return null; }
  const el = document.createElement("div"); document.body.appendChild(el);
  const root = createRoot(el);
  act(() => root.render(<AppProvider><Probe />{node}</AppProvider>));
  return { el, get: () => app, done: () => { act(() => root.unmount()); el.remove(); } };
}

describe("AI interview screen", () => {
  const roleId = INTERVIEW_ROLE_IDS[0]!;
  const qs = questionsFor(roleId);
  it("asks 5 questions, sends all answers once, shows scores, transcript and saves history", async () => {
    scoreSpy.mockResolvedValue({ ok: true, items: [7, 6, 8, 5, 9].map((score) => ({ score, feedback: `tip ${score}` })), technical: 7, communication: 6, problem: 8, good: ["Clear basics"], improve: ["Give an example"] });
    const m = mount(<AiInterview qs={qs} roleId={roleId} roleName="Test Role" />);
    await click(byText(m.el, "Start AI interview"));
    for (let i = 0; i < 5; i++) {
      expect(m.el.textContent).toContain(`Question ${i + 1} / 5`);
      const next = byText(m.el, i < 4 ? "Next question" : "Finish & get my score")!;
      expect(next.disabled).toBe(true); // needs a few words first
      type(m.el.querySelector("textarea")!, `my answer number ${i + 1} here`);
      await click(byText(m.el, i < 4 ? "Next question" : "Finish & get my score"));
    }
    await flush();
    expect(scoreSpy).toHaveBeenCalledTimes(1);
    const sent = scoreSpy.mock.calls[0]![1] as { answer: string }[];
    expect(sent.map((x) => x.answer)).toEqual([1, 2, 3, 4, 5].map((n) => `my answer number ${n} here`));
    expect(m.el.textContent).toContain("70%");
    expect(m.el.textContent).toContain("Technical knowledge");
    expect(m.el.textContent).toContain("Clear basics");
    expect(m.el.textContent).toContain("tip 7");
    await click(byText(m.el, "Q2 · 6/10"));
    await act(async () => { await new Promise((r) => setTimeout(r, 600)); }); // transcript cross-fade
    expect(m.el.textContent).toContain("my answer number 2 here");
    expect(m.get().career.aiMocks).toHaveLength(1);
    m.done();
  });
  it("keeps the answers and offers Try again when Bunny can't score", async () => {
    scoreSpy.mockReset().mockResolvedValueOnce({ ok: false, code: "busy" }).mockResolvedValueOnce({ ok: true, items: Array(5).fill({ score: 5, feedback: "" }), technical: 5, communication: 5, problem: 5, good: [], improve: [] });
    const m = mount(<AiInterview qs={qs} roleId={roleId} roleName="R" />);
    await click(byText(m.el, "Start AI interview"));
    for (let i = 0; i < 5; i++) { type(m.el.querySelector("textarea")!, "one two three four"); await click(byText(m.el, i < 4 ? "Next question" : "Finish")); }
    await flush();
    expect(m.el.textContent).toContain("Bunny is busy");
    await click(byText(m.el, "Try again"));
    await flush();
    expect(scoreSpy).toHaveBeenCalledTimes(2);
    expect(m.el.textContent).toContain("50%");
    m.done();
  });
});

describe("first-time app guide", () => {
  it("shows for a new student, walks through every step and opens Day 1; never shows again", async () => {
    const m = mount(<AppGuide />);
    act(() => { m.get().setRoleIds([INTERVIEW_ROLE_IDS[0]!]); });
    await flush();
    expect(m.get().plan.length).toBeGreaterThan(0);
    expect(document.body.textContent).toContain("Welcome to PathFinder");
    const video = document.querySelector("video")!;
    expect(byText(document.body, "Continue unlocks after the video")!.disabled).toBe(true);
    act(() => { video.dispatchEvent(new Event("error")); }); // no video yet → welcome card
    await click(byText(document.body, "Start the tour"));
    for (let i = 0; i < GUIDE_STEPS.length; i++) {
      expect(document.body.textContent).toContain(`Step ${i + 1} of ${GUIDE_STEPS.length}`);
      await click(byText(document.body, i + 1 < GUIDE_STEPS.length ? "Next" : "Start Day 1"));
    }
    expect(navSpy).toHaveBeenCalledWith({ to: "/day/$day", params: { day: "1" } });
    expect(m.get().career.guideSeen).toBeTruthy();
    expect(document.body.textContent).not.toContain("Step 1 of");
    m.done();
  });
});
