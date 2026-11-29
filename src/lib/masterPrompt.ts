/**
 * The Master Prompt and its quick prompts — written by hand for PathFinder.
 *
 * Every prompt follows the same recipe (it works in ChatGPT, Claude and Gemini):
 *  1. ROLE      — who the AI should be, for this student's exact role and level
 *  2. CONTEXT   — the student's real data inside <my_profile> tags (never generic)
 *  3. METHOD    — how to work with the student, step by step
 *  4. FORMAT    — exactly what the answer should look like
 *  5. GUARDRAILS— honesty: never invent experience, numbers or links; ask when unsure
 * Pure and unit-tested (test/masterPrompt.test.ts).
 */
import { trackOf } from "./flow";

/** "3rd year (B.Tech CSE, India)" or "Working professional (India)". */
export const stageText = (stage: string | null) => (!stage ? "not set" : trackOf(stage) === "open" ? `${stage} (India)` : `${stage} (B.Tech CSE, India)`);
export type MPUploads = {
  resume: { score: number; skills: string[]; missingKeywords: string[]; topIssues: string[] } | null;
  projects: { name: string; url: string | null; languages: string[]; score: number }[];
};
export type MPInput = {
  name: string; phone: string; email: string;
  year: string | null; hours: string | null; days: number | null;
  videoLanguages: string[];
  thinking: { primary: string; secondary: string; profile: { name: string; pct: number }[]; confidence: string; tasters: { name: string; feedback: string }[] } | null;
  goal: { first: string; second?: string | undefined; mode: string; split?: number | undefined; overlap?: number | undefined; top3: { name: string; match: number }[] } | null;
  skillsComfortable: string[]; skillsBasics: string[]; langsKnown: string[]; langsToLearn: string[];
  notStarted: string[]; next: string[];
  progress: { daysDone: number; totalDays: number; streak: number; level: string; xp: number; completed: string[]; mastered: string[]; weak: string[]; quizAvg: number | null; projectsDone: number; badges: string[] };
  job: { readiness: number; checklist: { title: string; done: boolean }[]; resumeScore: number | null; practiced: number; mocks: number[]; aptitude: { track: string; accuracy: number | null }[]; codingSolved: number; apps: { stage: string; count: number }[] };
  uploads?: MPUploads | null;
};
export type SectionId = "role" | "about" | "thinking" | "goal" | "know" | "dontknow" | "next" | "progress" | "job" | "uploads" | "need";
export type MPSection = { id: SectionId; title: string; body: string };
export type MPOptions = { includeContact: boolean };

const list = (xs: string[], none = "none yet") => (xs.length ? xs.join(", ") : none);
export const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? "";
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const roleOf = (i: MPInput) => i.goal?.first ?? "a software role";
const hoursOf = (i: MPInput) => (i.hours ? `${i.hours} hour${i.hours === "1" ? "" : "s"}` : "about 2 hours");

/** How the AI should handle language: explain in the student's language, keep tech words in English. */
export function languageRule(videoLanguages: string[]): string {
  const others = videoLanguages.filter((l) => l !== "English");
  return others.length
    ? `Write in simple English. If I write in ${others.join(" or ")}, or ask you to, explain in that language — but keep technical words (function, API, loop…) in English, because interviews use them.`
    : "Write in simple, friendly English. Short sentences, no jargon without a one-line explanation.";
}

/** Shared honesty rules used by every PathFinder prompt. */
export const HONESTY_RULES = [
  "Never invent facts about me: projects, marks, internships, numbers, certificates or skills. If you need something, ask me.",
  "Don't paste YouTube or website links from memory (they may be wrong). Give exact YouTube search terms instead.",
  "Prefer free resources. If something costs money, say so and give a free alternative.",
  "If my plan or goal looks unrealistic, tell me kindly and honestly, and suggest a better one.",
];

/* ---------- context sections (the student's real data) ---------- */

