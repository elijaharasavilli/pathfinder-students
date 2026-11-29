/**
 * PathFinder's task prompts (besides the Master Prompt), written by hand.
 * Same recipe as masterPrompt.ts: role → the student's real data in tags →
 * step-by-step method → exact format → honesty rules. Pure and unit-tested.
 */
import { HONESTY_RULES, firstName, languageRule } from "./masterPrompt";
import type { ResumeAnalysis } from "./resumeAnalysis";
import type { ProjectAnalysis, ProjectSource } from "./projectAnalysis";

export type Learner = {
  name: string;
  year: string | null;
  hours: string | null;
  role: string; // 1st role name
  videoLanguages: string[]; // labels, ranked
  known: string[]; // skill names the student already knows
  weak: string[]; // weak topic titles
};

const rules = (l: Learner, extra: string[] = []) => ["## RULES", ...[...extra, ...HONESTY_RULES, languageRule(l.videoLanguages)].map((r) => `- ${r}`)].join("\n");
const me = (l: Learner) => [
  `- Name: ${firstName(l.name) || "Student"}, CSE ${l.year ?? "student"} in India`,
  `- Goal: fresher ${l.role}`,
  `- Study time: ${l.hours ? `${l.hours} hour(s)` : "about 2 hours"} per day`,
  `- Already know: ${l.known.length ? l.known.join(", ") : "only the basics"}`,
  `- Weak topics: ${l.weak.length ? l.weak.join(", ") : "none marked"}`,
].join("\n");

/* ---------- 1. "I'm stuck" on a topic ---------- */

export type StuckInput = { learner: Learner; topic: string; skill: string; why: string; task: string; day: number };

export function stuckPrompt(s: StuckInput): string {
  const lang = s.learner.videoLanguages[0] ?? "English";
  return [
    `You are a patient, encouraging tutor. I'm stuck on "${s.topic}" (${s.skill}) — Day ${s.day} of my ${s.learner.role} learning plan.`,
    "<me>", me(s.learner), "</me>",
    "<topic>",
    `- Topic: ${s.topic}`,
    `- Why it matters: ${s.why}`,
    `- Today's practice task: ${s.task}`,
    "</topic>",
    "## HOW TO HELP ME",
    "1. First ask ONE question: what exactly confuses me? (If I say \"everything\", start from zero.)",
    "2. Explain it with a simple everyday example from Indian life, then a tiny example (code under 12 lines with comments if it's technical).",
    "3. Connect it to something I already know (see <me>).",
    "4. Ask me 2 short check questions and wait for my answers.",
    "5. If I get one wrong, explain it a DIFFERENT way — don't repeat the same words.",
    "6. When I've got it, guide me through today's practice task with hints, not the full answer.",
    rules(s.learner, [`Keep each reply under 150 words.`, `If I ask, explain in ${lang} (keep technical words in English).`]),
  ].join("\n");
}

/* ---------- 2. Review an uploaded resume ---------- */

export type ResumeReviewInput = { learner: Learner; resumeText: string; analysis: ResumeAnalysis; jobDescription?: string };

export function resumeReviewPrompt(r: ResumeReviewInput): string {
  const a = r.analysis;
  const jd = r.jobDescription?.trim();
  return [
    `You are a senior tech recruiter in India who has screened thousands of fresher ${r.learner.role} resumes, both through ATS software and by hand. Review my resume and help me make it interview-winning.`,
    "<me>", me(r.learner), "</me>",
    "<pathfinder_checks>",
    `- ATS-style score: ${a.score}/100`,
    `- Sections found: ${a.sections.join(", ") || "none detected"}; missing: ${a.missingSections.join(", ") || "none"}`,
    `- Bullets: ${a.bullets} total, ${a.verbBullets} start with an action verb, ${a.numberBullets} show a number/result`,
    `- Role keywords present: ${a.keywords.matched.join(", ") || "none"}`,
    `- Role keywords missing: ${a.keywords.missing.join(", ") || "none"}`,
    ...a.issues.slice(0, 6).map((x) => `- Issue (${x.severity}): ${x.message}`),
    "</pathfinder_checks>",
    ...(jd ? ["<job_description>", jd, "</job_description>"] : []),
    "<my_resume>", r.resumeText.trim() || "(empty)", "</my_resume>",
    "## WHAT I NEED (in this order)",
    "1. First impression: what a recruiter notices in the first 6 seconds (2 lines).",
    `2. Scores out of 10, one line of reason each: ATS-readiness, impact of bullets, relevance to ${r.learner.role}${jd ? " and this job" : ""}, projects, formatting.`,
    "3. The 5 most important fixes, biggest impact first.",
    "4. Rewrite EVERY bullet as: action verb + what + tech + result. If a number would help but isn't in my resume, write [add number] — never invent one.",
    "5. The best section order for a fresher, and what to cut if it's longer than one page.",
    `6. The full improved resume in plain text: one page, single column, no tables, icons or photos${jd ? ", tailored to the job description" : ""}.`,
    "7. A short list \"Add only if true\": skills, keywords or achievements that would strengthen it.",
    rules(r.learner, ["Keep [email] and [phone] placeholders exactly as they are.", "Use only facts from <my_resume>. If something is unclear, ask me instead of guessing."]),
  ].join("\n");
}

