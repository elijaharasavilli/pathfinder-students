import { describe, expect, it } from "vitest";
import { applyVideoImport, parseVideoImport, videoCoverage } from "@/lib/videoImport";
import { fmtTime, parseTime, youtubeEmbed, youtubeIdFrom, youtubeWatch } from "@/lib/youtube";
import { navTarget } from "@/lib/bunnyNav";
import { myMatches } from "@/lib/matches";
import { partLabel } from "@/components/pf/LearnBits";

describe("time helpers", () => {
  it("reads every time style research tools produce", () => {
    expect(parseTime("01:20")).toBe(80);
    expect(parseTime("1:02:03")).toBe(3723);
    expect(parseTime("00:13:14")).toBe(794);
    expect(parseTime(496)).toBe(496);
    expect(parseTime("full video")).toBeNull();
    expect(parseTime("1:75")).toBeNull();
    expect(fmtTime(80)).toBe("1:20");
    expect(fmtTime(3723)).toBe("1:02:03");
  });
  it("finds the video id in any YouTube link", () => {
    for (const u of ["https://www.youtube.com/watch?v=phWxA89Dy94", "http://www.youtube.com/watch?v=phWxA89Dy94&t=11", "https://youtu.be/phWxA89Dy94", "https://www.youtube.com/watch?v=gNE9JN1ep1c&vl=en".replace("gNE9JN1ep1c", "phWxA89Dy94"), "phWxA89Dy94"]) expect(youtubeIdFrom(u), u).toBe("phWxA89Dy94");
    expect(youtubeIdFrom("https://example.com/x")).toBeNull();
  });
  it("opens YouTube at the start second and plays only the part in the app", () => {
    expect(youtubeWatch("phWxA89Dy94", 11)).toBe("https://www.youtube.com/watch?v=phWxA89Dy94&t=11");
    expect(youtubeEmbed("phWxA89Dy94", 11, 485)).toContain("youtube-nocookie.com/embed/phWxA89Dy94?");
    expect(youtubeEmbed("phWxA89Dy94", 11, 485)).toMatch(/start=11.*end=485|end=485.*start=11/);
    expect(partLabel({ youtubeId: "x", title: "", channel: "", start: 301, end: 582 })).toBe("Watch 5:01–9:42 · 5 min");
    expect(partLabel({ youtubeId: "x", title: "", channel: "" })).toBeNull();
  });
});

describe("importing research results", () => {
  it("reads the strict line format, including Part 2 and NOT FOUND", () => {
    const r = parseVideoImport([
      "topic_id | part | lang | slot | url | exact title | channel | start | end",
      "js-dom | 1 | en | main | https://www.youtube.com/watch?v=y17RuWkWdn8 | Learn DOM Manipulation In 18 Minutes | Web Dev Simplified | 00:00 | 14:50",
      "js-dom | 2 | en | main | https://www.youtube.com/watch?v=37vxWr0WgQk | How to FETCH data | Bro Code | 00:00 | 14:17",
      "js-dom | 2 | ta | backup | NOT FOUND | fetch api tamil | - | - | -",
    ].join("\n"));
    expect(r.rows.map((x) => [x.topicId, x.part, x.lang, x.slot, x.video.end])).toEqual([["js-dom", 1, "en", "main", 890], ["js-dom", 2, "en", "main", 857]]);
    expect(r.notFound).toBe(1);
    expect(r.problems).toEqual([]);
  });
  it("reads the older format (no part column) and merges one video split into two pieces", () => {
    const r = parseVideoImport([
      "js-basics | en | main | https://www.youtube.com/watch?v=SajRjc9KKUE | JavaScript Tutorial for Beginners: Quick Start | Dave Gray | 00:00 | 03:20",
      "js-basics | en | main | https://www.youtube.com/watch?v=SajRjc9KKUE | JavaScript Tutorial for Beginners: Quick Start | Dave Gray | 03:20 | 06:32",
    ].join("\n"));
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0]!.video).toMatchObject({ youtubeId: "SajRjc9KKUE", end: 392 });
  });
  it("reads our JSON with part2, the master file, and the 'languages/parts' variant", () => {
    const single = { topic: "css-responsive", en: { MAIN: { title: "Learn CSS Grid", channel: "Slaying The Dragon", url: "https://www.youtube.com/watch?v=EiNiSFIPIQE", start: "00:00:00", end: "00:13:14" } },
      part2: { hi: { MAIN: { title: "CSS Media Queries", channel: "CodeWithHarry", url: "https://www.youtube.com/watch?v=eHye3PxH4jU", start: "00:00", end: "11:37" } } } };
    const a = parseVideoImport(JSON.stringify(single));
    expect(a.rows.map((x) => `${x.part}${x.lang}${x.slot}`)).toEqual(["1enmain", "2himain"]);
    const master = parseVideoImport(JSON.stringify({ "html-forms": { hi: { MAIN: { title: "Forms", channel: "CodeWithHarry", url: "https://www.youtube.com/watch?v=tLBlhp0SA_0", start: "02:30", end: "12:48" } } } }));
    expect(master.rows[0]).toMatchObject({ topicId: "html-forms", lang: "hi", video: { start: 150, end: 768 } });
    const variant = parseVideoImport(JSON.stringify({ topic_id: "js-basics", languages: { ta: { main: { url: "https://www.youtube.com/watch?v=7Ajk3pvtUNk", title: "Variables", channel: "Code Flux Tamil", parts: [{ start: "00:21", end: "07:10" }, { start: "07:11", end: "12:00" }] } } } }));
    expect(variant.rows[0]!.video).toMatchObject({ start: 21, end: 720 });
  });
  it("catches the mistakes Gemini made: wrong topic ids, same video as main and backup, bad times", () => {
    const r = parseVideoImport([
      "selectors-and-the-box-model | 1 | en | main | https://www.youtube.com/watch?v=HdZHcFWcAd8 | x | y | 00:43 | 09:33",
      "js-dom | 1 | en | main | https://www.youtube.com/watch?v=y17RuWkWdn8 | DOM | Web Dev Simplified | 00:00 | 14:50",
      "js-dom | 1 | en | backup | https://www.youtube.com/watch?v=y17RuWkWdn8 | DOM | Web Dev Simplified | 00:00 | 18:37",
      "js-dom | 2 | en | main | https://www.youtube.com/watch?v=37vxWr0WgQk | Fetch | Bro Code | 10:00 | 05:00",
    ].join("\n"));
    expect(r.problems.join("\n")).toMatch(/Unknown topic id "selectors-and-the-box-model"/);
    expect(r.problems.join("\n")).toMatch(/backup is the same video as main/);
    expect(r.problems.join("\n")).toMatch(/end time must be after start time/);
    expect(r.rows).toHaveLength(1);
  });
  it("tells you when pasted JSON is broken", () => {
    expect(parseVideoImport('{ "topic": "css-flexbox", ').problems[0]).toMatch(/mistake/);
  });
  it("applies into the app's video slots (Part 2 under its own key) and counts coverage", () => {
    const r = parseVideoImport("js-dom | 1 | en | main | https://youtu.be/y17RuWkWdn8 | DOM | WDS | 00:00 | 14:50\njs-dom | 2 | en | main | https://youtu.be/37vxWr0WgQk | Fetch | Bro | 00:00 | 14:17");
    const next = applyVideoImport({ "js-dom": { en: { main: null, backup: { youtubeId: "keepkeepkee", title: "old", channel: "c" } } } }, r.rows);
    expect(next["js-dom"]!.en!.main!.youtubeId).toBe("y17RuWkWdn8");
    expect(next["js-dom"]!.en!.backup!.youtubeId).toBe("keepkeepkee"); // untouched
    expect(next["js-dom::2"]!.en!.main!.youtubeId).toBe("37vxWr0WgQk");
    expect(videoCoverage(next).en).toBe(1);
  });
});

