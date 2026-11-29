import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ path: "/u/asha", user: null as null | { uid: string }, params: { slug: "asha", id: "PF-ABCDEFGH" }, portfolio: null as unknown, cert: null as unknown, replace: vi.fn(), navigate: vi.fn() }));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("@/context/auth", () => ({ useAuth: () => ({ ready: true, user: h.user, isAdmin: false, promptMode: "auto" }) }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: Record<string, unknown>) => ({ ...o, useParams: () => h.params }),
  useRouterState: ({ select }: { select: (s: { location: { pathname: string } }) => string }) => select({ location: { pathname: h.path } }),
  useNavigate: () => h.navigate, useRouter: () => ({ history: { replace: h.replace, back: () => {} } }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/hooks/use-lenis", () => ({ useLenis: () => {} }));
vi.mock("@/lib/showcase", async (orig) => ({ ...(await orig<typeof import("@/lib/showcase")>()), loadPortfolio: async () => h.portfolio, loadCertificate: async () => h.cert }));

import { buildPortfolio, certificateEligible, EMPTY_PORTFOLIO, newCertId, slugify, validCertId, validSlug, type PortfolioInput } from "@/lib/showcase";
import { milestoneSetFor } from "@/data/milestones";
import { RouteGuard } from "@/components/pf/RouteGuard";
import { AppProvider, useApp } from "@/context/app-store";
import { Route as PortfolioRoute } from "@/routes/u.$slug";
import { Route as VerifyRoute } from "@/routes/verify.$id";
import { Route as MilestonesRoute } from "@/routes/career_.milestones";

const input = (over: Partial<PortfolioInput> = {}): PortfolioInput => ({
  uid: "u1", name: "Asha Kumar", role: "Frontend Developer", stage: "3rd year", settings: { ...EMPTY_PORTFOLIO, bio: "Mail me at asha@x.com or call +91 98765 43210. I love React!", links: { ...EMPTY_PORTFOLIO.links, github: "github.com/asha", website: "javascript:alert(1)" } },
  skills: ["HTML", "CSS"], projects: [{ name: "Shop", url: "https://github.com/asha/shop", demo: "javascript:evil()", summary: "Online shop. Contact asha@x.com", languages: ["TypeScript"] }],
  days: 20, xp: 900, badges: ["First Day"], ...over,
});

describe("public portfolio data", () => {
  it("never contains email or phone numbers, and drops unsafe links", () => {
    const d = buildPortfolio(input());
    const all = JSON.stringify(d);
    expect(all).not.toMatch(/asha@x\.com|98765|43210/);
    expect(d.bio).toContain("I love React!");
    expect(d.links).toEqual({ github: "https://github.com/asha" });
    expect(d.projects[0]!.demo).toBeNull();
    expect(d.projects[0]!.url).toBe("https://github.com/asha/shop");
  });
  it("shows only the sections the student chose", () => {
    const d = buildPortfolio(input({ settings: { ...EMPTY_PORTFOLIO, show: { projects: false, skills: false, progress: false, badges: false } } }));
    expect(d.projects).toEqual([]); expect(d.skills).toEqual([]); expect(d.badges).toEqual([]); expect(d.stats).toBeNull();
  });
  it("makes clean link names and blocks reserved ones", () => {
    expect(slugify("Asha Kumar!")).toBe("asha-kumar");
    expect(slugify("  Élan  Dev ")).toBe("elan-dev");
    expect(validSlug("asha-kumar")).toBe(true);
    for (const bad of ["admin", "ab", "-asha", "asha-", "a--b", "ASHA"]) expect(validSlug(bad), bad).toBe(false);
  });
});

describe("certificates", () => {
  it("IDs are hard to guess and easy to read (no 0/O/1/I)", () => {
    const id = newCertId();
    expect(validCertId(id)).toBe(true);
    expect(id).toMatch(/^PF-[A-HJ-NP-Z2-9]{8}$/);
    expect(new Set(Array.from({ length: 200 }, () => newCertId())).size).toBe(200);
  });
  it("only a finished plan of 14+ days earns one", () => {
    expect(certificateEligible(60, 60)).toBe(true);
    expect(certificateEligible(59, 60)).toBe(false);
    expect(certificateEligible(10, 10)).toBe(false);
  });
});

describe("milestones fit the path", () => {
  it("creators, editors and freelancers get their own lists; job paths get none", () => {
    expect(milestoneSetFor(["youtube-creator"])?.id).toBe("creator");
    expect(milestoneSetFor(["video-editor"])?.id).toBe("editor");
    expect(milestoneSetFor(["ai-freelancer"])?.id).toBe("business");
    expect(milestoneSetFor(["frontend"])).toBeNull();
  });
});

let root: Root | null = null; let el: HTMLDivElement;
const mount = (n: React.ReactNode) => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(n)); };
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
beforeEach(() => { localStorage.clear(); h.user = null; h.replace.mockReset(); h.navigate.mockReset(); });
afterEach(() => { act(() => root?.unmount()); el?.remove(); });

