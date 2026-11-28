import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { dur, ease, listItem, press, spring } from "@/lib/motion";

type Props = { label: string; hint?: string; leading?: ReactNode; selected: boolean; onSelect: () => void; multi?: boolean };

export function OptionCard({ label, hint, leading, selected, onSelect, multi }: Props) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      variants={listItem}
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onSelect}
      whileTap={reduced ? {} : press}
      whileHover="lift"
      transition={spring.bouncy}
      className={cn(
        "group relative flex min-h-[68px] w-full items-center gap-4 rounded-[20px] border bg-surface px-4 py-3 text-left edge-highlight transition-[border-color,box-shadow,background-color] duration-200",
        selected ? "border-ember shadow-ember bg-raised" : "border-border hover:border-foreground/20",
      )}
    >
      {leading && (
        <motion.span
          variants={{ lift: { rotate: 6 } }}
          animate={selected && !reduced ? { rotate: [0, -8, 5, -2, 0] } : { rotate: 0 }}
          transition={{ duration: 0.5 }}
          className="shrink-0"
        >
          {leading}
        </motion.span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-body text-[16px] font-semibold text-foreground">{label}</span>
        {hint && <span className="mt-0.5 block text-[13px] text-muted-foreground">{hint}</span>}
      </span>
      <span className={cn("grid size-7 shrink-0 place-items-center border transition-colors duration-200", multi ? "rounded-lg" : "rounded-full", selected ? "border-transparent bg-cta" : "border-foreground/20")}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            className="text-cta-foreground"
            initial={false}
            animate={{ pathLength: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
            transition={{ duration: dur.medium, ease: ease.enter }}
          />
        </svg>
      </span>
    </motion.button>
  );
}
