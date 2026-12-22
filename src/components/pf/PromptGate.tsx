import { motion } from "framer-motion";
import { Lock, PauseCircle } from "lucide-react";
import type { ReactNode } from "react";
import { usePromptAccess } from "@/hooks/use-prompt-access";
import { dur, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Shows the expert prompt only when the student has access; otherwise a friendly lock with progress. */
export function PromptGate({ children, className }: { children: ReactNode; className?: string }) {
  const a = usePromptAccess();
  if (a.open) return <>{children}</>;
  const blocked = a.reason === "blocked";
  const left = Math.max(0, a.needed - a.daysDone);
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.medium, ease: ease.enter }}
      className={cn("rounded-[18px] border border-border bg-background/50 p-4", className)} role="note">
      <p className="flex items-center gap-2 text-[15px] font-semibold">
        {blocked ? <PauseCircle className="size-4 text-xp" /> : <Lock className="size-4 text-ember" />}
        {blocked ? "Expert prompts are paused" : "Expert prompts unlock soon"}
      </p>
      <p className="mt-1 text-[13.5px] text-muted-foreground">
        {blocked
          ? "Your PathFinder admin has paused prompt access for now. Keep learning — ask them if you need it."
          : `Complete ${left} more learning day${left === 1 ? "" : "s"} to unlock them. Your admin can also unlock them early.`}
      </p>
      {!blocked && (
        <div className="mt-3">
          <div className="grid grid-cols-4 gap-1.5" aria-label={`${a.daysDone} of ${a.needed} days done`}>
            {Array.from({ length: a.needed }, (_, i) => (
              <span key={i} className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
                <motion.span className="block h-full rounded-full bg-ember" initial={{ width: 0 }} animate={{ width: i < a.daysDone ? "100%" : "0%" }} transition={{ duration: dur.medium, ease: ease.enter, delay: i * 0.06 }} />
              </span>
            ))}
          </div>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">— {Math.min(a.daysDone, a.needed)} / {a.needed} days</p>
        </div>
      )}
    </motion.div>
  );
}
