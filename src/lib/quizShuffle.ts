/**
 * "Fresh set" for a quiz retake: questions AND answer options in a new order, with the right answer
 * still marked correctly. Same seed = same order (pure and unit-tested).
 */
export type QuizItem = { q: string; options: string[]; answer: number };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

/** seed 0 = the normal order (first attempt). Any other seed = a fresh order. */
export function freshSet<T extends QuizItem>(quiz: T[], seed: number): T[] {
  if (!seed) return quiz;
  const r = rng(seed);
  return shuffle(quiz, r).map((item) => {
    const order = shuffle(item.options.map((_, k) => k), r);
    return { ...item, options: order.map((k) => item.options[k]!), answer: order.indexOf(item.answer) };
  });
}
