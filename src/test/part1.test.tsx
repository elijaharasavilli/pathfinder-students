import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ confirm: vi.fn(), erase: vi.fn(), feed: null as null | ((l: unknown[]) => void) }));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("@/lib/auth", () => ({ confirmIdentity: (...a: unknown[]) => h.confirm(...a), eraseMyAccount: () => h.erase(), signOut: vi.fn(), signInMethod: () => "password", friendlyAuthError: () => "err" }));
vi.mock("@/context/auth", () => ({ useAuth: () => ({ ready: true, user: { uid: "u1" }, isAdmin: false, promptMode: "auto" }) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => () => {}, useRouterState: ({ select }: { select: (s: { location: { pathname: string } }) => string }) => select({ location: { pathname: "/home" } }), Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/lib/announcements", async (orig) => ({ ...(await orig<typeof import("@/lib/announcements")>()), watchAnnouncements: (cb: (l: unknown[]) => void) => { h.feed = cb; return () => {}; } }));

import { calendarFile, popupFor, safeLink, unreadCount, visibleFor, type Announcement } from "@/lib/announcements";
import { calm, isLite, setLite, subscribeLite } from "@/lib/device";
import { AppProvider, useApp } from "@/context/app-store";
import { InboxProvider } from "@/context/inbox";
import { AnnouncementPopup } from "@/components/pf/InboxBits";
import { useDeleteAccount } from "@/components/pf/CloudSync";

const A = (over: Partial<Announcement>): Announcement => ({ id: "a1", title: "Workshop", body: "Join us", link: null, linkLabel: null, eventAt: null, audience: "all", important: false, pinned: false, expiresAt: null, createdAt: 1000, ...over });
const now = new Date("2026-11-30T10:00:00Z");

describe("Info box rules", () => {
  it("shows each announcement only to its audience", () => {
    const list = [A({ id: "all" }), A({ id: "bt", audience: "btech" }), A({ id: "op", audience: "open" }), A({ id: "fe", audience: "role:frontend" })];
    expect(visibleFor(list, { track: "btech", roleIds: ["frontend"] }, now).map((a) => a.id).sort()).toEqual(["all", "bt", "fe"]);
    expect(visibleFor(list, { track: "open", roleIds: ["video-editor"] }, now).map((a) => a.id).sort()).toEqual(["all", "op"]);
  });
  it("hides expired ones and puts pinned first, then newest", () => {
    const list = [A({ id: "old", createdAt: 1 }), A({ id: "new", createdAt: 9 }), A({ id: "pin", pinned: true, createdAt: 0 }), A({ id: "gone", expiresAt: "2026-11-29T00:00:00Z" })];
    expect(visibleFor(list, { track: "btech", roleIds: [] }, now).map((a) => a.id)).toEqual(["pin", "new", "old"]);
  });
  it("pops up only the newest unread important message", () => {
    const v = [A({ id: "x", important: true, createdAt: 1 }), A({ id: "y", important: true, createdAt: 5 }), A({ id: "z", createdAt: 9 })];
    expect(popupFor(v, [])?.id).toBe("y");
    expect(popupFor(v, ["y"])?.id).toBe("x");
    expect(popupFor(v, ["x", "y"])).toBeNull();
    expect(unreadCount(v, ["x"])).toBe(2);
  });
  it("blocks dangerous links and fixes missing https", () => {
    expect(safeLink("javascript:alert(1)")).toBeNull();
    expect(safeLink("meet.google.com/abc-defg-hij")).toBe("https://meet.google.com/abc-defg-hij");
    expect(safeLink("https://forms.gle/x")).toBe("https://forms.gle/x");
  });
  it("makes a valid calendar invite for workshops", () => {
    const f = calendarFile(A({ title: "Resume, live", eventAt: "2026-12-05T12:30:00Z", link: "https://meet.google.com/a" }))!;
    expect(f).toContain("BEGIN:VCALENDAR");
    expect(f).toContain("DTSTART:20261205T123000Z");
    expect(f).toContain("DTEND:20261205T133000Z");
    expect(f).toContain("SUMMARY:Resume\\, live");
    expect(calendarFile(A({ eventAt: null }))).toBeNull();
  });
});

describe("Lite mode", () => {
  beforeEach(() => localStorage.clear());
  it("turns on calm motion and tells listeners", () => {
    const spy = vi.fn(); const off = subscribeLite(spy);
    expect(isLite()).toBe(false);
    setLite(true);
    expect(isLite()).toBe(true); expect(calm()).toBe(true); expect(spy).toHaveBeenCalledTimes(1);
    setLite(false); off();
    expect(calm()).toBe(false);
  });
});

let root: Root | null = null; let el: HTMLDivElement;
const mount = (n: React.ReactNode) => { el = document.createElement("div"); document.body.appendChild(el); root = createRoot(el); act(() => root!.render(n)); };
afterEach(() => { act(() => root?.unmount()); el?.remove(); h.confirm.mockReset(); h.erase.mockReset(); });

describe("Info box pop-up", () => {
  beforeEach(() => localStorage.clear());
  it("shows an important message once, then never again after it's closed", async () => {
    let app!: ReturnType<typeof useApp>;
    function Probe() { app = useApp(); return null; }
    mount(<AppProvider><InboxProvider><AnnouncementPopup /><Probe /></InboxProvider></AppProvider>);
    await act(async () => { h.feed?.([A({ id: "w1", title: "Free workshop Saturday", important: true })]); });
    expect(el.textContent).toContain("Free workshop Saturday");
    await act(async () => { [...el.querySelectorAll("button")].find((b) => b.textContent === "Got it")!.click(); });
    expect(app.career.inboxRead).toContain("w1");
    await act(async () => { await new Promise((r) => setTimeout(r, 400)); });
    expect(el.textContent).not.toContain("Free workshop Saturday");
  });
});

describe("Delete my account", () => {
  it("if confirming identity fails or is cancelled, NOTHING is deleted", async () => {
    h.confirm.mockRejectedValue(Object.assign(new Error("x"), { code: "auth/popup-closed-by-user" }));
    let del!: (p?: string) => Promise<void>;
    function P() { del = useDeleteAccount(); return null; }
    mount(<AppProvider><P /></AppProvider>);
    await expect(del("pw")).rejects.toBeTruthy();
    expect(h.erase).not.toHaveBeenCalled();
  });
  it("confirms identity first, then erases, then clears this device", async () => {
    const order: string[] = [];
    h.confirm.mockImplementation(async () => { order.push("confirm"); });
    h.erase.mockImplementation(async () => { order.push("erase"); });
    localStorage.setItem("pf:v1:owner", JSON.stringify("u1"));
    let del!: (p?: string) => Promise<void>; let app!: ReturnType<typeof useApp>;
    function P() { del = useDeleteAccount(); app = useApp(); return null; }
    mount(<AppProvider><P /></AppProvider>);
    act(() => app.addXp(100));
    await act(async () => { await del("pw"); });
    expect(order).toEqual(["confirm", "erase"]);
    expect(h.confirm).toHaveBeenCalledWith("pw");
    expect(app.learn.xp).toBe(0);
    expect(localStorage.getItem("pf:v1:owner")).toBeNull();
  });
});
