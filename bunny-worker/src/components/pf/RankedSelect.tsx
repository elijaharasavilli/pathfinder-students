import { AnimatePresence, LayoutGroup, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { dur, ease, listContainer, listItem, press, spring, vibrate } from "@/lib/motion";
import { rankOf, swapFirstTwo, toggleRanked } from "@/lib/ranked";

/** Border/glow per rank: 1 ember, 2 gold, 3+ blue. */
export function rankRing(rank: number) {
  if (rank === 1) return "border-ember shadow-ember bg-raised";
  if (rank === 2) return "border-xp bg-raised";
  if (rank >= 3) return "border-info bg-raised";
  return "border-border hover:border-foreground/20";
}

export function RankBadge({ rank, className }: { rank: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {rank > 0 && (
        <motion.span
          key="badge"
          initial={reduced ? { opacity: 0 } : { scale: 0, rotate: -20 }}
          animate={reduced ? { opacity: 1 } : { scale: 1, rotate: 0 }}
          exit={reduced ? { opacity: 0 } : { scale: 0 }}
          transition={spring.bouncy}
          className={cn(
            "grid size-7 shrink-0 place-items-center overflow-hidden rounded-full font-mono text-[13px] font-bold text-background",
            rank === 1 ? "bg-ember-gradient shadow-ember" : rank === 2 ? "bg-xp" : "bg-info",
            className,
          )}
          aria-hidden
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={rank} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: dur.small, ease: ease.enter }}>
              {rank}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

type HookOpts = { value: string[]; onChange: (v: string[]) => void; max: number; noun?: string; labelOf?: (id: string) => string };

/** Shared ranked-select behaviour: tap order, limit shake + toast, swap, screen-reader announcements. */
export function useRanked({ value, onChange, max, noun = "choices", labelOf = (id) => id }: HookOpts) {
  const controls = useAnimationControls();
  const [announce, setAnnounce] = useState("");
  const toggle = useCallback(
    (id: string) => {
      const { next, limited } = toggleRanked(value, id, max);
      if (limited) {
        void controls.start({ x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.4 } });
        toast(`Up to ${max} ${noun}`, { description: "Tap a selected one to remove it first." });
        vibrate([6, 40, 6]);
        return;
      }
      vibrate(10);
      onChange(next);
      const r = rankOf(next, id);
      setAnnounce(r ? `${labelOf(id)} set as choice ${r}` : `${labelOf(id)} removed`);
    },
    [value, max, noun, onChange, controls, labelOf],
  );
  const swap = useCallback(() => {
    vibrate(8);
    onChange(swapFirstTwo(value));
    setAnnounce("Swapped first and second choice");
  }, [value, onChange]);
  return { toggle, swap, controls, announce, atMax: value.length >= max, rank: (id: string) => rankOf(value, id) };
}

export function RankHeader({ count, max, helper }: { count: number; max: number; helper?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="mono-label text-muted-foreground">
        <span className="tabular-nums">{count}</span> selected · up to {max}
      </span>
      {helper && <span className="text-[13px] text-muted-foreground">{helper}</span>}
    </div>
  );
}

export function SwapPill({ show, onSwap, className }: { show: boolean; onSwap: () => void; className?: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button" onClick={onSwap} whileTap={press}
          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={spring.bouncy}
          className={cn("whitespace-nowrap inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border bg-raised px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] edge-highlight", className)}
        >
          Swap 1 <ArrowLeftRight className="size-3.5" /> 2
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export type RankedItem = { id: string; label: string; hint?: string; leading?: ReactNode; tags?: ReactNode };

type Props = {
  items: RankedItem[]; value: string[]; onChange: (v: string[]) => void;
  maxSelections: number; minSelections?: number; helper?: string; ariaLabel: string; noun?: string;
  /** Extra content under a selected item, by rank (e.g. MAIN VIDEOS). */
  rankNote?: (rank: number) => ReactNode;
  /** Selected items move to the top in rank order, so a swap visibly swaps cards. */
  pinSelected?: boolean;
  columns?: 1 | 2;
};

export function RankedSelect({ items, value, onChange, maxSelections, minSelections = 0, helper, ariaLabel, noun, rankNote, pinSelected = true, columns = 1 }: Props) {
  const reduced = useReducedMotion();
  const labelOf = useCallback((id: string) => items.find((i) => i.id === id)?.label ?? id, [items]);
  const r = useRanked({ value, onChange, max: maxSelections, labelOf, ...(noun ? { noun } : {}) });
  const ordered = useMemo(() => {
    if (!pinSelected) return items;
    const sel = value.map((id) => items.find((i) => i.id === id)).filter((x): x is RankedItem => !!x);
    return [...sel, ...items.filter((i) => !value.includes(i.id))];
  }, [items, value, pinSelected]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <RankHeader count={value.length} max={maxSelections} {...(helper ? { helper } : {})} />
        <SwapPill show={value.length >= 2} onSwap={r.swap} />
      </div>
      <motion.div animate={r.controls}>
        <LayoutGroup>
          <motion.div variants={listContainer} initial="hidden" animate="show" role="group" aria-label={ariaLabel}
            // 2 columns only when there is room; very narrow phones get 1 column so names never overlap.
            className={cn("grid gap-3", columns === 2 ? "grid-cols-1 min-[400px]:grid-cols-2" : "grid-cols-1")}>
            {ordered.map((it) => {
              const rank = r.rank(it.id);
              const dim = r.atMax && !rank;
              return (
                <motion.button
                  key={it.id} layout={!reduced} variants={listItem} type="button"
                  aria-pressed={rank > 0}
                  aria-label={`${it.label}${rank ? `, choice ${rank}` : ""}`}
                  onClick={() => r.toggle(it.id)}
                  whileTap={reduced ? {} : press}
                  transition={{ layout: spring.smooth, ...spring.bouncy }}
                  className={cn(
                    "relative flex min-h-[68px] w-full min-w-0 items-center rounded-[20px] border bg-surface py-3 text-left edge-highlight transition-[border-color,box-shadow,background-color,opacity] duration-200",
                    columns === 2 ? "gap-3 px-3" : "gap-4 px-4",
                    rankRing(rank), dim && "opacity-55",
                  )}
                >
                  {it.leading && (
                    <motion.span animate={rank && !reduced ? { rotate: [0, -8, 5, -2, 0] } : { rotate: 0 }} transition={{ duration: 0.5 }} className="shrink-0">
                      {it.leading}
                    </motion.span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-body text-[16px] font-semibold leading-snug text-foreground">{it.label}</span>
                    {it.hint && <span className="mt-0.5 block text-[13px] text-muted-foreground">{it.hint}</span>}
                    {it.tags}
                    <AnimatePresence initial={false}>
                      {rank > 0 && rankNote?.(rank) && (
                        <motion.span key={`n${rank}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: dur.small }}
                          className={cn("mono-label mt-1 block text-[10px]", rank === 1 ? "text-ember" : rank === 2 ? "text-xp" : "text-info")}>
                          {rankNote(rank)}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  {rank > 0 ? <RankBadge rank={rank} /> : <span className="size-7 shrink-0 rounded-full border border-foreground/20" aria-hidden />}
                </motion.button>
              );
            })}
          </motion.div>
        </LayoutGroup>
      </motion.div>
      {minSelections > 0 && value.length < minSelections && <span className="sr-only">Pick at least {minSelections}</span>}
      <span className="sr-only" aria-live="polite">{r.announce}</span>
    </div>
  );
}
