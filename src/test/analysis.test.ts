import { describe, expect, it, vi } from "vitest";
import { detectSkills } from "@/lib/skillDetect";
import { analyzeResume, findSections, normalizeText, redactContact } from "@/lib/resumeAnalysis";
import { analyzeProject, fetchGitHubProject, parseGitHubUrl, ProjectFetchError, type ProjectSource } from "@/lib/projectAnalysis";
import { fileKind, joinPdfItems, extractText, FileReadError } from "@/lib/docText";

const ids = (t: string) => detectSkills(t).map((h) => h.id).sort();

describe("skill detection", () => {
  it("finds real skills, with synonyms", () => {
    expect(ids("Built with React, Node.js, MongoDB and REST APIs. Styled using Tailwind. Git for version control.")).toEqual(["apis", "css", "dbms", "git", "nodejs", "react"]);
  });
  it("doesn't confuse Java and JavaScript, or C and C++", () => {
    expect(ids("JavaScript developer")).toEqual(["js"]);
    expect(ids("Java developer")).toEqual(["java"]);
    expect(ids("Strong in C++ and STL")).toEqual(["cpp"]);
    expect(ids("Programming in C")).toEqual(["c"]);
  });
  it("ignores everyday words and links", () => {
    expect(ids("In the rest of my time I express ideas. Visit https://mysite.com and http://x.in")).toEqual([]);
    expect(ids("HTML5 page, html")).toEqual(["html"]);
  });
});

describe("resume analysis", () => {
  // Text exactly as pdf.js extracted it from a real PDF resume during development.
  const REAL = "ELIJAH ARASAVILLI\n\nelijah.a@gmail.com | +91 98765 43210 | github.com/elijaharasavilli\n\nSUMMARY\nComputer Science student focused on Frontend Development.\n\nEDUCATION\nB.Tech in Computer Science, XYZ College, 2027 - CGPA 8.4\n\nSKILLS\nHTML, CSS, JavaScript, React, Git, Python, SQL\n\nPROJECTS\nPathFinder - Career app\n• Built a career guidance web app with React and Firebase used by 30 students\n• Developed an offline-first sync engine that never loses progress\n• worked on the login page\n\nCERTIFICATIONS\nfreeCodeCamp Responsive Web Design";
  const KW = ["HTML", "CSS", "JavaScript", "React", "Git", "TypeScript"];

  it("reads a real extracted resume correctly", () => {
    const a = analyzeResume(REAL, KW);
    expect(a.sections).toEqual(["summary", "education", "skills", "projects", "certifications"]);
    expect(a.missingSections).toEqual([]);
    expect(a.contact).toEqual({ email: true, phone: true, linkedin: false, github: true });
    expect(a.bullets).toBe(3);
    expect(a.verbBullets).toBe(2);
    expect(a.weakBullets).toEqual(["worked on the login page"]);
    expect(a.keywords.missing).toEqual(["TypeScript"]);
    expect(a.skills.map((s) => s.id)).toEqual(expect.arrayContaining(["html", "css", "js", "react", "git", "python", "sql"]));
    expect(a.score).toBeGreaterThan(60);
  });
  it("flags a weak resume with clear fixes, biggest problems first", () => {
    const a = analyzeResume("Rahul\nI am a hard working person. I have done many things. Date of birth: 1 Jan 2004.", KW);
    expect(a.issues[0]?.severity).toBe("high");
    const idsFound = a.issues.map((x) => x.id);
    for (const id of ["too-short", "missing-education", "missing-skills", "missing-projects", "no-email", "first-person", "personal", "keywords"]) expect(idsFound).toContain(id);
    expect(a.score).toBeLessThan(30);
  });
  it("hides email and phone numbers but keeps years and links", () => {
    const r = redactContact("Mail a.b@c.com, call +91 98765 43210 or 080-2345-6789. Graduating 2027. github.com/x");
    expect(r).toBe("Mail [email], call [phone] or [phone]. Graduating 2027. github.com/x");
  });
  it("splits PDF/Word bullet symbols onto their own lines", () => {
    expect(normalizeText("Projects\r\n● Built X ● Made Y")).toBe("Projects\n• Built X\n• Made Y");
    expect(findSections("Technical Skills:\nJava\nAcademic Projects\nX")).toEqual(["skills", "projects"]);
  });
});

