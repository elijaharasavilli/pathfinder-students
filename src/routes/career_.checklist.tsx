import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { CareerScreen, DrawCheck, useXpBurst } from "@/components/pf/CareerBits";
import { ProgressBar } from "@/components/pf/Progress";
import { useApp } from "@/context/app-store";
import { CHECKLIST, type ChecklistId } from "@/data/career";
import { useCareer } from "@/hooks/use-career";
import { autoDone } from "@/lib/career";
import { listContainer, listItem, spring } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/checklist")({
  head: () => pageHead("Job checklist", "Nine steps to job ready, each with a simple how-to guide."),
  component: ChecklistPage,
});

const XP_ITEM = 20;

function ChecklistPage() {
  const { career, updateCareer } = useApp();
  const c = useCareer();
  const { fire, node } = useXpBurst();
  const [open, setOpen] = useState<ChecklistId | null>(null);
  const done = c.checklist.filter((x) => x.done).length;

  const toggle = (id: ChecklistId, e: React.MouseEvent) => {
    if (autoDone(id, c.facts)) return;
    const on = !career.checklist.includes(id);
    updateCareer((s) => ({ ...s, checklist: on ? [...s.checklist, id] : s.checklist.filter((x) => x !== id) }));
    if (on) fire(e, XP_ITEM);
  };

  return (
    <CareerScreen label="— Job checklist" title={["Nine steps", "to job ready."]} intro="Tap a step to see how to do it. Some tick themselves as you practise.">
      {node}
      <div className="flex items-baseline justify-between"><MonoLabel>— {done} / {CHECKLIST.length} done</MonoLabel><MonoLabel>{Math.round((done / CHECKLIST.length) * 100)}%</MonoLabel></div>
      <ProgressBar value={done / CHECKLIST.length} tone="success" className="mt-3 h-[4px]" />
      <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-6 flex flex-col gap-3">
        {CHECKLIST.map((item, i) => {
          const isDone = c.checklist[i]?.done ?? false;
          const auto = autoDone(item.id, c.facts);
          const isOpen = open === item.id;
          return (
            <motion.li key={item.id} variants={listItem} layout transition={spring.smooth} className={cn("rounded-[20px] border bg-surface edge-highlight", isDone ? "border-success/40" : "border-border")}>
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3">
                <button type="button" onClick={(e) => toggle(item.id, e)} aria-label={isDone ? `Unmark ${item.title}` : `Mark ${item.title} done`} aria-pressed={isDone}
                  className="grid size-12 place-items-center rounded-full" disabled={auto}>
                  <DrawCheck on={isDone} />
                </button>
                <button type="button" onClick={() => setOpen(isOpen ? null : item.id)} aria-expanded={isOpen} className="min-w-0 py-2 text-left">
                  <span className={cn("block text-[15px] font-semibold leading-snug", isDone && "text-muted-foreground line-through decoration-success/60")}>{item.title}</span>
                  {item.auto && <span className="mt-0.5 block text-[12px] text-muted-foreground">{auto ? "Done automatically" : item.auto}</span>}
                </button>
                <button type="button" onClick={() => setOpen(isOpen ? null : item.id)} aria-label="Show how-to" className="grid size-11 place-items-center rounded-full">
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={spring.snappy}><ChevronDown className="size-5 text-muted-foreground" /></motion.span>
                </button>
              </div>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ol initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden px-5">
                    {item.steps.map((s, k) => (
                      <li key={k} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-t border-border py-3 text-[14px] leading-relaxed">
                        <span className="font-mono text-[11px] text-ember">{String(k + 1).padStart(2, "0")}</span><span>{s}</span>
                      </li>
                    ))}
                  </motion.ol>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </motion.ul>
    </CareerScreen>
  );
}
