import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({
  auth: { ready: true, user: null as null | { uid: string }, isAdmin: false as boolean | null, promptMode: "auto" as "auto" | "granted" | "blocked" },
  app: { hydrated: true, synced: true, syncedFor: "u1" as string | null, preferences: { roles: [{ id: "frontend" }], days: 60 }, learn: { doneCount: 0 } },
  path: "/", replace: vi.fn(), navigate: vi.fn(),
}));
vi.mock("@/hooks/use-testing", () => ({ useTesting: () => ({ careerOpen: false, promptsOpen: false }) })); // lock rules apply (launch setting)
vi.mock("@/context/auth", () => ({ useAuth: () => h.auth }));
vi.mock("@/context/app-store", () => ({ useApp: () => h.app }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select: (s: { location: { pathname: string } }) => string }) => select({ location: { pathname: h.path } }),
  useNavigate: () => h.navigate,
  useRouter: () => ({ history: { replace: h.replace } }),
}));

import { promptAccess, UNLOCK_DAYS } from "@/lib/promptAccess";
import { PromptGate } from "@/components/pf/PromptGate";
import { RouteGuard } from "@/components/pf/RouteGuard";

let root: Root | null = null; let el: HTMLDivElement;
const mount = (node: React.ReactNode) => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(node)); };
beforeEach(() => { localStorage.clear(); h.replace.mockReset(); h.navigate.mockReset(); h.auth = { ready: true, user: null, isAdmin: false, promptMode: "auto" }; h.app = { hydrated: true, synced: true, syncedFor: "u1", preferences: { roles: [{ id: "frontend" }], days: 60 }, learn: { doneCount: 0 } }; h.path = "/"; });
afterEach(() => { act(() => root?.unmount()); el?.remove(); });

describe("expert prompt access rule", () => {
  it("unlocks by itself after 4 learning days", () => {
    expect(UNLOCK_DAYS).toBe(4);
    expect(promptAccess("auto", 3).open).toBe(false);
    expect(promptAccess("auto", 4)).toMatchObject({ open: true, reason: "earned" });
  });
  it("the admin can unlock early or pause, and admins always have access", () => {
    expect(promptAccess("granted", 0)).toMatchObject({ open: true, reason: "granted" });
    expect(promptAccess("blocked", 30)).toMatchObject({ open: false, reason: "blocked" });
    expect(promptAccess("blocked", 0, true)).toMatchObject({ open: true, reason: "admin" });
  });
});

describe("prompt lock screen", () => {
  const P = () => <PromptGate><p>SECRET PROMPT</p></PromptGate>;
  it("hides the prompt and shows progress while locked", () => {
    h.app.learn.doneCount = 1;
    mount(<P />);
    expect(el.textContent).not.toContain("SECRET PROMPT");
    expect(el.textContent).toContain("Complete 3 more learning days");
    expect(el.textContent).toContain("1 / 4 days");
  });
  it("shows the prompt once earned or granted", () => {
    h.app.learn.doneCount = 4; mount(<P />); expect(el.textContent).toContain("SECRET PROMPT");
    act(() => root?.unmount()); el.remove();
    h.app.learn.doneCount = 0; h.auth.promptMode = "granted"; mount(<P />); expect(el.textContent).toContain("SECRET PROMPT");
  });
  it("explains when the admin paused it", () => {
    h.auth.promptMode = "blocked"; h.app.learn.doneCount = 20; mount(<P />);
    expect(el.textContent).not.toContain("SECRET PROMPT");
    expect(el.textContent).toContain("paused");
  });
});

describe("opening the app (never restart for signed-in students)", () => {
  it("covers the welcome page while checking who you are", () => {
    h.auth = { ...h.auth, ready: false }; mount(<RouteGuard />);
    expect(el.querySelector('[role="status"]')).not.toBeNull();
  });
  it("signed-in student opening the app goes straight back to their last page", () => {
    h.auth.user = { uid: "u1" }; localStorage.setItem("pf:v1:lastRoute", JSON.stringify("/day/5")); mount(<RouteGuard />);
    expect(el.querySelector('[role="status"]')).not.toBeNull(); // welcome never visible
    expect(h.replace).toHaveBeenCalledWith("/day/5");
  });
  it("BUG FIX: signing in again waits for YOUR progress instead of sending you to step one", () => {
    // Moment right after Google sign-in: the app still holds the signed-out state and empty local data.
    h.path = "/signup"; h.auth.user = { uid: "u1" };
    h.app = { ...h.app, syncedFor: "signed-out", preferences: { roles: [], days: null } as never };
    mount(<RouteGuard />);
    expect(h.replace).not.toHaveBeenCalled(); // must NOT jump to onboarding
    expect(el.querySelector('[role="status"]')).not.toBeNull(); // shows "Opening your plan" instead
    // Progress for this account has loaded → straight to the student's plan.
    act(() => root?.unmount()); el.remove();
    h.app = { ...h.app, syncedFor: "u1", preferences: { roles: [{ id: "frontend" }], days: 60 } };
    mount(<RouteGuard />);
    expect(h.replace).toHaveBeenCalledWith("/home");
  });
  it("installed app with no saved page opens Home", () => {
    h.auth.user = { uid: "u1" }; mount(<RouteGuard />);
    expect(h.replace).toHaveBeenCalledWith("/home");
  });
  it("new visitors see the welcome page; app pages ask them to sign up", () => {
    mount(<RouteGuard />);
    expect(el.querySelector('[role="status"]')).toBeNull();
    expect(h.replace).not.toHaveBeenCalled();
    act(() => root?.unmount()); el.remove();
    h.path = "/home"; mount(<RouteGuard />);
    expect(h.navigate).toHaveBeenCalledWith({ to: "/signup", replace: true });
  });
});
