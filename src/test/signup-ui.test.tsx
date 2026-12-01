import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ search: {} as { mode?: "signin" }, signUp: vi.fn(), signIn: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (opts: Record<string, unknown>) => ({ ...opts, useSearch: () => h.search }),
  Link: ({ children, ...p }: { children: React.ReactNode }) => <a {...(p as object)}>{children}</a>,
  useNavigate: () => () => {},
}));
vi.mock("@/lib/auth", () => ({
  signUpWithEmail: (...a: unknown[]) => h.signUp(...a), signInWithEmail: (...a: unknown[]) => h.signIn(...a),
  signInWithGoogle: vi.fn(), resetPassword: vi.fn(), signOut: vi.fn(), friendlyAuthError: () => "error",
}));
// The 3D particle background needs a real GPU; the form is what we test here.
vi.mock("@/components/pf/AppFrame", () => ({ AppFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

import { AppProvider } from "@/context/app-store";
import { Route } from "@/routes/signup";

let root: Root | null = null;
let el: HTMLDivElement;
const Page = (Route as unknown as { component: () => React.ReactElement }).component;
const mount = () => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(<AppProvider><Page /></AppProvider>)); };
const pw = () => el.querySelector<HTMLInputElement>("#password")!;
const type = (input: HTMLInputElement, v: string) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, v);
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
const submit = () => act(() => { el.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });

beforeEach(() => { localStorage.clear(); h.search = {}; h.signUp.mockReset().mockResolvedValue({}); h.signIn.mockReset().mockResolvedValue({}); });
afterEach(() => { act(() => root?.unmount()); el?.remove(); });

describe("sign-up screen", () => {
  it("the eye button shows and hides the password", () => {
    mount();
    const eye = el.querySelector<HTMLButtonElement>('button[aria-label="Show password"]')!;
    expect(pw().type).toBe("password");
    act(() => eye.click());
    expect(pw().type).toBe("text");
    expect(el.querySelector('button[aria-label="Hide password"]')!.getAttribute("aria-pressed")).toBe("true");
    act(() => el.querySelector<HTMLButtonElement>('button[aria-label="Hide password"]')!.click());
    expect(pw().type).toBe("password");
  });

  it("shows a live strength meter while typing", () => {
    mount();
    type(pw(), "tamil2026");
    expect(el.textContent).toContain("Okay");
    type(pw(), "Tamilnadu@2026");
    expect(el.textContent).toContain("Strong");
  });

  it("refuses a weak password and does not create the account", async () => {
    mount();
    type(el.querySelector<HTMLInputElement>("#name")!, "Elijah A");
    type(el.querySelector<HTMLInputElement>("#phone")!, "9876543210");
    type(el.querySelector<HTMLInputElement>("#email")!, "e@x.com");
    type(pw(), "abc123");
    submit();
    expect(h.signUp).not.toHaveBeenCalled();
    expect(el.textContent).toContain("Use at least 8 characters");
  });

  it("creates the account with a good password", async () => {
    mount();
    type(el.querySelector<HTMLInputElement>("#name")!, "Elijah A");
    type(el.querySelector<HTMLInputElement>("#phone")!, "9876543210");
    type(el.querySelector<HTMLInputElement>("#email")!, "e@x.com");
    type(pw(), "tamil2026");
    act(() => { [...el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')][0]!.click(); }); // agree to the Privacy Policy
    submit();
    expect(h.signUp).toHaveBeenCalledWith(expect.objectContaining({ email: "e@x.com", password: "tamil2026" }));
  });
  it("NEW: can't create an account without agreeing to the Privacy Policy", () => {
    mount();
    type(el.querySelector<HTMLInputElement>("#name")!, "Elijah A");
    type(el.querySelector<HTMLInputElement>("#email")!, "e@x.com");
    type(pw(), "tamil2026");
    submit();
    expect(h.signUp).not.toHaveBeenCalled();
  });
  it("NEW: under-18 students also need a parent or guardian's agreement", () => {
    mount();
    type(el.querySelector<HTMLInputElement>("#name")!, "Asha");
    type(el.querySelector<HTMLInputElement>("#email")!, "a@x.com");
    type(pw(), "school2026");
    const boxes = () => [...el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
    act(() => { boxes()[0]!.click(); boxes()[1]!.click(); }); // agree + under 18
    submit();
    expect(h.signUp).not.toHaveBeenCalled();
    act(() => { boxes()[2]!.click(); }); // parent agrees
    submit();
    expect(h.signUp).toHaveBeenCalled();
  });
});

describe("sign-in screen", () => {
  it("still accepts older 6-character passwords (existing students are not locked out)", () => {
    h.search = { mode: "signin" };
    mount();
    expect(el.querySelector('button[aria-label="Show password"]')).not.toBeNull();
    type(el.querySelector<HTMLInputElement>("#email")!, "e@x.com");
    type(pw(), "abc123");
    submit();
    expect(h.signIn).toHaveBeenCalledWith("e@x.com", "abc123");
  });
});