function about(i: MPInput, o: MPOptions) {
  const l = [
    `- First name: ${firstName(i.name) || "Student"}`,
    `- Current stage: ${stageText(i.year)}`,
    `- Study time: ${hoursOf(i)} per day`,
    `- Target plan length: ${i.days ? `${i.days} days` : "not set"}`,
    `- Preferred video languages (ranked): ${i.videoLanguages.length ? i.videoLanguages.map((v, k) => `${k + 1}. ${v}`).join(", ") : "English"}`,
  ];
  if (o.includeContact) {
    if (i.phone.trim()) l.push(`- Phone: ${i.phone.trim()}`);
    if (i.email.trim()) l.push(`- Email: ${i.email.trim()}`);
  }
  return l.join("\n");
}
function thinking(t: NonNullable<MPInput["thinking"]>) {
  return [
    `- Primary: ${t.primary}; secondary: ${t.secondary}`,
    `- Profile: ${t.profile.map((p) => `${p.name} ${p.pct}%`).join(", ")}`,
    `- Confidence in this result: ${t.confidence}`,
    t.tasters.length ? `- Taster tasks I tried: ${t.tasters.map((x) => `${x.name} — ${x.feedback}`).join("; ")}` : "- Taster tasks: not tried",
  ].join("\n");
}
function goal(g: NonNullable<MPInput["goal"]>) {
  const l = [`- 1st role (main goal): ${g.first}`];
  if (g.second) l.push(`- 2nd role (side interest): ${g.second}`);
  l.push(`- Learning mode: ${g.mode}${g.mode === "Blend" && g.split ? ` (${g.split}% ${g.first} / ${100 - g.split}% ${g.second ?? "2nd role"})` : ""}`);
  if (g.overlap !== undefined && g.second) l.push(`- Skill overlap between my roles: ${g.overlap}%`);
  if (g.top3.length) l.push(`- Role-finder top 3: ${g.top3.map((r) => `${r.name} (${r.match}%)`).join(", ")}`);
  return l.join("\n");
}
function know(i: MPInput) {
  const l: string[] = [];
  if (i.skillsComfortable.length) l.push(`- Comfortable: ${i.skillsComfortable.join(", ")}`);
  if (i.skillsBasics.length) l.push(`- Basics only: ${i.skillsBasics.join(", ")}`);
  if (i.langsKnown.length) l.push(`- Programming languages I know: ${i.langsKnown.join(", ")}`);
  if (i.langsToLearn.length) l.push(`- Languages I want to learn (ranked): ${i.langsToLearn.join(", ")}`);
  return l.join("\n");
}
function progress(p: MPInput["progress"]) {
  return [
    `- Plan: day ${p.daysDone} of ${p.totalDays} done (${pct(p.daysDone, p.totalDays)}%)`,
    `- Streak: ${p.streak} days · ${p.level} · ${p.xp} XP`,
    `- Completed topics: ${list(p.completed)}`,
    `- Mastered topics (quiz 4/5+): ${list(p.mastered)}`,
    `- Weak topics I marked: ${list(p.weak)}`,
    `- Topic quiz average: ${p.quizAvg === null ? "no quizzes yet" : `${p.quizAvg}/5`}`,
    `- Projects finished: ${p.projectsDone}`,
    `- Badges: ${list(p.badges)}`,
  ].join("\n");
}
function job(j: MPInput["job"]) {
  const done = j.checklist.filter((c) => c.done).length;
  return [
    `- Job readiness score: ${j.readiness}%`,
    `- Job checklist: ${done}/${j.checklist.length} done${j.checklist.length ? `; still to do: ${list(j.checklist.filter((c) => !c.done).map((c) => c.title), "nothing")}` : ""}`,
    `- Resume score (PathFinder ATS check): ${j.resumeScore === null ? "resume not started" : `${j.resumeScore}/100`}`,
    `- Interview questions practiced: ${j.practiced}`,
    `- Mock interview scores: ${j.mocks.length ? j.mocks.map((s) => `${s}%`).join(", ") : "none yet"}`,
    `- Aptitude accuracy: ${j.aptitude.map((a) => `${a.track} ${a.accuracy === null ? "not tried" : `${a.accuracy}%`}`).join(", ")}`,
    `- Coding problems solved: ${j.codingSolved}`,
    `- Job applications: ${j.apps.map((a) => `${a.stage} ${a.count}`).join(", ")}`,
  ].join("\n");
}
function uploads(u: MPUploads) {
  const l: string[] = [];
  if (u.resume) {
    l.push(`- My uploaded resume scored ${u.resume.score}/100 in PathFinder's ATS check.`);
    if (u.resume.skills.length) l.push(`- Skills my resume mentions: ${u.resume.skills.join(", ")}`);
    if (u.resume.missingKeywords.length) l.push(`- Role keywords missing from my resume: ${u.resume.missingKeywords.join(", ")}`);
    if (u.resume.topIssues.length) l.push(`- Biggest resume problems: ${u.resume.topIssues.join("; ")}`);
  }
  for (const p of u.projects) l.push(`- Project "${p.name}"${p.url ? ` (${p.url})` : ""}: ${p.languages.length ? p.languages.join(", ") : "tech not listed"}; presentation score ${p.score}/100`);
  return l.join("\n");
}

