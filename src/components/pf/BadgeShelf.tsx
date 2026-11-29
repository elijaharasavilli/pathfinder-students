import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useApp } from "@/context/app-store";
import type { Badge } from "@/data/badges";
import { ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type B = Badge & { earned: boolean };

/** Badges; newly earned ones flip in with a particle burst, then count as seen. */
export function BadgeShelf({ badges, compact }: { badges: B[]; compact?: boolean }) {
  const { career, updateCareer, hydrated } = useApp();
  const [fresh] = useState(() => new Set<string>());
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!hydrated) return;
    const unseen = badges.filter((b) => b.earned && !career.badgesSeen.includes(b.id)).map((b) => b.id);
    if (!unseen.length) return;
    unseen.forEach((id) => fresh.add(id));
    const t = window.setTimeout(() => updateCareer((s) => ({ ...s, badgesSeen: [...new Set([...s.badgesSeen, ...unseen])] })), 1600);
    return () => window.clearTimeout(t);
  }, [badges, career.badgesSeen, hydrated, updateCareer, fresh]);

  return (
    <ul className={cn("grid gap-3", compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3")}>
      {badges.map((b, i) => {
        const isNew = fresh.has(b.id);
        return (
          <motion.li key={b.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.045, duration: 0.32, ease: ease.enter }}
            className={cn("relative flex flex-col items-center rounded-[20px] border p-4 text-center edge-highlight", b.earned ? "border-xp/40 bg-raised" : "border-border bg-surface")}>
            <motion.span
              initial={isNew && !reduced ? { rotateY: 180, scale: 0.6 } : false} animate={{ rotateY: 0, scale: 1 }} transition={{ ...spring.bouncy, delay: 0.3 + i * 0.05 }}
              className={cn("relative grid size-14 place-items-center rounded-full", b.earned ? "bg-xp/15 text-xp shadow-[0_0_24px_-6px_var(--xp)]" : "bg-foreground/5 text-foreground/25")}>
              <b.icon className="size-7" />
              {isNew && !reduced && Array.from({ length: 10 }).map((_, k) => (
                <motion.span key={k} className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-xp" initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x: Math.cos((k / 10) * Math.PI * 2) * 40, y: Math.sin((k / 10) * Math.PI * 2) * 40, opacity: 0 }} transition={{ delay: 0.5 + i * 0.05, duration: 0.8, ease: ease.enter }} />
              ))}
            </motion.span>
            <span className={cn("mt-3 text-[13px] font-semibold leading-tight", !b.earned && "text-muted-foreground")}>{b.name}</span>
            {!compact && <span className="mt-1 text-[11px] leading-snug text-muted-foreground">{b.earned ? "Earned" : b.condition}</span>}
          </motion.li>
        );
      })}
    </ul>
  );
}
