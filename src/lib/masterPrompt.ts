/** Builds the AI mentor "Master Prompt" from plain profile data. Pure and tested. */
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
};
export type MPSection = { id: SectionId; title: string; body: string };
export type SectionId = "about" | "thinking" | "goal" | "know" | "dontknow" | "next" | "progress" | "job" | "need";
export type MPOptions = { includeContact: boolean };

const list = (xs: string[], none = "none yet") => (xs.length ? xs.join(", ") : none);
const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? "";
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

function about(i: MPInput, o: MPOptions) {
  const l = [
    `- First name: ${firstName(i.name) || "Student"}`,
    `- Year of study: ${i.year ?? "not set"}`,
    `- Hours I can study per day: ${i.hours ?? "not set"}`,
    `- Target plan length: ${i.days ? `${i.days} days` : "not set"}`,
    `- Video languages (ranked): ${i.videoLanguages.length ? i.videoLanguages.map((v, k) => `${k + 1}. ${v}`).join(", ") : "English"}`,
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
    t.tasters.length ? `- Taster tasks: ${t.tasters.map((x) => `${x.name} — ${x.feedback}`).join("; ")}` : "- Taster tasks: not tried",
  ].join("\n");
}
function goal(g: NonNullable<MPInput["goal"]>) {
  const l = [`- 1st role: ${g.first}`];
  if (g.second) l.push(`- 2nd role: ${g.second}`);
  l.push(`- Learning mode: ${g.mode}${g.mode === "Blend" && g.split ? ` (${g.split}% / ${100 - g.split}%)` : ""}`);
  if (g.overlap !== undefined && g.second) l.push(`- Skill overlap between my roles: ${g.overlap}%`);
  if (g.top3.length) l.push(`- Role-finder top 3: ${g.top3.map((r) => `${r.name} (${r.match}%)`).join(", ")}`);
  return l.join("\n");
}
function know(i: MPInput) {
  const l: string[] = [];
  if (i.skillsComfortable.length) l.push(`- Comfortable: ${i.skillsComfortable.join(", ")}`);
  if (i.skillsBasics.length) l.push(`- Basics: ${i.skillsBasics.join(", ")}`);
  if (i.langsKnown.length) l.push(`- Programming languages I know: ${i.langsKnown.join(", ")}`);
  if (i.langsToLearn.length) l.push(`- Programming languages I want to learn (ranked): ${i.langsToLearn.join(", ")}`);
  return l.join("\n");
}
function progress(p: MPInput["progress"]) {
  return [
    `- Days done: ${p.daysDone} of ${p.totalDays} (${pct(p.daysDone, p.totalDays)}%)`,
    `- Streak: ${p.streak} days · Level: ${p.level} · XP: ${p.xp}`,
    `- Completed topics: ${list(p.completed)}`,
    `- Mastered topics: ${list(p.mastered)}`,
    `- Weak topics: ${list(p.weak)}`,
    `- Quiz average: ${p.quizAvg === null ? "no quizzes yet" : `${p.quizAvg}/5`}`,
    `- Projects done: ${p.projectsDone}`,
    `- Badges earned: ${list(p.badges)}`,
  ].join("\n");
}
function job(j: MPInput["job"]) {
  const done = j.checklist.filter((c) => c.done).length;
  return [
    `- Job readiness: ${j.readiness}%`,
    `- Checklist: ${done}/${j.checklist.length} done${j.checklist.length ? ` — still to do: ${list(j.checklist.filter((c) => !c.done).map((c) => c.title), "nothing")}` : ""}`,
    `- Resume score: ${j.resumeScore === null ? "resume not started" : `${j.resumeScore}/100`}`,
    `- Interview questions practiced: ${j.practiced}`,
    `- Mock interviews: ${j.mocks.length ? j.mocks.map((s) => `${s}%`).join(", ") : "none yet"}`,
    `- Aptitude accuracy: ${j.aptitude.map((a) => `${a.track} ${a.accuracy === null ? "not tried" : `${a.accuracy}%`}`).join(", ")}`,
    `- Coding problems solved: ${j.codingSolved}`,
    `- Applications: ${j.apps.map((a) => `${a.stage} ${a.count}`).join(", ")}`,
  ].join("\n");
}
function need(i: MPInput) {
  const role = i.goal?.first ?? "my chosen role";
  const langs = i.videoLanguages.slice(0, 2);
  return [
    `Act as my career mentor, focusing on my 1st role: ${role}.`,
    "1. Skip what I already know (see above).",
    "2. Start from my weak topics, then my next priorities.",
    `3. Give me a daily plan that fits ${i.hours ?? "my"} hours a day, with one practice task each day.`,
    "4. Explain simply, with real examples.",
    `5. When I ask, explain in ${langs.length ? langs.join(" or ") : "my preferred language"}.`,
    `6. Suggest highly viewed YouTube search terms in ${langs.length ? langs.join(" and ") : "my languages"}.`,
    "7. Give me a weekly revision quiz on my weak topics.",
    "8. Guide my remaining projects step by step.",
    `9. Help me improve my resume and run mock interviews for ${role}.`,
    "10. Help me with my weak aptitude areas.",
    ...(i.goal?.second ? [`11. Tell me honestly if my 2nd role (${i.goal.second}) suits me better.`] : []),
    "Before you start, ask me up to 3 clarifying questions.",
  ].join("\n");
}