describe("Bunny opens pages directly", () => {
  it("understands English, Tenglish, Tanglish and Hinglish commands", () => {
    expect(navTarget("go to roadmap")?.to).toBe("/roadmap");
    expect(navTarget("open home")?.to).toBe("/home");
    expect(navTarget("roadmap open cheyyi")?.to).toBe("/roadmap");
    expect(navTarget("resume page kholo")?.to).toBe("/career/resume");
    expect(navTarget("take me to my profile")?.to).toBe("/profile");
    expect(navTarget("info box open pannu")?.to).toBe("/inbox");
  });
  it("real questions still go to the AI", () => {
    expect(navTarget("what is a roadmap?")).toBeNull();
    expect(navTarget("how do I open my resume in word")).toBeNull();
    expect(navTarget("explain loops")).toBeNull();
  });
});

describe("My matches", () => {
  it("knows nothing → says so instead of matching everything (the old bug)", () => {
    expect(myMatches({ finder: null, comfort: "love", openTrack: false })).toBeNull();
    expect(myMatches({ finder: null, comfort: null, openTrack: false })).toBeNull();
  });
  it("uses coding comfort and track when there are no role-finder results", () => {
    const none = myMatches({ finder: null, comfort: "none", openTrack: false })!;
    expect(none.ids.has("video-editor")).toBe(true);
    expect(none.ids.has("ai-agent-dev")).toBe(false);
    expect(myMatches({ finder: null, comfort: null, openTrack: true })!.ids.has("youtube-creator")).toBe(true);
  });
  it("role-finder results give a short personal list", () => {
    const m = myMatches({ finder: { at: "", profile: { BUILD: 90, DESIGN: 40, DATA: 20, SECURE: 10, SYSTEMS: 30, PEOPLE: 20 }, primary: "BUILD", secondary: "DESIGN", balanced: false, confidence: "High" as never, top: [] }, comfort: "love", openTrack: false })!;
    expect(m.ids.size).toBeGreaterThan(2);
    expect(m.ids.size).toBeLessThanOrEqual(10);
    expect(m.reason).toMatch(/role finder/);
  });
});

import { sanitizeImport } from "@/lib/admin";
describe("videos saved online keep their times", () => {
  it("start/end and Part 2 survive the cloud save; junk is dropped", () => {
    const out = sanitizeImport({ videos: {
      "js-dom": { en: { main: { youtubeId: "y17RuWkWdn8", title: "DOM", channel: "WDS", start: 0, end: 890 }, backup: null } },
      "js-dom::2": { en: { main: { youtubeId: "37vxWr0WgQk", title: "Fetch", channel: "Bro", start: 5, end: 857 }, backup: null } },
      "js-dom::9": { en: { main: { youtubeId: "37vxWr0WgQk", title: "x", channel: "y" }, backup: null } },
      "fake-topic": { en: { main: { youtubeId: "37vxWr0WgQk", title: "x", channel: "y" }, backup: null } },
    } });
    expect(out["js-dom"]!.en!.main).toMatchObject({ end: 890 });
    expect(out["js-dom::2"]!.en!.main).toMatchObject({ start: 5, end: 857 });
    expect(out["js-dom::9"]).toBeUndefined();
    expect(out["fake-topic"]).toBeUndefined();
  });
});
