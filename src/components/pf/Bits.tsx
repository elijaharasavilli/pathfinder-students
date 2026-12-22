import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useApp } from "@/context/app-store";
import { cn } from "@/lib/utils";
import { fadeVariants, pageVariants, spring } from "@/lib/motion";

/** Labels are written as "— Today": the dash is decoration, so it is dropped when shown. */
const withoutDash = (children: ReactNode) => Children.toArray(children).map((c, i) => (i === 0 && typeof c === "string" ? c.replace(/^— /, "") : c));

export function MonoLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("mono-label text-muted-foreground", className)}>{withoutDash(children)}</span>;
}

/** The small paper flag that marks today. */
export function FlagTag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("flag-tag", className)}>{children}</span>;
}

/** The cut-paper mountain. Decoration only, so screen readers skip it. */
export function Mountain({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <img src="/art/mountain-sm.webp" srcSet="/art/mountain-sm.webp 900w, /art/mountain.webp 1760w" sizes="(min-width: 1024px) 880px, 450px" width={1760} height={1443}
      alt="" aria-hidden draggable={false} loading={priority ? "eager" : "lazy"} className={cn("pointer-events-none select-none", className)} />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer rounded-[20px] bg-surface", className)} />;
}

export function PageTransition({ children, direction = 1, k }: { children: ReactNode; direction?: number; k: string }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" custom={direction} initial={false}>
      <motion.div key={k} custom={direction} variants={reduced ? fadeVariants : pageVariants} initial="enter" animate="center" exit="exit" className="flex flex-1 flex-col">
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useApp();
  return (
    <motion.button
      type="button" onClick={toggleTheme} whileTap={{ scale: 0.9 }} transition={spring.snappy}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="grid size-12 place-items-center rounded-full border border-border bg-surface/60 text-foreground edge-highlight"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.22 }}>
          {theme === "dark" ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/** Animated flame; pops sparks when the streak increases. */
export function StreakFlame({ streak, size = 44 }: { streak: number; size?: number }) {
  const reduced = useReducedMotion();
  const prev = useRef(streak);
  const [spark, setSpark] = useState(0);
  useEffect(() => {
    if (streak > prev.current) setSpark((s) => s + 1);
    prev.current = streak;
  }, [streak]);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 48" width={size} height={size} aria-hidden>
        <defs>
          <linearGradient id="flame-g" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--ember-a)" />
            <stop offset="1" stopColor="var(--xp)" />
          </linearGradient>
        </defs>
        <motion.path
          d="M20 2C22 12 34 18 34 31a14 14 0 0 1-28 0c0-7 4-11 7-14 0 5 2 8 5 9-2-8 0-17 2-24z"
          fill="url(#flame-g)"
          style={{ transformOrigin: "20px 46px" }}
          animate={reduced ? {} : { scaleY: [1, 1.06, 0.97, 1.03, 1], scaleX: [1, 0.97, 1.02, 0.98, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M20 22c1 5 7 7 7 13a7 7 0 0 1-14 0c0-4 3-6 4-8 1 3 2 4 3 4-1-3-1-6 0-9z"
          fill="var(--xp)" opacity={0.85}
          style={{ transformOrigin: "20px 44px" }}
          animate={reduced ? {} : { scaleY: [1, 0.92, 1.08, 1] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
      <AnimatePresence>
        {spark > 0 &&
          Array.from({ length: 6 }).map((_, i) => (
            <motion.span
              key={`${spark}-${i}`}
              className="absolute left-1/2 top-1/3 size-1.5 rounded-full bg-xp"
              initial={{ opacity: 1, x: 0, y: 0 }}
              animate={{ opacity: 0, x: Math.cos((i / 6) * Math.PI * 2) * 26, y: Math.sin((i / 6) * Math.PI * 2) * 26 - 10 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
      </AnimatePresence>
    </div>
  );
}

/** "+XP" chip flying on an arc from a start point to the counter element. */
export function XPBurst({ from, to, amount, onDone }: { from: { x: number; y: number }; to: { x: number; y: number }; amount: number; onDone: () => void }) {
  const midX = (from.x + to.x) / 2 + (to.x > from.x ? -60 : 60);
  const midY = Math.min(from.y, to.y) - 120;
  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-50 rounded-full bg-xp px-3 py-1 font-mono text-xs font-bold text-background"
      initial={{ x: from.x, y: from.y, scale: 0.6, opacity: 0 }}
      animate={{ x: [from.x, midX, to.x], y: [from.y, midY, to.y], scale: [0.6, 1.15, 0.5], opacity: [0, 1, 0.9] }}
      transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1], times: [0, 0.5, 1] }}
      onAnimationComplete={onDone}
    >
      +{amount} XP
    </motion.div>
  );
}
