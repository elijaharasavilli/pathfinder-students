import { motion, useReducedMotion } from "framer-motion";
import { Info } from "lucide-react";
import { CATEGORY_TONE, type Role } from "@/data/roles";
import { cn } from "@/lib/utils";
import { ease, listItem, press, spring } from "@/lib/motion";
import { RankBadge, rankRing } from "./RankedSelect";

export const salaryText = (r: Role) => `₹${r.salary[0]}–${r.salary[1]} LPA`;
export const CODE_LABEL = { none: "No code", low: "Some code", high: "Code heavy" } as const;

export function RoleIcon({ role, size = 44, className }: { role: Role; size?: number; className?: string }) {
  const Icon = role.icon;
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-[14px]", CATEGORY_TONE[role.category], className)} style={{ width: size, height: size }}>
      <Icon style={{ width: size * 0.45, height: size * 0.45 }} />
    </span>
  );
}

export function LevelPill({ level }: { level: Role["level"] }) {
  const tone = level === "Beginner" ? "text-success border-success/30" : level === "Intermediate" ? "text-xp border-xp/30" : "text-ember border-ember/30";
  return <span className={cn("rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em]", tone)}>{level}</span>;
}

type CardProps = { role: Role; rank: number; dim: boolean; onToggle: () => void; onInfo: () => void; hidden?: boolean };

export function RoleCard({ role, rank, dim, onToggle, onInfo, hidden }: CardProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div layout={!reduced} variants={listItem} initial="hidden" animate="show" exit={{ opacity: 0, scale: 0.94 }} transition={{ layout: spring.smooth }}
      className={cn("relative", hidden && "invisible")}>
      <motion.div layoutId={`role-${role.id}`} className={cn("absolute inset-0 rounded-[20px] border bg-surface edge-highlight transition-[border-color,box-shadow] duration-200", rankRing(rank), dim && "opacity-55")} />
      <motion.button
        type="button" onClick={onToggle} whileTap={reduced ? {} : press} transition={spring.bouncy}
        aria-pressed={rank > 0} aria-label={`${role.name}${rank ? `, choice ${rank}` : ""}`}
        className={cn("relative flex h-full w-full flex-col items-start gap-3 rounded-[20px] p-4 pb-4 text-left", dim && "opacity-60")}
      >
        <div className="flex w-full items-start justify-between">
          <RoleIcon role={role} size={40} />
          <RankBadge rank={rank} />
        </div>
        <div className="min-w-0">
          <p className="font-body text-[15px] font-semibold leading-tight">{role.name}</p>
          <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-muted-foreground">{role.description}</p>
        </div>
        <div className="mt-auto flex w-full flex-wrap items-center gap-2 pr-8">
          <LevelPill level={role.level} />
          <span className="font-mono text-[11px] text-foreground/80">{salaryText(role)}</span>
        </div>
      </motion.button>
      <button type="button" onClick={onInfo} aria-label={`About ${role.name}`}
        className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground">
        <Info className="size-[18px]" />
      </button>
    </motion.div>
  );
}

export function OverlapRing({ value, size = 44 }: { value: number; size?: number }) {
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} className="text-foreground/10" fill="none" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" className="stroke-xp"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1, ease: ease.enter }} />
      </svg>
      <span className="absolute font-mono text-[10px] font-bold tabular-nums">{value}%</span>
    </div>
  );
}