/* ---------- 3. Review a project ---------- */

export type ProjectReviewInput = { learner: Learner; project: ProjectSource; analysis: ProjectAnalysis };

export function projectReviewPrompt(p: ProjectReviewInput): string {
  const { project: src, analysis: a } = p;
  const readme = src.readme.trim().slice(0, 4000);
  return [
    `You are a senior ${p.learner.role} engineer who interviews freshers at Indian tech companies. Review my project the way a hiring manager would, then mentor me to make it stand out.`,
    "<me>", me(p.learner), "</me>",
    "<project>",
    `- Name: ${src.name}`,
    ...(src.url ? [`- Repository: ${src.url}`] : []),
    `- Description: ${src.description || "(none)"}`,
    `- Languages: ${a.languages.length ? a.languages.map((l) => `${l.name} ${l.pct}%`).join(", ") : "not detected"}`,
    ...(src.topics.length ? [`- Topics: ${src.topics.join(", ")}`] : []),
    ...(src.homepage ? [`- Live demo: ${src.homepage}`] : []),
    `- PathFinder presentation checks (${a.score}/100): ${a.checks.map((c) => `${c.label} ${c.ok ? "✓" : "✗"}`).join("; ")}`,
    "</project>",
    readme ? `<readme>\n${readme}\n</readme>` : "<readme>(no README)</readme>",
    "## WHAT I NEED (in this order)",
    "1. What this project proves to an interviewer — and what it doesn't (3 lines each).",
    "2. Scores out of 10 with one reason each: real-world usefulness, technical depth, README/presentation, deployability.",
    `3. Top 5 improvements ranked by impact ÷ effort, each sized to fit ${p.learner.hours ? `${p.learner.hours} hour(s)` : "2 hours"} a day.`,
    "4. A better README outline (headings + what goes under each).",
    "5. Three resume bullets for this project: action verb + what + tech + result, with [add number] where I must fill in a real number.",
    "6. Five questions interviewers will ask about this project, with what a strong answer covers.",
    "7. One stretch feature that would make it stand out for a fresher.",
    rules(p.learner, ["You have NOT seen my code, only the details above. Don't assume code quality; ask me to paste a file if you need to judge it."]),
  ].join("\n");
}

/* ---------- 4. Check what I already know (to fast-track my plan) ---------- */

export function skillCheckPrompt(learner: Learner, skills: string[]): string {
  return [
    `You are a friendly technical examiner. My resume says I know: ${skills.join(", ")}. Before I skip these in my ${learner.role} plan, check my real level honestly.`,
    "<me>", me(learner), "</me>",
    "## HOW TO TEST ME",
    "1. For each skill, ask 3 questions one at a time: easy → medium → interview-level. Wait for my answer each time.",
    "2. Use short practical questions (\"what does this code print?\", \"how would you…?\"), not definitions.",
    "3. Don't give the answer until I've tried. Then explain briefly.",
    "## FORMAT AT THE END",
    "A table: Skill | My level (Strong / Basics / Not yet) | Evidence | Decision: Skip / Quick revision (1 day) / Learn properly.",
    rules(learner, ["Be strict: it's better for me to revise than to discover gaps in an interview."]),
  ].join("\n");
}
