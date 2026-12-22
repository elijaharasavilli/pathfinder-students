import { render, screen } from "@testing-library/react";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MonoLabel } from "@/components/pf/Bits";
import { TaskRow } from "@/components/pf/LearnBits";
import { RevealText } from "@/components/pf/RevealText";
import { phoneLayout, PHONE_W, WIDE_W, wideLayout } from "@/lib/roadmapLayout";
import { WEEK_LEN, type PlanDay } from "@/lib/plan";

const plan = Array.from({ length: 30 }, (_, i): PlanDay => ({ n: i + 1, week: Math.floor(i / WEEK_LEN) + 1, kind: "learn", topicIds: [], roleId: "fde", shared: false, minutes: 40 }));

describe("roadmap map layout", () => {
  it("phone: every stop fits the screen and the trail only goes down", () => {
    const { stops, height } = phoneLayout(plan, 3);
    expect(stops).toHaveLength(30);
    stops.forEach((s, i) => {
      expect(s.x).toBeGreaterThan(40);
      expect(s.x).toBeLessThan(PHONE_W - 40);
      if (i) expect(s.y).toBeGreaterThan(stops[i - 1]!.y);
    });
    expect(height).toBeGreaterThan(stops.at(-1)!.y);
  });
  it("phone: today gets extra room above it for its flag", () => {
    const gap = (today: number) => { const { stops } = phoneLayout(plan, today); return stops[2]!.y - stops[1]!.y; };
    expect(gap(3)).toBeGreaterThan(gap(1));
  });
  it("laptop: one week per row, and the next week starts where the last one ended", () => {
    const { stops } = wideLayout(plan);
    const last = stops[WEEK_LEN - 1]!, first = stops[WEEK_LEN]!;
    expect(first.x).toBe(last.x);
    expect(first.y).toBeGreaterThan(last.y + 100);
    expect(stops.filter((s) => s.weekStart)).toHaveLength(5);
    for (const s of stops) expect(s.x).toBeLessThan(WIDE_W);
  });
  it("fits the real width of the screen, from a 360px phone to a small laptop", () => {
    for (const s of phoneLayout(plan, 3, 320).stops) { expect(s.x).toBeGreaterThan(33); expect(s.x).toBeLessThan(320 - 33); }
    for (const s of wideLayout(plan, 900).stops) { expect(s.x).toBeGreaterThan(80); expect(s.x).toBeLessThan(900 - 80); }
  });
  it("the finished part of the trail stops at the right day", () => {
    const m = phoneLayout(plan, 3);
    expect(m.path(3).match(/C/g)).toHaveLength(2);
    expect(m.path().match(/C/g)).toHaveLength(29);
    expect(phoneLayout([], 1).path()).toBe("");
  });
});

describe("restyled shared pieces", () => {
  it("labels drop only the leading dash", () => {
    render(<MonoLabel>— Day {3} — today</MonoLabel>);
    expect(screen.getByText(/Day/).textContent).toBe("Day 3 — today");
  });
  it("an accented title still reads as one sentence", () => {
    render(<RevealText lines={["Find your path.", "Grow it daily."]} accent="daily." />);
    const h = screen.getByRole("heading", { name: "Find your path. Grow it daily." });
    expect(h.querySelector(".text-ember-line")?.textContent).toBe("daily.");
  });
  it("a task shows its reward and stays one checkbox", () => {
    render(<TaskRow label="Watch the video" reward="+50 XP" done={false} onToggle={() => {}} />);
    expect(screen.getByRole("checkbox", { name: /Watch the video.*\+50 XP/ })).toBeTruthy();
  });
  it("every font and picture the styles use is in public/", () => {
    const css = readFileSync("src/styles.css", "utf8");
    const urls = [...css.matchAll(/url\("(\/(?:art|fonts)\/[^"]+)"\)/g)].map((m) => m[1]!);
    expect(urls.length).toBeGreaterThanOrEqual(7);
    for (const u of [...urls, "/art/mountain.webp", "/art/mountain-sm.webp"]) expect(existsSync(`public${u}`), u).toBe(true);
  });
});
