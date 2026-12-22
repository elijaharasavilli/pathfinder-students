import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { dur, ease, LINE_STAGGER } from "@/lib/motion";

type Props = { lines: string[]; className?: string; delay?: number; as?: "h1" | "h2" | "p"; lineClassName?: (i: number) => string; /** The last words, shown in the ember style when only part of a line is accented. */ accent?: string };

export function RevealText({ lines, className, delay = 0, as = "h1", lineClassName, accent }: Props) {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag className={className} aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={i} className="-mx-[0.12em] -mb-[0.3em] block overflow-hidden px-[0.12em] pb-[0.3em]" aria-hidden>
          <motion.span
            className={cn("block", lineClassName?.(i))}
            initial={reduced ? { opacity: 0 } : { y: "150%" }}
            animate={reduced ? { opacity: 1 } : { y: "0%" }}
            transition={{ duration: dur.cinematic, ease: ease.enter, delay: delay + i * LINE_STAGGER }}
          >
            {accent && l.endsWith(accent) ? <>{l.slice(0, -accent.length)}<span className="text-ember-line inline-block">{accent}</span></> : l}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
