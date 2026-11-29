/**
 * Reads an uploaded resume (plain text, extracted on the device) and checks it the
 * way an ATS and a recruiter would. Pure and unit-tested. Nothing leaves the phone.
 */
import { detectSkills, type SkillHit } from "./skillDetect";
import { hasKeyword, hasNumber, ONE_PAGE_WORDS, startsWithVerb, wordCount } from "./resume";

export type ResumeSectionId = "summary" | "education" | "skills" | "projects" | "experience" | "certifications" | "achievements";
export const SECTION_LABELS: Record<ResumeSectionId, string> = {
  summary: "Summary", education: "Education", skills: "Skills", projects: "Projects",
  experience: "Experience / Internships", certifications: "Certifications", achievements: "Achievements",
};
/** Headings recruiters expect, and the words that usually introduce them. */
const HEADINGS: Record<ResumeSectionId, RegExp> = {
  summary: /^(professional\s+)?(summary|profile|objective|career objective|about me)\b/i,
  // "Academic Projects" is a projects heading, so "academic" alone doesn't count.
  education: /^(education(al)?(\s+(background|qualifications?|details))?|academics|academic\s+(details|qualifications?|background|record)|qualifications?)\b/i,
  skills: /^((technical|key|core)\s+)?skills?\b|^tech(nical)?\s+stack\b|^technologies\b/i,
  projects: /^((academic|personal|key|major|mini)\s+)?projects?\b/i,
  experience: /^((work|professional|relevant)\s+)?experience\b|^internships?\b|^employment\b/i,
  certifications: /^(certifications?|certificates?|courses|licenses)\b/i,
  achievements: /^(achievements?|awards?|honou?rs|accomplishments|extra[- ]?curricular|activities|hackathons?)\b/i,
};
/** Fresher resumes must have these. */
const MUST_HAVE: ResumeSectionId[] = ["education", "skills", "projects"];

export type Severity = "high" | "medium" | "low";
export type ResumeIssue = { id: string; severity: Severity; message: string; fix: string };

export type ResumeAnalysis = {
  words: number;
  sections: ResumeSectionId[];
  missingSections: ResumeSectionId[];
  contact: { email: boolean; phone: boolean; linkedin: boolean; github: boolean };
  bullets: number;
  verbBullets: number;
  numberBullets: number;
  weakBullets: string[];
  skills: SkillHit[];
  keywords: { matched: string[]; missing: string[] };
  issues: ResumeIssue[];
  score: number;
};

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
/** Indian and international phone numbers (10+ digits, optional +91, spaces or dashes). */
const PHONE = /(?<![\w/.])(?:\+?\d{1,3}[\s-]?)?\(?\d{2,5}\)?(?:[\s-]?\d{2,5}){1,3}(?!\w|[/.]\w)/g;

/** Hides email addresses and phone numbers before text is put into an AI prompt. */
export function redactContact(text: string): string {
  return text.replace(EMAIL, "[email]").replace(PHONE, (m) => (m.replace(/\D/g, "").length >= 10 ? "[phone]" : m));
}

/** Tidies text extracted from PDF/Word: one space, no empty runs, bullets on their own lines. */
export function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2022\u25CF\u25AA\u25A0\u2023\u2043\u2219\uF0B7]\s*/g, "\n• ")
    .replace(/[ \t\u00A0]+/g, " ")
    .split("\n").map((l) => l.trim()).join("\n")
    .replace(/\n\s*\n(?=• )/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const BULLET = /^(?:[•\-*–▪●◦]|\d+[.)])\s+/;
const isHeadingLine = (line: string) => line.length <= 40 && !BULLET.test(line) && !/[.,;]$/.test(line);

export function findSections(text: string): ResumeSectionId[] {
  const found = new Set<ResumeSectionId>();
  for (const raw of text.split("\n")) {
    const line = raw.replace(/[:\-–|]+\s*$/, "").trim();
    if (!line || !isHeadingLine(line)) continue;
    for (const id of Object.keys(HEADINGS) as ResumeSectionId[]) if (HEADINGS[id].test(line)) found.add(id);
  }
  return (Object.keys(HEADINGS) as ResumeSectionId[]).filter((id) => found.has(id));
}

