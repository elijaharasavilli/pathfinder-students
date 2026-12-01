/**
 * Strict day rules (pure, unit-tested).
 *  - Each step gives XP ONCE, the first time it is really completed. Un-ticking never removes or re-adds XP.
 *  - A day completes only when every step of that day is done. No XP is paid for steps that were not done.
 *  - The practice step completes only when real work is submitted (never a plain tick).
 */
export const MIN_SUBMISSION = 20;
/** Per-day cap keeps each student's saved progress well under the online storage limit. */
export const MAX_SUBMISSION = 6000;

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
/** A long file is trimmed to the cap, with a note for the student. */
export function fitToCap(text: string): { text: string; trimmed: boolean } {
  const t = text.replace(/\r\n/g, "\n").trim();
  return t.length > MAX_SUBMISSION ? { text: t.slice(0, MAX_SUBMISSION), trimmed: true } : { text: t, trimmed: false };
}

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

/** Career Hub tile lock chip: hidden when testing/admin open it, when always open, or once the plan reaches its unlock point. */
export const tileLocked = (o: { open: boolean; always?: boolean; pct: number; unlockAt?: number }) =>
  !o.open && !o.always && o.pct < (o.unlockAt ?? 60);
