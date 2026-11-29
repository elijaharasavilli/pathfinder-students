import { ACTION_VERBS } from "@/data/career";

export type ResumeProject = { title: string; tech: string; link: string; bullets: string[] };
export type Resume = {
  name: string; email: string; phone: string; location: string; links: string;
  summary: string; skills: string[]; projects: ResumeProject[];
  degree: string; college: string; year: string; score: string;
  certificates: string[]; achievements: string[];
};
export type PrefillInput = { name: string; email: string; phone: string; year: string | null; skills: string[]; projects: string[]; roleName: string };

export function prefillResume(i: PrefillInput): Resume {
  const grad = gradYear(i.year);
  return {
    name: i.name, email: i.email, phone: i.phone, location: "", links: "",
    summary: "", skills: [...new Set(i.skills)].slice(0, 14),
    projects: i.projects.slice(0, 3).map((p) => ({ title: p, tech: "", link: "", bullets: [] })),
    degree: "B.E. / B.Tech in Computer Science", college: "", year: grad, score: "",
    certificates: [], achievements: [],
  };
}
function gradYear(y: string | null) {
  const now = new Date().getFullYear();
  const left: Record<string, number> = { "1st": 3, "2nd": 2, "3rd": 1, "4th": 0, Graduate: 0 };
  return y && y in left ? String(now + (left[y] ?? 0)) : "";
}

export type SummaryInput = { roleName: string; secondRole?: string | undefined; skills: string[]; projects: string[]; year: string | null };
export function writeSummary(s: SummaryInput) {
  const who = s.year === "Graduate" ? "Computer Science graduate" : "Computer Science student";
  const skills = s.skills.slice(0, 4).join(", ");
  const proj = s.projects.length ? ` Built ${s.projects.length} project${s.projects.length > 1 ? "s" : ""}, including ${s.projects[0]}.` : "";
  const side = s.secondRole ? ` Also learning ${s.secondRole} skills.` : "";
  return `${who} aiming for a ${s.roleName} role, skilled in ${skills || "core computer science"}.${proj}${side} Eager to learn fast and deliver clean, tested work.`;
}

export type BulletInput = { verb: string; what: string; tech: string; result: string };
/** Action verb + what + tech + result. */
export function writeBullet(b: BulletInput) {
  const what = b.what.trim().replace(/\.$/, "");
  const tech = b.tech.trim() ? ` using ${b.tech.trim()}` : "";
  const result = b.result.trim() ? `, ${b.result.trim().replace(/\.$/, "")}` : "";
  return `${b.verb} ${what}${tech}${result}.`;
}
export const bulletIdeas = (title: string, tech: string): BulletInput[] => [
  { verb: "Built", what: title, tech, result: "used by 20+ classmates" },
  { verb: "Implemented", what: "the core features with clean, reusable code", tech: "", result: "cutting load time by 30%" },
  { verb: "Deployed", what: "the project with a live link", tech: "Vercel / GitHub Pages", result: "with 100% uptime during testing" },
];

const VERBS = new Set(ACTION_VERBS.map((v) => v.toLowerCase()));
export const startsWithVerb = (b: string) => VERBS.has((b.trim().split(/\s+/)[0] ?? "").toLowerCase().replace(/[^a-z]/g, ""));
export const hasNumber = (b: string) => /\d/.test(b);

export function resumeText(r: Resume) {
  return [r.name, r.email, r.phone, r.location, r.links, r.summary, r.skills.join(" "), ...r.projects.flatMap((p) => [p.title, p.tech, ...p.bullets]), r.degree, r.college, r.year, r.score, ...r.certificates, ...r.achievements].join(" ");
}
export const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length;
export const ONE_PAGE_WORDS = 475;

export type CheckId = "verbs" | "numbers" | "page" | "sections" | "format" | "keywords";
export type Check = { id: CheckId; label: string; pass: boolean; detail: string; weight: number; value: number };
export const CHECK_WEIGHTS: Record<CheckId, number> = { verbs: 15, numbers: 15, page: 10, sections: 25, format: 10, keywords: 25 };

export function missingSections(r: Resume) {
  const m: string[] = [];
  if (!r.name.trim() || !r.email.trim()) m.push("Contact");
  if (!r.summary.trim()) m.push("Summary");
  if (r.skills.length < 3) m.push("Skills");
  if (!r.projects.some((p) => p.title.trim() && p.bullets.some((b) => b.trim()))) m.push("Projects");
  if (!r.degree.trim() || !r.college.trim()) m.push("Education");
  return m;
}

export function atsCheck(r: Resume, keywords: string[]) {
  const bullets = r.projects.flatMap((p) => p.bullets).filter((b) => b.trim());
  const verbOk = bullets.length ? bullets.filter(startsWithVerb).length / bullets.length : 0;
  const numOk = bullets.length ? bullets.filter(hasNumber).length / bullets.length : 0;
  const words = wordCount(resumeText(r));
  const missing = missingSections(r);
  const text = resumeText(r).toLowerCase();
  const matched = keywords.filter((k) => text.includes(k.toLowerCase()));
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