export function analyzeResume(rawText: string, roleKeywords: string[]): ResumeAnalysis {
  const text = normalizeText(rawText);
  const words = wordCount(text);
  const sections = findSections(text);
  const missingSections = MUST_HAVE.filter((s) => !sections.includes(s));
  const contact = {
    email: new RegExp(EMAIL.source).test(text),
    phone: [...text.matchAll(new RegExp(PHONE.source, "g"))].some((m) => m[0].replace(/\D/g, "").length >= 10),
    linkedin: /linkedin\.com\/in\//i.test(text),
    github: /github\.com\/[A-Za-z0-9-]+/i.test(text),
  };
  const bulletLines = text.split("\n").filter((l) => BULLET.test(l)).map((l) => l.replace(BULLET, "").trim()).filter((l) => l.length > 3);
  const verbBullets = bulletLines.filter(startsWithVerb).length;
  const numberBullets = bulletLines.filter(hasNumber).length;
  const weakBullets = bulletLines.filter((b) => !startsWithVerb(b)).slice(0, 3);
  const skills = detectSkills(text);
  const matched = roleKeywords.filter((k) => hasKeyword(text, k));
  const missing = roleKeywords.filter((k) => !matched.includes(k));

  const issues: ResumeIssue[] = [];
  const add = (id: string, severity: Severity, message: string, fix: string) => issues.push({ id, severity, message, fix });
  if (words < 120) add("too-short", "high", `Only ${words} words were found.`, "If your resume is a scanned image, upload a text PDF or Word file. Otherwise add your projects and skills in detail.");
  for (const s of missingSections) add(`missing-${s}`, "high", `No "${SECTION_LABELS[s]}" section found.`, `Add a clear "${SECTION_LABELS[s].toUpperCase()}" heading. ATS software looks for it.`);
  if (!contact.email) add("no-email", "high", "No email address found.", "Put a professional email (firstname.lastname@…) at the top.");
  if (!contact.phone) add("no-phone", "medium", "No phone number found.", "Add your phone number at the top so recruiters can call you.");
  if (!contact.github) add("no-github", "medium", "No GitHub profile link.", "Add github.com/yourname — for tech roles, recruiters open it.");
  if (!contact.linkedin) add("no-linkedin", "low", "No LinkedIn profile link.", "Add linkedin.com/in/yourname.");
  if (words > ONE_PAGE_WORDS * 1.35) add("too-long", "medium", `About ${words} words — likely more than one page.`, "Freshers should keep to one page. Cut school details and old activities first.");
  if (bulletLines.length && verbBullets / bulletLines.length < 0.6) add("verbs", "medium", `${bulletLines.length - verbBullets} of ${bulletLines.length} bullets don't start with an action verb.`, "Start each bullet with a verb like Built, Developed, Designed, Improved.");
  if (bulletLines.length && numberBullets / bulletLines.length < 0.3) add("numbers", "medium", `Only ${numberBullets} of ${bulletLines.length} bullets show a number or result.`, "Add honest numbers: users, % faster, number of features, marks, team size.");
  if (!bulletLines.length && words >= 120) add("no-bullets", "medium", "No bullet points found.", "Use short bullet points under each project and experience — they're easier to scan.");
  if (/(^|\n|\s)I\s+(am|have|was|did|worked|built|developed)\b/.test(text)) add("first-person", "low", "Written in first person (\"I am…\").", "Drop \"I\": write \"Built a…\" instead of \"I built a…\".");
  if (/\b(photo|date of birth|dob|marital status|father'?s name|religion|nationality)\b/i.test(text)) add("personal", "low", "Contains personal details (date of birth, photo, family…).", "Remove them: they aren't needed and can cause bias.");
  if (roleKeywords.length && matched.length / roleKeywords.length < 0.4) add("keywords", "high", `Only ${matched.length} of ${roleKeywords.length} key words for your role were found.`, `Add the ones you truly know: ${missing.slice(0, 5).join(", ")}.`);

  // Score: same spirit as the resume builder's ATS check.
  const part = (ok: number, w: number) => Math.max(0, Math.min(1, ok)) * w;
  const score = Math.round(
    part(1 - missingSections.length / MUST_HAVE.length, 25) +
    part(roleKeywords.length ? matched.length / roleKeywords.length / 0.7 : 1, 25) +
    part(bulletLines.length ? verbBullets / bulletLines.length / 0.8 : 0, 15) +
    part(bulletLines.length ? numberBullets / bulletLines.length / 0.5 : 0, 15) +
    part((contact.email ? 0.5 : 0) + (contact.phone ? 0.25 : 0) + (contact.github ? 0.25 : 0), 10) +
    part(words >= 120 && words <= ONE_PAGE_WORDS * 1.35 ? 1 : 0.3, 10),
  );
  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
  issues.sort((a, b) => order[a.severity] - order[b.severity]);
  return { words, sections, missingSections, contact, bullets: bulletLines.length, verbBullets, numberBullets, weakBullets, skills, keywords: { matched, missing }, issues, score };
}
