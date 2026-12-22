import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({
  announcements: [
    {
      id: "a1",
      title: "Workshop",
      body: "Saturday 10 am",
      link: null,
      linkLabel: null,
      eventAt: null,
      audience: "all",
      important: false,
      pinned: false,
      expiresAt: null,
      createdAt: 1,
    },
  ],
  feedback: [
    {
      id: "f1",
      kind: "idea",
      text: "Please add dark mode",
      path: "/home",
      name: "Asha",
      uid: "u1",
      at: null,
    },
  ],
}));
vi.mock("@/lib/firebase", () => ({ getFirebase: () => ({ db: {}, auth: {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/lib/announcements", async (orig) => ({
  ...(await orig<typeof import("@/lib/announcements")>()),
  watchAnnouncements: (cb: (l: unknown[]) => void) => {
    cb(h.announcements);
    return () => {};
  },
}));
vi.mock("@/lib/feedback", async (orig) => ({
  ...(await orig<typeof import("@/lib/feedback")>()),
  listFeedback: async () => h.feedback,
}));

import { AdminRoleProvider } from "@/components/admin/AdminRole";
import { Announcements } from "@/components/admin/Announcements";
import { FeedbackAdmin } from "@/components/admin/FeedbackAdmin";
import { canEdit, cleanName, tabsFor, teacherIdOk, type AdminRole } from "@/lib/teachers";

let host: HTMLDivElement, root: Root;
beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
const show = async (role: AdminRole, el: React.ReactNode) => {
  await act(async () => {
    root.render(<AdminRoleProvider value={role}>{el}</AdminRoleProvider>);
  });
  await act(async () => {
    await Promise.resolve();
  });
  return host.textContent ?? "";
};

describe("teacher role: what each role may do", () => {
  it("teachers get only the view tabs, never videos, errors or teachers", () => {
    expect(tabsFor("teacher")).toEqual(["overview", "students", "feedback", "announcements"]);
    for (const t of ["videos", "errors", "teachers"] as const)
      expect(tabsFor("teacher")).not.toContain(t);
    expect(tabsFor("admin")).toContain("teachers");
  });
  it("only the admin can edit", () => {
    expect(canEdit("admin")).toBe(true);
    expect(canEdit("teacher")).toBe(false);
  });
  it("accepts real user IDs only", () => {
    expect(teacherIdOk("aB3dE5fG7hJ9kL1mN3pQ5rS7tU9v")).toBe(true);
    expect(teacherIdOk("  aB3dE5fG7hJ9kL1mN3pQ5rS7tU9v  ")).toBe(true);
    expect(teacherIdOk("short")).toBe(false);
    expect(teacherIdOk("../admins/aB3dE5fG7hJ9kL1mN3pQ5")).toBe(false);
    expect(teacherIdOk("")).toBe(false);
  });
  it("cleans names before saving", () => {
    expect(cleanName("  Mrs.   Lakshmi  ")).toBe("Mrs. Lakshmi");
    expect(cleanName("x".repeat(100))).toHaveLength(60);
  });
});

describe("teacher role: screens", () => {
  it("announcements: admin sees New, Edit and Delete; teacher sees the list only", async () => {
    const asAdmin = await show("admin", <Announcements />);
    expect(asAdmin).toContain("New announcement");
    expect(asAdmin).toContain("Edit");
    expect(asAdmin).toContain("Delete");
    const asTeacher = await show("teacher", <Announcements />);
    expect(asTeacher).toContain("Workshop");
    expect(asTeacher).toContain("View only");
    for (const word of ["New announcement", "Edit", "Delete"])
      expect(asTeacher).not.toContain(word);
  });
  it("feedback: teacher reads it but can't remove it", async () => {
    expect(await show("admin", <FeedbackAdmin />)).toContain("Done (remove)");
    const asTeacher = await show("teacher", <FeedbackAdmin />);
    expect(asTeacher).toContain("Please add dark mode");
    expect(asTeacher).not.toContain("Done (remove)");
  });
});

describe("teacher role: Firestore rules", () => {
  const rules = readFileSync("firestore.rules", "utf8");
  it("both copies of the rules are the same", () => {
    expect(readFileSync("src/firestore.rules", "utf8")).toBe(rules);
  });
  it("a teacher never gets write access anywhere", () => {
    const writes = rules
      .split("\n")
      .filter((l) => /allow\s+[^:]*(write|create|update|delete)/.test(l));
    expect(writes.length).toBeGreaterThan(10);
    for (const l of writes) {
      expect(l).not.toMatch(/canView|isTeacher/);
    }
  });
  it("teachers can read what the dashboard shows", () => {
    for (const path of ["users/{uid}", "private/{docId}", "access/{uid}", "reviews/{uid}"]) {
      const block = rules.slice(rules.indexOf(`match /${path} {`));
      expect(block.split("\n")[1]?.trim()).toBe("allow read: if isOwner(uid) || canView();");
    }
    expect(rules).toMatch(
      /feedback\/\{id\}[\s\S]*?allow read: if canView\(\);\s*allow delete: if isAdmin\(\);/,
    );
  });
  it("errors stay admin only", () => {
    expect(rules).toMatch(/errors\/\{id\}[\s\S]*?allow read, delete: if isAdmin\(\);/);
  });
  it("only the admin adds or removes teachers, with a fixed shape", () => {
    const block = rules.slice(
      rules.indexOf("match /teachers/{uid}"),
      rules.indexOf("match /admins/{uid}"),
    );
    expect(block).toContain("allow read: if isOwner(uid) || isAdmin();");
    expect(block).toMatch(/allow create, update: if isAdmin\(\)/);
    expect(block).toContain('keys().hasOnly(["name", "email", "addedAt"])');
    expect(block).toContain("allow delete: if isAdmin();");
  });
  it("nobody can make themselves admin", () => {
    expect(rules).toMatch(
      /match \/admins\/\{uid\} \{\s*allow read: if isOwner\(uid\);\s*allow write: if false;/,
    );
  });
});
