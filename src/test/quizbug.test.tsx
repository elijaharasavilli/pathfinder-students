import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
import { AppProvider, useApp } from "@/context/app-store";

function withStore() {
  localStorage.clear();
  let app!: ReturnType<typeof useApp>;
  function Probe() { app = useApp(); return null; }
  const el = document.createElement("div"); document.body.appendChild(el);
  const root = createRoot(el);
  act(() => root.render(<AppProvider><Probe /></AppProvider>));
  return { get: () => app, done: () => { act(() => root.unmount()); el.remove(); } };
}

describe("BUG FIX: a day can't show the quiz as done without passing it", () => {
  it("the quiz step can't be ticked (Home / Progress used to allow this)", () => {
    const s = withStore();
    let r = true;
    act(() => { r = s.get().toggleTask(1, "quiz"); });
    expect(r).toBe(false);
    expect(s.get().learn.tasks["1"] ?? []).not.toContain("quiz");
    expect(s.get().learn.xp).toBe(0);
    s.done();
  });
  it("a failing score (2/5) does nothing; a pass (3/5) completes it once", () => {
    const s = withStore();
    act(() => { s.get().passQuiz(1, 2); });
    expect(s.get().learn.tasks["1"] ?? []).not.toContain("quiz");
    act(() => { s.get().passQuiz(1, 3); });
    expect(s.get().learn.tasks["1"]).toContain("quiz");
    expect(s.get().learn.xp).toBe(50);
    act(() => { s.get().passQuiz(1, 5); }); // passing again gives nothing extra
    expect(s.get().learn.xp).toBe(50);
    s.done();
  });
  it("the video step completes by opening a video, not by a tick", () => {
    const s = withStore();
    act(() => { s.get().toggleTask(1, "video"); });
    expect(s.get().learn.tasks["1"] ?? []).not.toContain("video");
    act(() => { s.get().markVideoOpened(1); });
    expect(s.get().learn.tasks["1"]).toContain("video");
    s.done();
  });
  it("the day can't complete until video, quiz and practice are all really done", () => {
    const s = withStore();
    act(() => { s.get().markVideoOpened(1); s.get().passQuiz(1, 4); });
    let summary: unknown = "x";
    act(() => { summary = s.get().completeDay(1); });
    expect(summary).toBeNull();
    expect(s.get().learn.doneCount).toBe(0);
    s.done();
  });
});
