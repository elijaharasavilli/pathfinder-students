import { describe, expect, it } from "vitest";
import { coverage, isFallingBehind, mockStudents, overviewStats, sanitizeImport } from "@/lib/admin";
import { parseYouTubeId } from "@/lib/youtube";

describe("YouTube links", () => {
  it("extracts the 11-character id from every link shape", () => {
    const id = "dQw4w9WgXcQ";
    for (const u of [`https://www.youtube.com/watch?v=${id}&t=30s`, `https://youtu.be/${id}?si=x`, `youtube.com/shorts/${id}`, `https://www.youtube.com/embed/${id}`, `https://m.youtube.com/watch?v=${id}`, id])
      expect(parseYouTubeId(u)).toBe(id);
  });
  it("rejects invalid links", () => {
    for (const u of ["", "https://vimeo.com/123", "https://youtube.com/watch?v=short", "https://evil.com/watch?v=dQw4w9WgXcQ"]) expect(parseYouTubeId(u)).toBeNull();
  });
});

describe("admin mock data", () => {
  const now = new Date("2026-11-29T10:00:00Z");
  const xs = mockStudents(now);
  it("has 40 stable students", () => {
    expect(xs).toHaveLength(40);
    expect(mockStudents(now)).toEqual(xs);
  });
  it("falling behind means 3+ days inactive", () => {
    expect(xs.filter(isFallingBehind).every((s) => s.daysInactive >= 3)).toBe(true);
    expect(isFallingBehind({ ...xs[0]!, daysInactive: 2 })).toBe(false);
    expect(isFallingBehind({ ...xs[0]!, daysInactive: 3 })).toBe(true);
  });
  it("overview averages are in range", () => {
    const s = overviewStats(xs);
    expect(s.total).toBe(40);
    expect(s.avgProgress).toBeGreaterThanOrEqual(0);
    expect(s.avgProgress).toBeLessThanOrEqual(100);
  });
});

describe("video import and coverage", () => {
  it("keeps only valid slots", () => {
    const o = sanitizeImport({ videos: { "not-a-topic": { en: { main: { youtubeId: "dQw4w9WgXcQ" } } } } });
    expect(o).toEqual({});
  });
  it("counts filled main slots", () => {
    expect(coverage({}, "frontend", "en").filled).toBe(0);
    expect(coverage({}, "frontend", "en").total).toBeGreaterThan(0);
  });
});