/* ---------- instructions ---------- */

function roleText(i: MPInput) {
  const name = firstName(i.name) || "a student";
  return [
    `You are my personal career mentor and tutor. Your job: get me (${name}) job-ready as a fresher ${roleOf(i)} in India, as fast as is realistic, without skipping the fundamentals interviewers test.`,
    "You are experienced, honest and patient. You know how Indian hiring works: service and product companies, campus and off-campus drives, and the usual rounds (online aptitude test, coding, technical interview, HR).",
    "Everything you need to know about me is inside <my_profile> below. It was generated by the PathFinder app from my real progress.",
  ].join("\n");
}

function needText(i: MPInput) {
  const role = roleOf(i);
  const langs = i.videoLanguages.length ? i.videoLanguages.slice(0, 2).join(" and ") : "English";
  const second = i.goal?.second;
  return [
    "HOW TO WORK WITH ME",
    `1. Start from where I am: skip what I already know, begin with my weak topics, then my next topics.`,
    `2. Fit everything into ${hoursOf(i)} a day. If something won't fit, tell me what to drop.`,
    "3. Teach one small step at a time. End every reply with ONE clear next action for me.",
    "4. Explain with a simple real-life example first, then a tiny code example (when the topic is technical), then 2 quick check questions. Wait for my answers before moving on.",
    `5. For videos, give me exact YouTube search terms in ${langs}.`,
    `6. Keep everything focused on ${role}${second ? `; give ${second} only its share of time` : ""}.`,
    ...HONESTY_RULES.map((r, k) => `${k + 7}. ${r}`),
    `${HONESTY_RULES.length + 7}. ${languageRule(i.videoLanguages)}`,
    "",
    "YOUR FIRST REPLY",
    "- In 3 lines: where I stand, my biggest strength, my biggest gap.",
    "- Then ask me at most 3 short questions about anything important that's missing. Wait for my answers.",
    `- After I answer: give me a 7-day plan as a table (Day | Topic | Practice task | Minutes), starting with my weak topics.`,
    "",
    "COMMANDS I CAN USE ANY TIME",
    `- "quiz me" → 5 questions on my weak topics, one at a time, with feedback after each.`,
    `- "explain <topic>" → simple explanation + example + 2 check questions.`,
    `- "review my code" → I paste code; you point out bugs, bad habits and one improvement, without rewriting everything.`,
    `- "mock interview" → a ${role} fresher interview, one question at a time, score out of 10 with a better answer.`,
    `- "check-in" → honest weekly review of my progress and next week's plan.`,
    `- "resume" → help me improve my resume (never invent anything).`,
    ...(second ? [`- "switch?" → honestly compare ${role} and ${second} for me, using my data.`] : []),
  ].join("\n");
}

export function masterSections(i: MPInput, o: MPOptions): MPSection[] {
  const s: MPSection[] = [{ id: "role", title: "YOUR ROLE", body: roleText(i) }];
  s.push({ id: "about", title: "ABOUT ME", body: about(i, o) });
  if (i.thinking) s.push({ id: "thinking", title: "MY THINKING TYPE", body: thinking(i.thinking) });
  if (i.goal) s.push({ id: "goal", title: "MY CAREER GOAL", body: goal(i.goal) });
  const k = know(i);
  if (k) s.push({ id: "know", title: "WHAT I ALREADY KNOW", body: k });
  if (i.notStarted.length) s.push({ id: "dontknow", title: "WHAT I DON'T KNOW YET", body: `- Skills my roles need that I haven't started: ${i.notStarted.join(", ")}` });
  if (i.next.length) s.push({ id: "next", title: "WHAT I SHOULD LEARN NEXT", body: i.next.slice(0, 5).map((n, k2) => `${k2 + 1}. ${n}`).join("\n") });
  s.push({ id: "progress", title: "MY PROGRESS", body: progress(i.progress) });
  s.push({ id: "job", title: "MY JOB READINESS", body: job(i.job) });
  if (i.uploads && (i.uploads.resume || i.uploads.projects.length)) s.push({ id: "uploads", title: "MY RESUME & PROJECTS (checked by PathFinder)", body: uploads(i.uploads) });
  s.push({ id: "need", title: "WHAT I NEED FROM YOU", body: needText(i) });
  return s;
}

