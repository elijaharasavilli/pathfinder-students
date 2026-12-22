import { describe, expect, it } from "vitest";
import { catchUp, generatePlan, remainingTopics, weekdayKind, type GenerateInput } from "@/lib/plan";
import { applyMissed, dayCompleteXp, missedDays, XP } from "@/lib/progress";
import { TOPICS, topicsForSkill } from "@/data/topics";
import { SKILLS } from "@/data/skills";
import { VIDEOS } from "@/data/videos";
import { youtubeSearchUrl } from "@/lib/youtube";
import { roleById } from "@/data/roles";

const base: GenerateInput = { roleIds: ["frontend"], mode: "focus", split: 70, known: [], hours: "2" };
const learnIds = (p: ReturnType<typeof generatePlan>) => p.filter((d) => d.kind === "learn").flatMap((d) => d.topicIds);

describe("topics catalog", () => {
  it("every skill has topics with 5 four-option questions", () => {
    for (const s of SKILLS) expect(topicsForSkill(s.id).length, s.id).toBeGreaterThan(0);
    for (const t of TOPICS) {
      expect(t.quiz).toHaveLength(5);
      for (const q of t.quiz) { expect(q.options).toHaveLength(4); expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(4); }
    }
  });
  it("all video slots start empty", () => {
    for (const langs of Object.values(VIDEOS)) for (const s of Object.values(langs)) expect(s).toEqual({ main: null, backup: null });
  });
  it("youtube search is sorted by view count", () => {
    expect(youtubeSearchUrl("Flexbox layout", "Frontend Developer", "Tamil")).toBe("https://www.youtube.com/results?search_query=Flexbox%20layout%20Frontend%20Developer%20Tamil&sp=CAM%253D");
  });
});

describe("plan engine", () => {
  it("comfortable skips a skill, basics skips half", () => {
    expect(remainingTopics("html", [{ id: "html", level: "comfortable" }])).toEqual([]);
    expect(remainingTopics("html", [{ id: "html", level: "basics" }])).toHaveLength(topicsForSkill("html").length - Math.floor(topicsForSkill("html").length / 2));
    const ids = learnIds(generatePlan({ ...base, known: [{ id: "css", level: "comfortable" }] }));
    expect(ids.some((id) => topicsForSkill("css").some((t) => t.id === id))).toBe(false);
  });
  it("follows the role's skill order", () => {
    const ids = learnIds(generatePlan(base));
    const skillOrder = roleById("frontend")!.skillIds;
    const seq = ids.map((id) => skillOrder.indexOf(TOPICS.find((t) => t.id === id)!.skillId));
    expect(seq).toEqual([...seq].sort((a, b) => a - b));
  });
  it("revision on day 6 and project on day 7 of every week", () => {
    const p = generatePlan(base);
    expect(weekdayKind(6)).toBe("revision");
    expect(weekdayKind(7)).toBe("project");
    for (const d of p) expect(d.kind).toBe(d.n % 7 === 0 ? "project" : d.n % 7 === 6 ? "revision" : d.kind === "project" ? "project" : "learn");
    expect(p[6]?.project).toBe(roleById("frontend")!.projects[0]);
    expect(p[p.length - 1]?.kind).toBe("project");
  });
  it("revision pulls in weak topics", () => {
    const first = learnIds(generatePlan(base))[0]!;
    expect(generatePlan({ ...base, weak: [first] })[5]?.topicIds).toEqual([first]);
  });
  it("packs by hours per day", () => {
    const p1 = generatePlan({ ...base, hours: "1" });
    const p4 = generatePlan({ ...base, hours: "4+" });
    expect(p4.length).toBeLessThan(p1.length);
    for (const d of p1.filter((x) => x.kind === "learn" && x.topicIds.length > 1)) expect(d.minutes).toBeLessThanOrEqual(60);
  });
  it("blend schedules shared skills once and counts them for both", () => {
    const p = generatePlan({ ...base, roleIds: ["frontend", "fullstack"], mode: "blend", split: 50 });
    const ids = learnIds(p);
    expect(new Set(ids).size).toBe(ids.length);
    expect(p.some((d) => d.shared)).toBe(true);
    const fe = roleById("frontend")!.skillIds;
    const onlyFs = roleById("fullstack")!.skillIds.filter((x) => !fe.includes(x));
    expect(ids.some((id) => onlyFs.includes(TOPICS.find((t) => t.id === id)!.skillId))).toBe(true);
  });
  it("a bigger 1st-role share gives the 2nd role fewer topics", () => {
    const side = (split: number) => generatePlan({ ...base, roleIds: ["frontend", "data-analyst"], mode: "blend", split }).flatMap((d) => d.topicIds).filter((id) => !roleById("frontend")!.skillIds.includes(TOPICS.find((t) => t.id === id)!.skillId)).length;
    expect(side(90)).toBeLessThan(side(50));
  });
  it("catch-up keeps the end date and loses no topics", () => {
    const p = generatePlan({ ...base, days: 40 });
    const c = catchUp(p, 5, 3, { ...base, days: 40 });
    expect(c.length).toBeLessThanOrEqual(p.length);
    expect(new Set(learnIds(c))).toEqual(new Set(learnIds(p)));
    expect(c.slice(0, 5)).toEqual(p.slice(0, 5));
  });
  it("a long break never squeezes the plan into one huge day", () => {
    const input = { ...base, days: 40 };
    const p = generatePlan(input);
    for (const missed of [10, 30, 39, 200]) {
      const c = catchUp(p, 0, missed, input);
      expect(Math.max(...c.filter((d) => d.kind === "learn").map((d) => d.minutes)), `${missed} days missed`).toBeLessThanOrEqual(180);
      expect(new Set(learnIds(c))).toEqual(new Set(learnIds(p)));
    }
  });
});

describe("xp and streak", () => {
  it("xp amounts", () => {
    expect(XP.task).toBe(50);
    expect(dayCompleteXp("learn")).toBe(100);
    expect(dayCompleteXp("project")).toBe(200);
  });
  it("one freeze covers one missed day", () => {
    expect(applyMissed(10, 1, 1)).toEqual({ streak: 10, freezesLeft: 0, usedFreeze: true });
    expect(applyMissed(10, 0, 1).streak).toBe(0);
    expect(applyMissed(10, 1, 2).streak).toBe(0);
  });
  it("missed days", () => {
    expect(missedDays("2026-11-27", "2026-11-28")).toBe(0);
    expect(missedDays("2026-11-25", "2026-11-28")).toBe(2);
  });
});
