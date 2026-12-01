/**
 * Open ChatGPT, Claude or Gemini with the prompt. The prompt is always copied first.
 * ChatGPT and Claude accept the prompt in the link (pre-filled); Gemini needs a paste.
 * Very long prompts are never put in the link (long links can fail to open) — paste instead.
 */
export const MAX_PREFILL = 1800;

export type AiLink = { name: "ChatGPT" | "Claude" | "Gemini"; url: string; prefilled: boolean };

export function aiLinks(prompt: string): AiLink[] {
  const q = encodeURIComponent(prompt);
  const fits = q.length <= MAX_PREFILL;
  return [
    { name: "ChatGPT", url: fits ? `https://chatgpt.com/?q=${q}` : "https://chatgpt.com/", prefilled: fits },
    { name: "Claude", url: fits ? `https://claude.ai/new?q=${q}` : "https://claude.ai/new", prefilled: fits },
    { name: "Gemini", url: "https://gemini.google.com/app", prefilled: false },
  ];
}
