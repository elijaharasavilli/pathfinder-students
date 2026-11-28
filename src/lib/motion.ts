import type { Transition } from "framer-motion";

export const ease = {
  enter: [0.22, 1, 0.36, 1] as const,
  move: [0.65, 0, 0.35, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
};
export const cssEase = {
  enter: "cubic-bezier(0.22,1,0.36,1)",
  move: "cubic-bezier(0.65,0,0.35,1)",
  exit: "cubic-bezier(0.4,0,1,1)",
};
/** seconds */
export const dur = { micro: 0.14, small: 0.22, medium: 0.32, large: 0.48, cinematic: 1.0, celebration: 0.8 };
export const spring = {
  snappy: { type: "spring", stiffness: 500, damping: 30 } satisfies Transition,
  smooth: { type: "spring", stiffness: 260, damping: 26 } satisfies Transition,
  bouncy: { type: "spring", stiffness: 380, damping: 14 } satisfies Transition,
};
export const STAGGER = 0.045;
export const LINE_STAGGER = 0.08;
export const DRAG_ELASTIC = 0.18;

export const listItem = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: dur.large, ease: ease.enter } },
};
export const listContainer = { hidden: {}, show: { transition: { staggerChildren: STAGGER } } };
export const press = { scaleX: 1.03, scaleY: 0.94 };

export const pageVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0, transition: { duration: dur.large, ease: ease.enter } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -32, transition: { duration: dur.small, ease: ease.exit } }),
};
export const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: dur.medium } },
  exit: { opacity: 0, transition: { duration: dur.small } },
};

export function vibrate(pattern: number | number[] = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
}