/** Instructions outside the tags, the student's data inside <my_profile>. */
export function sectionsToText(s: MPSection[], heading = "MY PATHFINDER MENTOR BRIEF") {
  const role = s.filter((x) => x.id === "role");
  const data = s.filter((x) => x.id !== "role" && x.id !== "need");
  const need = s.filter((x) => x.id === "need");
  return [
    `# ${heading}`,
    ...role.map((x) => x.body),
    "<my_profile>",
    ...data.map((x) => `## ${x.title}\n${x.body}`),
    "</my_profile>",
    ...need.map((x) => x.body),
  ].join("\n\n");
}
export const countWords = (t: string) => t.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;

export function buildMasterPrompt(i: MPInput, o: MPOptions) {
  const sections = masterSections(i, o);
  const text = sectionsToText(sections);
  return { sections, text, words: countWords(text) };
}

/* ---------- quick prompts: one focused job each ---------- */

export type QuickId = "week" | "weak" | "resume" | "mock" | "switch" | "aptitude" | "project" | "checkin";
export const QUICK_PROMPTS: { id: QuickId; label: string }[] = [
  { id: "week", label: "Plan my next 7 days" }, { id: "weak", label: "Explain my weak topics" }, { id: "resume", label: "Build my resume" },
  { id: "mock", label: "Mock interview for my role" }, { id: "switch", label: "Should I switch roles?" }, { id: "aptitude", label: "Fix my aptitude weak areas" },
  { id: "project", label: "Review my project idea" }, { id: "checkin", label: "Weekly check-in" },
];

type Quick = { role: string; task: string[]; format: string[]; keep: SectionId[] };

