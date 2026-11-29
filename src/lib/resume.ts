import { ACTION_VERBS } from "@/data/career";

export type ResumeProject = { title: string; tech: string; link: string; bullets: string[] };
export type Resume = {
  name: string; email: string; phone: string; location: string; links: string;
  summary: string; skills: string[]; projects: ResumeProject[];
  degree: string; college: string; year: string; score: string;
  certificates: string[]; achievements: string[];
};
export type PrefillInput = { name: string; email: string; phone: string; year: string | null; skills: string[]; projects: string[]; roleName: string; tools?: string[]; now?: Date };

export function prefillResume(i: PrefillInput): Resume {
  const tech = joinList((i.tools ?? []).slice(0, 3));
  return {
    name: i.name, email: i.email, phone: i.phone, location: "", links: "",
    summary: "", skills: [...new Set(i.skills)].slice(0, 14),
    projects: i.projects.slice(0, 3).map((p) => ({ title: p, tech, link: "", bullets: [] })),
    degree: "B.E. / B.Tech in Computer Science", college: "", year: gradYear(i.year, i.now ?? new Date()), score: "",
    certificates: [], achievements: [],
  };
}

/** 4-year degree: 1st year → Expected now+3 … 4th year → Expected now. */
export function gradYear(y: string | null, now: Date = new Date()) {
  const left: Record<string, number> = { "1st": 3, "2nd": 2, "3rd": 1, "4th": 0 };
  if (!y || !(y in left)) return "";
  return `Expected ${now.getFullYear() + (left[y] ?? 0)}`;
}

/** "a", "a and b", "a, b and c". */
export function joinList(xs: string[]) {
  const v = xs.map((x) => x.trim()).filter(Boolean);
  if (v.length <= 1) return v[0] ?? "";
  return `${v.slice(0, -1).join(", ")} and ${v[v.length - 1]}`;
}
const withArticle = (t: string) => {
  const x = t.trim();
  if (/^(a|an|the|my)\s/i.test(x)) return x;
  return `${/^[aeiou]/i.test(x) ? "an" : "a"} ${x}`;
};
const FIELD: [RegExp, string][] = [[/Developer$/, "Development"], [/Engineer$/, "Engineering"], [/Designer$/, "Design"], [/Analyst$/, "Analysis"], [/Tester$/, "Testing"], [/Scientist$/, "Science"], [/Writer$/, "Writing"], [/Manager$/, "Management"], [/Administrator$/, "Administration"], [/Architect$/, "Architecture"]];
/** "Game Developer" → "Game Development". */
export function roleField(role: string) {
  let r = role.replace(/\s*\(.*?\)\s*/g, " ").trim();
  if (r.includes(" / ")) r = r.split(" / ").pop() ?? r;
  for (const [re, to] of FIELD) if (re.test(r)) return r.replace(re, to);
  return r;
}

export type SummaryInput = { roleName: string; skills: string[]; projects: string[]; year: string | null };
/** Natural summary about the 1st role only. */
export function writeSummary(s: SummaryInput) {
  const who = s.year === "Graduate" ? "Computer Science graduate" : "Computer Science student";
  const role = s.roleName.trim() || "Software Developer";
  const projects = s.projects.map((p) => p.trim()).filter(Boolean);
  const exp = projects.length === 0 ? "" : projects.length <= 2 ? `, with hands-on experience building ${joinList(projects.map(withArticle))}` : `, with hands-on experience building projects such as ${joinList(projects.slice(0, 2).map(withArticle))}`;
  const skills = s.skills.slice(0, 4);
  const skillLine = skills.length ? ` Skilled in ${joinList(skills)}.` : "";
  return `${who} focused on ${roleField(role)}${exp}.${skillLine} Looking for ${/^[aeiou]/i.test(role) ? "an" : "a"} ${role} role to keep learning and deliver clean, reliable work.`;
}

