import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";

export function ProgressBar({ value, className, tone = "ember" }: { value: number; className?: string; tone?: "ember" | "success" }) {
  return (
    <div className={cn("h-[2px] w-full overflow-hidden rounded-full bg-foreground/10", className)} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className={cn("h-full origin-left rounded-full", tone === "ember" ? "bg-ember-gradient" : "bg-success")}
        initial={false}
        animate={{ scaleX: Math.max(0, Math.min(1, value)) }}
        transition={{ duration: 0.6, ease: ease.move }}
      />
    </div>
  );
}

export function ProgressRing({ value, size = 96, stroke = 6, children, tone = "success" }: { value: number; size?: number; stroke?: number; children?: ReactNode; tone?: "success" | "xp" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} className="text-foreground/10" fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
          className={tone === "success" ? "stroke-success" : "stroke-xp"}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - value) }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: ease.enter, delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}
