import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ mode: "auto" as "auto" | "granted" }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: Record<string, unknown>) => o,
  useNavigate: () => () => {}, useRouter: () => ({ history: { back: () => {} } }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/hooks/use-testing", () => ({ useTesting: () => ({ careerOpen: false, promptsOpen: false }) })); // lock rules apply (launch setting)
vi.mock("@/context/auth", () => ({ useAuth: () => ({ ready: true, user: null, isAdmin: false, promptMode: h.mode }) }));
vi.mock("@/hooks/use-lenis", () => ({ useLenis: () => {} }));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

import { AppProvider, useApp } from "@/context/app-store";
import { Route } from "@/routes/career_.analyze";

const Page = (Route as unknown as { component: () => React.ReactElement }).component;
let root: Root | null = null; let el: HTMLDivElement; let app: ReturnType<typeof useApp>;
function Probe() { app = useApp(); return null; }
const mount = () => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(<AppProvider><Page /><Probe /></AppProvider>)); };
const btn = (label: string) => [...el.querySelectorAll("button")].find((b) => b.textContent?.includes(label))!;
const type = (t: HTMLTextAreaElement, v: string) => act(() => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(t, v); t.dispatchEvent(new Event("input", { bubbles: true })); });
const RESUME = "Asha\nasha@x.com | 9876543210 | github.com/asha\n\nEDUCATION\nB.Tech CSE 2027\n\nSKILLS\nHTML, CSS, JavaScript, Git\n\nPROJECTS\nShop\n• Built an online shop with HTML, CSS and JavaScript for 2 local stores\n• Designed a responsive layout";

beforeEach(() => { localStorage.clear(); h.mode = "auto"; });
afterEach(() => { act(() => root?.unmount()); el?.remove(); });

/** Buttons "dip" for a moment before acting (motion design), so wait like a real tap would. */
const tap = async (label: string) => { await act(async () => { btn(label).click(); await new Promise((r) => setTimeout(r, 200)); }); };
const pasteResume = async () => {
  await tap("Paste the text instead");
  type(el.querySelector("textarea")!, RESUME);
  await tap("Analyze text");
  await act(async () => { await new Promise((r) => setTimeout(r, 700)); }); // empty card animates out, results animate in
};

describe("Analyze screen", () => {
  it("analyzes a pasted resume and saves it to the student's account data", async () => {
    mount(); await pasteResume();
    expect(app.career.uploads.resume?.text).toContain("Built an online shop");
    expect(el.textContent).toContain("ATS");
    expect(el.textContent).toContain("Sections found");
    expect(el.textContent).toMatch(/keywords · \d+\/\d+/);
  });
  it("offers a faster roadmap from skills found, and applies it", async () => {
    act(() => { /* preview roles (frontend) are used until onboarding is done */ });
    mount(); await pasteResume();
    expect(el.textContent).toContain("Skip what you already know");
    const before = app.preferences.knownSkills.length;
    await tap("Update my roadmap");
    expect(app.preferences.knownSkills.length).toBeGreaterThan(before);
    expect(app.preferences.knownSkills.every((k) => k.level === "basics")).toBe(true);
  });
  it("keeps expert prompts locked for new students, open when granted", async () => {
    mount(); await pasteResume();
    expect(el.textContent).toContain("Expert prompts unlock soon");
    expect(el.textContent).not.toContain("Copy resume review prompt");
    act(() => root?.unmount()); el.remove();
    h.mode = "granted"; mount();
    await act(async () => { await new Promise((r) => setTimeout(r, 700)); });
    expect(el.textContent).toContain("Copy resume review prompt");
  });
});
