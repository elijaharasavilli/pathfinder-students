/**
 * Strict day rules (pure, unit-tested).
 *  - Each step gives XP ONCE, the first time it is really completed. Un-ticking never removes or re-adds XP.
 *  - A day completes only when every step of that day is done. No XP is paid for steps that were not done.
 *  - The practice step completes only when real work is submitted (never a plain tick).
 */
export const MIN_SUBMISSION = 20;
/** Per-day cap keeps each student's saved progress well under the online storage limit. */
export const MAX_SUBMISSION = 6000;

/** Steps a student may tick directly: only project-day steps. Video completes by opening a video, quiz by passing it, practice by submitting work. */
export const TICKABLE = new Set(["plan", "build", "share"]);

/** Mini quiz pass mark (out of 5). */
export const QUIZ_PASS = 3;
export const quizPassed = (score: number) => score >= QUIZ_PASS;

/** Should a tick be allowed? Video, quiz and practice are never plain ticks. */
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

/** Next-day nudge: yesterday's (or a recent) quiz had 2+ wrong answers and the student hasn't seen this nudge. */
export function quizNudge(last: { topicId: string; score: number; at: string } | undefined, seenKey: string | undefined, today: string) {
  if (!last || last.at >= today || last.score > QUIZ_PASS) return null;
  const ageDays = (Date.parse(today) - Date.parse(last.at)) / 86_400_000;
  if (ageDays > 3) return null; // too old to nudge
  const key = `${last.topicId}@${last.at}`;
  return seenKey === key ? null : { ...last, key };
}

/** Whole days between the last active day and today (local dates "YYYY-MM-DD"). */
export function daysAway(lastActive: string | null, today: string): number {
  if (!lastActive) return 0;
  return Math.max(0, Math.round((Date.parse(today) - Date.parse(lastActive)) / 86_400_000));
}