export function masterSections(i: MPInput, o: MPOptions): MPSection[] {
  const s: MPSection[] = [{ id: "about", title: "ABOUT ME", body: about(i, o) }];
  if (i.thinking) s.push({ id: "thinking", title: "MY THINKING TYPE", body: thinking(i.thinking) });
  if (i.goal) s.push({ id: "goal", title: "MY CAREER GOAL", body: goal(i.goal) });
  const k = know(i);
  if (k) s.push({ id: "know", title: "WHAT I ALREADY KNOW", body: k });
  if (i.notStarted.length) s.push({ id: "dontknow", title: "WHAT I DON'T KNOW YET", body: `- Skills my roles need that I haven't started: ${i.notStarted.join(", ")}` });
  if (i.next.length) s.push({ id: "next", title: "WHAT I SHOULD LEARN NEXT", body: i.next.slice(0, 5).map((n, k2) => `${k2 + 1}. ${n}`).join("\n") });
  s.push({ id: "progress", title: "MY PROGRESS", body: progress(i.progress) });
  s.push({ id: "job", title: "MY JOB READINESS", body: job(i.job) });
  s.push({ id: "need", title: "WHAT I NEED FROM YOU", body: need(i) });
  return s;
}
export const sectionsToText = (s: MPSection[], heading = "MY LEARNING PROFILE (from PathFinder)") => [`# ${heading}`, ...s.map((x) => `## ${x.title}\n${x.body}`)].join("\n\n");
export const countWords = (t: string) => t.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;

export function buildMasterPrompt(i: MPInput, o: MPOptions) {
  const sections = masterSections(i, o);
  const text = sectionsToText(sections);
  return { sections, text, words: countWords(text) };
}

export type QuickId = "week" | "weak" | "resume" | "mock" | "switch" | "aptitude" | "project" | "checkin";
export const QUICK_PROMPTS: { id: QuickId; label: string }[] = [
  { id: "week", label: "Plan my next 7 days" }, { id: "weak", label: "Explain my weak topics" }, { id: "resume", label: "Build my resume" },
  { id: "mock", label: "Mock interview for my role" }, { id: "switch", label: "Should I switch roles?" }, { id: "aptitude", label: "Fix my aptitude weak areas" },
  { id: "project", label: "Review my project idea" }, { id: "checkin", label: "Weekly check-in" },
];

function ask(id: QuickId, i: MPInput) {
  const role = i.goal?.first ?? "my chosen role";
  switch (id) {
    case "week": return `Plan my next 7 days for ${role}. Fit ${i.hours ?? "my"} hours a day, start with my weak topics, add one practice task per day, and end the week with a short revision quiz.`;
    case "weak": return `Explain each of my weak topics (${list(i.progress.weak, "ask me which ones")}) in simple words with a real-life example, then give me 3 quick questions on each.`;
    case "resume": return `Help me write a one-page ATS-friendly resume for ${role}. Use my projects and skills, write bullets as action verb + what + tech + result, and tell me which keywords I'm missing.`;
    case "mock": return `Run a mock interview for a fresher ${role} role in India. Ask one question at a time (fundamentals, practical, then HR), wait for my answer, then score it out of 10 and show a better answer.`;
    case "switch": return `Based on my thinking type, my progress and my two roles, tell me honestly whether I should stay with ${role} or switch${i.goal?.second ? ` to ${i.goal.second}` : ""}. Give reasons for and against.`;
    case "aptitude": return "Look at my aptitude accuracy per track. Teach me the shortcut methods for my weakest track and give me 10 practice questions with step-by-step solutions.";
    case "project": return `I will describe a project idea for ${role}. Review it: is it right for my level, what features to build first, which free tools to use, and how to deploy it. Ask me for the idea first.`;
    case "checkin": return "This is my weekly check-in. Summarise my progress this week from the data above, give me honest feedback on what's going well and what isn't, and plan next week.";
  }
}

/** A shorter focused prompt with the same context (about, goal, progress). */
export function buildQuickPrompt(id: QuickId, i: MPInput, o: MPOptions) {
  const all = masterSections(i, o);
  const keep: SectionId[] = id === "checkin" || id === "aptitude" || id === "resume" ? ["about", "goal", "know", "progress", "job"] : id === "switch" ? ["about", "thinking", "goal", "progress"] : ["about", "goal", "know", "progress"];
  const ctx = all.filter((s) => keep.includes(s.id));
  return `${sectionsToText(ctx, "MY CONTEXT (from PathFinder)")}\n\n## WHAT I NEED\n${ask(id, i)}`;
}
