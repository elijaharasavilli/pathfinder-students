import { render, screen } from "@testing-library/react";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { LandingHeadline, RoleSignpost } from "@/components/pf/LandingBits";
import { ROLES } from "@/data/roles";

const css = readFileSync("src/styles.css", "utf8");

vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });

describe("landing page", () => {
  it("the headline still reads as one sentence", () => {
    render(<LandingHeadline lines={["Find your path.", "Grow it daily."]} accent="daily." />);
    const h = screen.getByRole("heading", { name: "Find your path. Grow it daily." });
    expect(h.querySelector(".landing-accent")?.textContent).toBe("daily.");
  });
  it("the signpost shows only real roles", () => {
    render(<RoleSignpost />);
    const names = new Set(ROLES.map((r) => r.name));
    for (const li of screen.getAllByRole("listitem")) expect(names.has(li.textContent ?? ""), li.textContent ?? "").toBe(true);
  });
  it("every font and picture the styles use is in public/", () => {
    const urls = [...css.matchAll(/url\("(\/(?:art|fonts)\/[^"]+)"\)/g)].map((m) => m[1]!);
    expect(urls.length).toBeGreaterThanOrEqual(5);
    for (const u of [...urls, "/art/mountain.webp", "/art/mountain-sm.webp", "/art/map-light.webp"]) expect(existsSync(`public${u}`), u).toBe(true);
  });
  it("its style is used by the landing page only", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".tsx") && !f.startsWith("test/"));
    const users = files.filter((f) => /landing-(hero|accent|ember|lines|flag)|LandingBits/.test(readFileSync(`src/${f}`, "utf8"))).sort();
    expect(users).toEqual(["components/pf/LandingBits.tsx", "routes/index.tsx"]);
  });
});