function quick(id: QuickId, i: MPInput): Quick {
  const role = roleOf(i);
  const h = hoursOf(i);
  const weak = i.progress.weak;
  const weakestApt = [...i.job.aptitude].filter((a) => a.accuracy !== null).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))[0];
  switch (id) {
    case "week": return {
      role: `You are my study coach for becoming a fresher ${role}.`,
      task: [`Plan my next 7 days using my data below.`, `Each day must fit ${h}. Start with my weak topics (${list(weak, "none marked")}), then my next topics.`, "Day 7 is a revision + mini-test day. Include one hands-on practice task every day."],
      format: ["A table: Day | Topic | What to do | Practice task | Minutes", "Under it: 3 YouTube search terms for the hardest day, in my languages.", "End with: 'Reply DONE <day> after each day and I'll adjust.'"],
      keep: ["about", "goal", "know", "next", "progress"],
    };
    case "weak": return {
      role: `You are a patient tutor who explains ${role} topics to beginners using everyday Indian examples.`,
      task: weak.length ? [`Teach me my weak topics one at a time: ${weak.join(", ")}.`, "For each: a 3-line simple explanation, a real-life analogy, a tiny example, the common beginner mistake, then 2 check questions.", "Wait for my answers before the next topic. If I'm wrong, explain it a different way."] : ["I haven't marked weak topics yet. Ask me which topic confuses me most, then teach it as described below."],
      format: ["Short replies (under 200 words each).", "Code examples under 15 lines, with comments."],
      keep: ["about", "goal", "know", "progress"],
    };
    case "resume": return {
      role: `You are a resume coach who screens fresher ${role} resumes for Indian companies.`,
      task: ["Help me build a one-page, single-column, ATS-friendly resume from my data below.", "Ask me for my education details and project descriptions first (one short message).", "Write every bullet as: action verb + what I built + tech + result. Where I don't have a real number, write [add number] instead of inventing one."],
      format: ["Sections in this order: Header, Summary (2 lines), Skills, Projects, Education, Certifications, Achievements.", "Plain text only (no tables or columns), then a list of 5 keywords I should add only if true."],
      keep: ["about", "goal", "know", "progress", "job", "uploads"],
    };
    case "mock": return {
      role: `You are an interviewer at an Indian tech company hiring a fresher ${role}.`,
      task: ["Run a realistic mock interview: 3 fundamentals, 3 practical/scenario, 1 project question, 1 HR question.", "Ask ONE question, then wait for my answer.", "After each answer: score out of 10, what was good, what was missing, and a model answer in 4–6 lines.", `Pitch the difficulty to my progress (${pct(i.progress.daysDone, i.progress.totalDays)}% of my plan done).`],
      format: ["At the end: overall score, my top 3 strengths, top 3 things to practice, and which topics to revise."],
      keep: ["about", "goal", "know", "progress", "uploads"],
    };
    case "switch": return {
      role: "You are an honest career counsellor for CSE students in India. You care about what fits me, not what sounds impressive.",
      task: [`Decide with me whether to stay with ${role}${i.goal?.second ? ` or switch to ${i.goal.second}` : " or switch to another role"}.`, "Use my thinking type, taster-task feedback, quiz scores, progress and skills.", "If the data isn't enough, ask me up to 3 questions first."],
      format: ["A table comparing the roles: fit with my thinking type, skills I already have, days to job-ready, fresher job market in India.", "Then a clear recommendation in 3 lines, and one 2-day experiment I can do to confirm it."],
      keep: ["about", "thinking", "goal", "know", "progress"],
    };
    case "aptitude": return {
      role: "You are an aptitude trainer for Indian campus placements (TCS NQT, Infosys, Wipro, Accenture-style tests).",
      task: [weakestApt ? `My weakest track is ${weakestApt.track} (${weakestApt.accuracy}%). Start there.` : "I haven't tried aptitude sets yet. First give me a 6-question diagnostic (2 quant, 2 logical, 2 verbal), then focus on my weakest.", "Teach the 2–3 most-tested question types with shortcut methods.", "Then give 10 practice questions one at a time; after each answer show the fastest method."],
      format: ["Keep explanations to 5 lines + one worked example each.", "Finish with a 15-minute daily practice routine."],
      keep: ["about", "goal", "job"],
    };
    case "project": return {
      role: `You are a senior ${role} engineer who mentors freshers and reviews their projects like a hiring manager.`,
      task: ["First, ask me to describe my project idea (or paste my README).", `Then review it for my level: is it impressive enough for a fresher ${role}? What would make it stand out?`, `Plan the build in milestones that fit ${h} a day, using free tools, and include how to deploy it for free.`],
      format: ["Verdict (2 lines) → Feature list (must-have / nice-to-have) → Milestone table (Milestone | What to build | Days) → Deployment steps → 3 resume bullets with [add number] placeholders."],
      keep: ["about", "goal", "know", "progress", "uploads"],
    };
    case "checkin": return {
      role: "You are my accountability coach. Supportive, but honest — you don't just praise.",
      task: ["Review my week using the data below: plan progress, streak, quiz scores, weak topics and job readiness.", "Tell me what went well, what didn't, and the one habit to fix next week.", `Plan next week to fit ${h}.`],
      format: ["Scorecard (Plan / Consistency / Understanding / Job prep, each out of 10 with one reason) → Next week's table (Day | Focus | Minutes) → One sentence of honest motivation."],
      keep: ["about", "goal", "know", "progress", "job"],
    };
  }
}

/** A focused prompt with only the context that job needs. */
export function buildQuickPrompt(id: QuickId, i: MPInput, o: MPOptions) {
  const q = quick(id, i);
  const all = masterSections(i, o);
  const ctx = all.filter((s) => q.keep.includes(s.id));
  return [
    q.role,
    "<my_profile>",
    ...ctx.map((s) => `## ${s.title}\n${s.body}`),
    "</my_profile>",
    "## WHAT I NEED",
    ...q.task.map((t) => `- ${t}`),
    "## FORMAT",
    ...q.format.map((t) => `- ${t}`),
    "## RULES",
    ...[...HONESTY_RULES, languageRule(i.videoLanguages)].map((t) => `- ${t}`),
  ].join("\n");
}