export type BulletInput = { verb: string; what: string; tech: string; result: string };
/** Action verb + what + tech + result, as one natural sentence. */
export function writeBullet(b: BulletInput) {
  const what = b.what.trim().replace(/\.$/, "");
  const techList = joinList(b.tech.split(/,|\band\b|\//).map((x) => x.trim()));
  const tech = techList ? ` using ${techList}` : "";
  const result = b.result.trim() ? `, ${b.result.trim().replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}` : "";
  return `${b.verb} ${what}${tech}${result}.`;
}

const VERBS = new Set(ACTION_VERBS.map((v) => v.toLowerCase()));
export const startsWithVerb = (b: string) => VERBS.has((b.trim().split(/\s+/)[0] ?? "").toLowerCase().replace(/[^a-z]/g, ""));
export const hasNumber = (b: string) => /\d/.test(b);

const filled = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
export type ResumeView = {
  name: string; contact: string; summary: string; skills: string[];
  projects: { title: string; meta: string; bullets: string[] }[];
  education: string; certificates: string[]; achievements: string[];
};
/** Only real, entered text; empty sections come back empty so every output can hide them. */
export function resumeView(r: Resume): ResumeView {
  const ed = [r.degree.trim(), r.college.trim()].filter(Boolean).join(", ");
  return {
    name: r.name.trim(),
    contact: filled([r.email, r.phone, r.location, r.links]).join("  |  "),
    summary: r.summary.trim(),
    skills: filled(r.skills),
    projects: r.projects.filter((p) => p.title.trim()).map((p) => ({ title: p.title.trim(), meta: filled([p.tech, p.link]).join(" | "), bullets: filled(p.bullets) })),
    education: ed ? [ed, filled([r.year, r.score]).join(" | ")].filter(Boolean).join(" — ") : "",
    certificates: filled(r.certificates), achievements: filled(r.achievements),
  };
}
/** Plain text, section by section (AI prompt, word count). */
export function resumePlainText(r: Resume) {
  const v = resumeView(r);
  const out: string[] = [];
  if (v.name) out.push(v.name.toUpperCase());
  if (v.contact) out.push(v.contact);
  const sec = (t: string, body: string[]) => { if (body.length) out.push("", t.toUpperCase(), ...body); };
  sec("Summary", v.summary ? [v.summary] : []);
  sec("Skills", v.skills.length ? [v.skills.join(", ")] : []);
  sec("Projects", v.projects.flatMap((p) => [p.meta ? `${p.title} — ${p.meta}` : p.title, ...p.bullets.map((b) => `- ${b}`)]));
  sec("Education", v.education ? [v.education] : []);
  sec("Certificates", v.certificates.map((c) => `- ${c}`));
  sec("Achievements", v.achievements.map((c) => `- ${c}`));
  return out.join("\n");
}
export function resumeText(r: Resume) {
  return resumePlainText(r).replace(/^(SUMMARY|SKILLS|PROJECTS|EDUCATION|CERTIFICATES|ACHIEVEMENTS)$/gm, "").replace(/(^|\n)- /g, "$1").replace(/ \| | — /g, " ");
}
export const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length;
export const ONE_PAGE_WORDS = 475;

export type CheckId = "verbs" | "numbers" | "page" | "sections" | "format" | "keywords";
export type Check = { id: CheckId; label: string; pass: boolean; detail: string; weight: number; value: number };
export const CHECK_WEIGHTS: Record<CheckId, number> = { verbs: 15, numbers: 15, page: 10, sections: 25, format: 10, keywords: 25 };

export function missingSections(r: Resume) {
  const m: string[] = [];
  if (!r.name.trim() || (!r.email.trim() && !r.phone.trim())) m.push("Contact");
  if (!r.summary.trim()) m.push("Summary");
  if (!r.skills.some((s) => s.trim())) m.push("Skills");
  if (!r.projects.some((p) => p.title.trim())) m.push("Projects");
  if (!r.degree.trim() && !r.college.trim()) m.push("Education");
  return m;
}

export function atsCheck(r: Resume, keywords: string[]) {
  const bullets = r.projects.flatMap((p) => p.bullets).filter((b) => b.trim());
  const verbOk = bullets.length ? bullets.filter(startsWithVerb).length / bullets.length : 0;
  const numOk = bullets.length ? bullets.filter(hasNumber).length / bullets.length : 0;
  const words = wordCount(resumeText(r));
  const missing = missingSections(r);
  const text = ` ${resumeText(r).toLowerCase()} `;
  const matched = keywords.filter((k) => hasKeyword(text, k));
  const absent = keywords.filter((k) => !matched.includes(k));
  const kw = keywords.length ? matched.length / keywords.length : 1;
  const checks: Check[] = [
    { id: "verbs", label: "Bullets start with action verbs", pass: bullets.length > 0 && verbOk >= 0.8, detail: bullets.length ? `${Math.round(verbOk * 100)}% of bullets` : "Add project bullets", weight: CHECK_WEIGHTS.verbs, value: verbOk },
    { id: "numbers", label: "Numbers or results included", pass: bullets.length > 0 && numOk >= 0.5, detail: bullets.length ? `${Math.round(numOk * 100)}% of bullets have a number` : "Add a result like '30% faster'", weight: CHECK_WEIGHTS.numbers, value: Math.min(1, numOk / 0.5) },
    { id: "page", label: "Fits on 1 page", pass: words <= ONE_PAGE_WORDS, detail: `${words} / ${ONE_PAGE_WORDS} words`, weight: CHECK_WEIGHTS.page, value: words <= ONE_PAGE_WORDS ? 1 : 0 },
    { id: "sections", label: "All key sections present", pass: missing.length === 0, detail: missing.length ? `Missing: ${missing.join(", ")}` : "Contact, summary, skills, projects, education", weight: CHECK_WEIGHTS.sections, value: (5 - missing.length) / 5 },
    { id: "format", label: "No photos, tables or columns", pass: true, detail: "Both templates are single column", weight: CHECK_WEIGHTS.format, value: 1 },
    { id: "keywords", label: "Keywords from your 1st role", pass: kw >= 0.6, detail: `${matched.length} of ${keywords.length} matched`, weight: CHECK_WEIGHTS.keywords, value: kw },
  ];
  const score = Math.round(checks.reduce((s, c) => s + c.weight * Math.max(0, Math.min(1, c.value)), 0));
  return { checks, matched, missing: absent, score, words };
}

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole-word, case-insensitive match ("C" must not match "CSS"; "C++" and "C#" work). */
export function hasKeyword(text: string, k: string) {
  return new RegExp(`(^|[^a-z0-9+#])${esc(k.toLowerCase())}(?![a-z0-9+#])`, "i").test(text);
}

export type AtsPromptInput = { resume: Resume; roleName: string; matched: string[]; missing: string[]; jobDescription?: string };
/** Prompt for an AI chat to polish the resume truthfully. */
export function atsPrompt(i: AtsPromptInput) {
  const jd = i.jobDescription?.trim();
  const role = i.roleName || "software";
  return [
    `You are a senior tech recruiter in India who screens fresher ${role} resumes through ATS software and by hand. Polish my resume so it passes ATS screening and makes a recruiter want to call me.`,
    "",
    "<target>",
    `TARGET ROLE: ${i.roleName || "Not chosen yet"}`,
    `KEYWORDS ALREADY ON MY RESUME: ${i.matched.join(", ") || "none"}`,
    `KEYWORDS MISSING FROM MY RESUME: ${i.missing.join(", ") || "none"}`,
    "</target>",
    ...(jd ? ["", "<job_description>", "JOB DESCRIPTION:", jd, "</job_description>"] : []),
    "",
    "<my_resume>",
    resumePlainText(i.resume) || "(empty)",
    "</my_resume>",
    "",
    "WHAT I NEED (in this order):",
    `1. Scores out of 10 with one reason each: ATS-readiness, bullet impact, relevance to ${jd ? "the job description" : "the target role"}.`,
    "2. Rewrite every bullet as: strong action verb + what + tech + result. Where a number would help but I haven't given one, write [add number].",
    "3. Missing keywords: add each only where it is truthful for my experience; for any that don't fit, tell me what I would need to learn or build to earn it.",
    jd ? "4. Tailor the summary and the order of skills to the job description." : "4. Tailor the summary to the target role in 2 lines.",
    "5. Return the full resume in clean plain text, one page, single column, section by section (no tables, photos or icons).",
    "6. Finish with a short list of what you changed and why.",
    "",
    "RULES:",
    "- Never invent experience, skills, companies, numbers or certificates. If something is unclear, ask me.",
    "- Keep my facts exactly; improve only the wording and structure.",
    "- Write in simple, professional English suitable for Indian recruiters.",
  ].join("\n");
}
