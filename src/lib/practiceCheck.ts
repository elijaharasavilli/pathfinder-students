/**
 * Level 1 practice verification: instant, free, on the phone. Pure and unit-tested.
 * Blocks only clear problems (so honest students are never wrongly stopped):
 *  - the exact names the task asks for are missing (e.g. "is_prime")
 *  - a coding task with no code in it at all
 *  - the same work as an earlier day
 * Softer hints (e.g. "the task mentions a for loop") are shown as tips, not blocks.
 */

/** Skills whose practice is code, and what code in that language usually looks like. */
const CODE_SIGNS: Record<string, RegExp> = {
  python: /\b(def|print|import|for|while|if|return|class|in)\b|[=:]\s*$|^\s{2,}\S/m,
  js: /\b(function|const|let|var|return|console|=>|document|if|for)\b|[{};]/,
  react: /\b(function|const|return|useState|useEffect|props|export|import)\b|<\w+/,
  nodejs: /\b(require|import|express|app\.|const|function|=>|module)\b/,
  html: /<\/?[a-z][\w-]*[^>]*>/i,
  css: /[.#]?[\w-]+\s*\{[^}]*:[^}]*\}/,
  java: /\b(class|public|static|void|int|String|System\.out|return|new)\b|[{};]/,
  c: /\b(int|printf|scanf|return|include|void|char|for|while)\b|[{};]/,
  cpp: /\b(int|cout|cin|return|include|void|class|std|vector)\b|[{};]/,
  sql: /\b(select|insert|update|delete|create|from|where|join|group\s+by)\b/i,
  oop: /\b(class|def|public|private|self|this|new|extends|implements)\b/,
  dsa: /\b(def|function|for|while|return|int|class|if)\b|[{};]/,
  shell: /(^|\n)\s*(#!|echo|ls|cd|grep|for|if|chmod|\$\w+)/,
  apis: /\b(fetch|get|post|json|http|status|request|response|axios|api)\b/i,
  agents: /\b(def|import|client|messages|prompt|model|json|tool|function|const)\b/i,
};

export const isCodeSkill = (skillId: string) => skillId in CODE_SIGNS;

/**
 * Names a task explicitly asks for, as groups of alternatives: "is_prime(n)" → [["is_prime"]],
 * "get_weather or search_notes" → [["get_weather", "search_notes"]] (either one is enough).
 * Plain words count only when the bracket follows directly (area(), not "snippets (single…"),
 * and all-capital words like API are never required.
 */
export function requiredNames(task: string): string[][] {
  const isCodeName = (n: string) => /_/.test(n) || /^[a-z]+[A-Z]/.test(n);
  const found = new Set<string>();
  for (const m of task.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\(/g)) {
    const n = m[1]!;
    if (!/^[A-Z0-9_]+$/.test(n) && !/^(a|an|the|and|or|of|e|i|eg|ie)$/i.test(n)) found.add(n);
  }
  for (const m of task.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\b/g)) if (isCodeName(m[1]!)) found.add(m[1]!);
  const groups: string[][] = [];
  const used = new Set<string>();
  for (const m of task.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*(?:\([^)]*\))?\s+or\s+([A-Za-z_][A-Za-z0-9_]*)/g)) {
    const [x, y] = [m[1]!, m[2]!];
    if (found.has(x) && found.has(y)) { groups.push([x, y]); used.add(x); used.add(y); }
  }
  for (const n of found) if (!used.has(n)) groups.push([n]);
  return groups;
}

const TIP_WORDS: [RegExp, string, RegExp][] = [
  [/\bfor\s+loop\b/i, "a for loop", /\bfor\b/],
  [/\bwhile\s+loop\b/i, "a while loop", /\bwhile\b/],
  [/\bfunction\b/i, "a function", /\b(def|function|=>|\w+\s*\([^)]*\)\s*\{)/],
  [/\bclass\b/i, "a class", /\bclass\b/],
  [/\bdictionar(y|ies)\b/i, "a dictionary", /\{[^}]*:[^}]*\}|\bdict\(/],
];

const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

export type PracticeCheck = { ok: boolean; problems: string[]; tips: string[] };

export function checkPractice(i: { task: string; skillId: string; text: string; earlier: string[] }): PracticeCheck {
  const problems: string[] = [];
  const tips: string[] = [];
  const text = i.text;
  if (i.earlier.some((e) => norm(e) === norm(text))) problems.push("This is the same work you submitted on an earlier day. Do today's task.");
  const code = isCodeSkill(i.skillId);
  if (code) {
    if (!CODE_SIGNS[i.skillId]!.test(text)) problems.push("This task needs code, but no code was found. Paste your code or upload your code file.");
    const missing = requiredNames(i.task).filter((g) => !g.some((n) => new RegExp(`\\b${n}\\b`).test(text)));
    if (missing.length) problems.push(`The task asks for ${missing.map((g) => g.map((n) => `"${n}"`).join(" or ")).join(", ")}, but your work doesn't include ${missing.length > 1 ? "them" : "it"}.`);
    for (const [ask, label, has] of TIP_WORDS) if (ask.test(i.task) && !has.test(text)) tips.push(`The task mentions ${label}. Check you used one.`);
  }
  return { ok: problems.length === 0, problems, tips };
}
