import { motion, useReducedMotion } from "framer-motion";
import { TYPE_IDS, TYPES } from "@/data/thinkingTypes";
import type { TypeProfile } from "@/lib/roleFinder";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const S = 300, C = S / 2, R = 108;
const pt = (i: number, r: number) => {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
  return [C + Math.cos(a) * r, C + Math.sin(a) * r] as const;
};
const poly = (vals: number[]) => vals.map((v, i) => pt(i, (R * Math.max(0.04, v)) ).join(",")).join(" ");

/** Hexagon radar of the six thinking types; draws itself on mount. Labels hidden while answering. */
export function RadarHex({ profile, labels = true, className, delay = 0 }: { profile: TypeProfile; labels?: boolean; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  const vals = TYPE_IDS.map((t) => profile[t] / 100);
  const ring = (f: number) => `M ${TYPE_IDS.map((_, i) => pt(i, R * f).join(" ")).join(" L ")} Z`;
  return (
    <svg viewBox={`-30 -10 ${S + 60} ${S + 20}`} className={cn("w-full", className)} role="img" aria-label={labels ? TYPE_IDS.map((t) => `${TYPES[t].name} ${profile[t]}%`).join(", ") : "Your profile is forming"}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <motion.path key={f} d={ring(f)} fill="none" stroke="var(--border)" strokeWidth={1}
          initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: ease.move, delay: delay + f * 0.3 }} />
      ))}
      {TYPE_IDS.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="var(--border)" />; })}
      <motion.polygon points={poly(vals)} fill="color-mix(in oklab, var(--ember-a) 28%, transparent)" stroke="var(--ember-a)" strokeWidth={2} strokeLinejoin="round"
        style={{ transformOrigin: `${C}px ${C}px` }}
        initial={reduced ? { opacity: 0 } : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.1, ease: ease.enter, delay: delay + 0.6 }} />
      {TYPE_IDS.map((t, i) => {
        const [x, y] = pt(i, R * Math.max(0.04, vals[i] ?? 0));
        return <motion.circle key={t} cx={x} cy={y} r={4} fill={TYPES[t].color} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: delay + 1.2 + i * 0.045 }} />;
      })}
      {labels && TYPE_IDS.map((t, i) => {
        const [x, y] = pt(i, R + 26);
        return (
          <text key={t} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="font-mono" fontSize={11} letterSpacing="0.1em" fill={TYPES[t].color}>
            {TYPES[t].name.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
}