describe("project analysis", () => {
  it("parses GitHub links in every common form", () => {
    for (const u of ["https://github.com/a-b/my.repo", "github.com/a-b/my.repo.git", "http://www.github.com/a-b/my.repo/tree/main/src", "github.com/a-b/my.repo?tab=readme"]) expect(parseGitHubUrl(u), u).toEqual({ owner: "a-b", repo: "my.repo" });
    for (const u of ["https://gitlab.com/a/b", "github.com/onlyuser", "not a link"]) expect(parseGitHubUrl(u), u).toBeNull();
  });
  const base: ProjectSource = { name: "shop", url: "https://github.com/a/shop", description: "", readme: "", languages: { TypeScript: 700, CSS: 300 }, homepage: null, topics: [], pushedAt: "2026-11-20T00:00:00Z", fork: false };
  it("rewards a well-presented project", () => {
    const readme = "# Shop\n" + "An online shop for local stores. ".repeat(40) + "\n![screenshot](shot.png)\n## How to run\nnpm install\nnpm run dev\nLive: https://shop.vercel.app\nBuilt with React and Firebase.";
    const a = analyzeProject({ ...base, readme }, new Date("2026-11-29"));
    expect(a.score).toBe(100);
    expect(a.languages).toEqual([{ name: "TypeScript", pct: 70 }, { name: "CSS", pct: 30 }]);
    expect(a.skillIds).toEqual(expect.arrayContaining(["js", "css", "react", "dbms"]));
  });
  it("gives fixes for a bare fork", () => {
    const a = analyzeProject({ ...base, fork: true, pushedAt: "2025-01-01T00:00:00Z" }, new Date("2026-11-29"));
    expect(a.checks.filter((c) => !c.ok).map((c) => c.id)).toEqual(["readme", "demo", "screens", "setup", "fresh", "own"]);
  });
  it("reads a public repo from the GitHub API", async () => {
    const f = vi.fn(async (url: string) => {
      if (url.endsWith("/languages")) return new Response(JSON.stringify({ Python: 10 }));
      if (url.endsWith("/readme")) return new Response("# Hello");
      return new Response(JSON.stringify({ name: "x", description: "d", homepage: "", topics: ["ml"], pushed_at: "2026-11-01T00:00:00Z", fork: false, html_url: "https://github.com/o/x" }));
    });
    const p = await fetchGitHubProject("github.com/o/x", f as unknown as typeof fetch);
    expect(p).toMatchObject({ name: "x", readme: "# Hello", languages: { Python: 10 }, homepage: null, topics: ["ml"] });
  });
  it("explains private/missing repos and rate limits in simple words", async () => {
    const r404 = vi.fn(async () => new Response("", { status: 404 }));
    await expect(fetchGitHubProject("github.com/o/x", r404 as unknown as typeof fetch)).rejects.toThrow(/make sure the repository is public/);
    const r403 = vi.fn(async () => new Response("", { status: 403 }));
    await expect(fetchGitHubProject("github.com/o/x", r403 as unknown as typeof fetch)).rejects.toBeInstanceOf(ProjectFetchError);
  });
});

describe("file reading", () => {
  it("knows which files it can read", () => {
    expect(fileKind("CV.PDF")).toBe("pdf");
    expect(fileKind("resume.docx")).toBe("docx");
    expect(fileKind("notes.md")).toBe("text");
    expect(fileKind("photo.jpg", "image/jpeg")).toBe("unsupported");
  });
  it("rebuilds lines from PDF text pieces", () => {
    expect(joinPdfItems([{ str: "SKILLS", transform: [0, 0, 0, 0, 0, 700] }, { str: "Java,", transform: [0, 0, 0, 0, 0, 680] }, { str: "Python", transform: [0, 0, 0, 0, 0, 680] }])).toBe("SKILLS\nJava, Python");
  });
  it("reads text files and gives friendly errors", async () => {
    await expect(extractText(new File(["x".repeat(60)], "r.txt", { type: "text/plain" }))).resolves.toBe("x".repeat(60));
    await expect(extractText(new File(["hi"], "r.txt"))).rejects.toBeInstanceOf(FileReadError);
    await expect(extractText(new File(["a"], "r.png", { type: "image/png" }))).rejects.toThrow(/PDF, a Word file/);
    const big = new File([new Uint8Array(6 * 1024 * 1024)], "big.pdf", { type: "application/pdf" });
    await expect(extractText(big)).rejects.toThrow(/bigger than 5 MB/);
  });
});
