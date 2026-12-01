/**
 * Strict day rules (pure, unit-tested).
 *  - Each step gives XP ONCE, the first time it is really completed. Un-ticking never removes or re-adds XP.
 *  - A day completes only when every step of that day is done. No XP is paid for steps that were not done.
 *  - The practice step completes only when real work is submitted (never a plain tick).
 */
export const MIN_SUBMISSION = 20;
export const MAX_SUBMISSION = 4000;

/** Steps that a student may tick directly (video opened, quiz passed, project steps). */
export const TICKABLE = new Set(["video", "quiz", "plan", "build", "share"]);

/** Should a tick be allowed? practice is never a plain tick. */
export function canTick(task: string): boolean {
  return TICKABLE.has(task);
}

/** XP to give for completing a step now. awardedBefore = steps that already gave XP on this day. */
export function stepXp(awardedBefore: string[], task: string, amount: number): { award: boolean; xp: number } {
  if (awardedBefore.includes(task)) return { award: false, xp: 0 };
  return { award: true, xp: amount };
}

/** A day can complete only when every required step is done. */
export function dayReady(requiredIds: string[], doneIds: string[]): boolean {
  return requiredIds.length > 0 && requiredIds.every((id) => doneIds.includes(id));
}

/** Practice work must be a real answer or code, not a few characters. */
export function checkSubmission(text: string): { ok: true; text: string } | { ok: false; reason: string } {
  const t = text.replace(/\r\n/g, "\n").trim();
  if (t.length < MIN_SUBMISSION) return { ok: false, reason: `Write at least ${MIN_SUBMISSION} characters: your answer or your code.` };
  if (t.length > MAX_SUBMISSION) return { ok: false, reason: `Keep it under ${MAX_SUBMISSION} characters.` };
  return { ok: true, text: t };
}

/** Testing switches (Admin). Missing settings = everything open while we test. */
export type Testing = { careerOpen: boolean; promptsOpen: boolean };
export const DEFAULT_TESTING: Testing = { careerOpen: true, promptsOpen: true };
export const careerUnlocked = (planUnlocked: boolean, t: Testing) => planUnlocked || t.careerOpen;