describe("recruiters can open public pages without an account", () => {
  it("portfolio and verify pages are not redirected to sign-up", () => {
    for (const p of ["/u/asha", "/verify/PF-ABCDEFGH"]) {
      h.path = p; mount(<AppProvider><RouteGuard /></AppProvider>);
      expect(h.navigate, p).not.toHaveBeenCalled();
      expect(el.querySelector('[role="status"]'), p).toBeNull();
      act(() => root?.unmount()); el.remove();
    }
  });
  it("shows a published portfolio", async () => {
    h.portfolio = buildPortfolio(input());
    const C = (PortfolioRoute as unknown as { component: () => React.ReactElement }).component;
    mount(<C />); await flush();
    expect(el.textContent).toContain("Asha Kumar");
    expect(el.textContent).toContain("Aspiring Frontend Developer");
    expect(el.textContent).toContain("Shop");
  });
  it("says 'not found' for a private or missing portfolio", async () => {
    h.portfolio = null;
    const C = (PortfolioRoute as unknown as { component: () => React.ReactElement }).component;
    mount(<C />); await flush();
    expect(el.textContent).toContain("Portfolio not found");
  });
  it("verifies a real certificate and rejects an unknown ID", async () => {
    const C = (VerifyRoute as unknown as { component: () => React.ReactElement }).component;
    h.cert = { uid: "u1", id: "PF-ABCDEFGH", name: "Asha Kumar", role: "Video Editor", days: 50, projects: 2, issuedAt: null, issued: new Date("2026-12-01") };
    mount(<C />); await flush();
    expect(el.textContent).toContain("Valid certificate");
    expect(el.textContent).toContain("50-day Video Editor");
    act(() => root?.unmount()); el.remove();
    h.cert = null; mount(<C />); await flush();
    expect(el.textContent).toContain("Not found");
  });
});

describe("milestones screen", () => {
  it("ticking a milestone saves today's date and celebrates", async () => {
    h.user = { uid: "u1" };
    localStorage.setItem("pf:v1:preferences", JSON.stringify({ videoLanguages: ["en"], roles: [{ id: "youtube-creator", rank: 1 }], learnLanguages: [], knownLanguages: [], knownSkills: [], codeComfort: "none", roleMode: "focus", blendSplit: 80, days: 60 }));
    let app!: ReturnType<typeof useApp>;
    function Probe() { app = useApp(); return null; }
    const C = (MilestonesRoute as unknown as { component: () => React.ReactElement }).component;
    mount(<AppProvider><C /><Probe /></AppProvider>);
    await flush();
    const first = [...el.querySelectorAll("button[aria-pressed]")].find((b) => b.textContent?.includes("Publish your first video")) as HTMLButtonElement;
    expect(first).toBeTruthy();
    act(() => first.click());
    expect(app.career.milestones["c-first"]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(el.querySelector('img[src="/bunny/jump.webp"]')).not.toBeNull();
  });
});
