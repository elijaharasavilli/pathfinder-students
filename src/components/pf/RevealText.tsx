import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { dur, ease, LINE_STAGGER } from "@/lib/motion";

type Props = { lines: string[]; className?: string; delay?: number; as?: "h1" | "h2" | "p"; lineClassName?: (i: number) => string };

export function RevealText({ lines, className, delay = 0, as = "h1", lineClassName }: Props) {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag className={className} aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]" aria-hidden>
          <motion.span
            className={cn("block", lineClassName?.(i))}
            initial={reduced ? { opacity: 0 } : { y: "110%" }}
            animate={reduced ? { opacity: 1 } : { y: "0%" }}
            transition={{ duration: dur.cinematic, ease: ease.enter, delay: delay + i * LINE_STAGGER }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
