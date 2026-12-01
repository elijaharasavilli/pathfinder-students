/**
 * Practice prompt for ChatGPT / Gemini / Claude. Guides with hints, never gives the full answer.
 * Contains the day's task and the student's level and language, and never personal contact details.
 */
export type PracticeInput = { task: string; topic: string; skill: string; roleName?: string; language?: string; stage?: string };

const clean = (s: string | undefined, n: number) => (s ?? "").replace(/[\r\n<>]/g, " ").replace(/\S+@\S+/g, "").replace(/\+?\d[\d\s-]{7,}\d/g, "").trim().slice(0, n);

export function practicePrompt(i: PracticeInput): string {
  const lang = clean(i.language, 30) || "English";
  const role = clean(i.roleName, 60);
  const stage = clean(i.stage, 40);
  return [
    `I am a beginner learning ${clean(i.skill, 60) || "this skill"}${role ? ` for a career as a ${role}` : ""}.`,
    stage ? `My level: ${stage}.` : "",
    `Today's topic: ${clean(i.topic, 100)}.`,
    `My practice task: ${clean(i.task, 400)}`,
    "",
    "Please help me do this task step by step:",
    "- Do NOT give me the full answer or the full code. Give hints first, one step at a time.",
    "- Start by asking me what I understand, or give me the first small hint.",
    "- When I paste my code or answer, check it and tell me exactly what to fix, one thing at a time.",
    "- Explain each idea in very simple words with one small example that is different from my task.",
    `- Reply in ${lang}. Keep technical words (like function, list, loop) in English.`,
    "- If I ask for the answer directly, give a hint instead and ask me to try once more.",
  ].filter((l, idx, arr) => !(l === "" && arr[idx - 1] === "")).join("\n");
}
