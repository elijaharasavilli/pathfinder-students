import type { ReactNode } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { cn } from "@/lib/utils";

export const CHART = {
  ember: "var(--ember-a)", ember2: "var(--ember-b)", xp: "var(--xp)", success: "var(--success)", info: "var(--info)",
  grid: "var(--border)", text: "var(--muted-foreground)", surface: "var(--raised)",
};
export const tooltipStyle = {
  contentStyle: { background: "var(--raised)", border: "1px solid var(--border)", borderRadius: 14, color: "var(--foreground)", fontSize: 12 },
  labelStyle: { color: "var(--muted-foreground)", fontFamily: "var(--font-mono)", fontSize: 11 },
  cursor: { fill: "color-mix(in oklab, var(--foreground) 5%, transparent)" },
};
export const axisProps = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false, axisLine: false } as const;

export function Panel({ label, children, className, right }: { label: string; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-[20px] border border-border bg-surface p-5 edge-highlight", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <MonoLabel>— {label}</MonoLabel>
        {right}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function FallingBadge() {
  return <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-destructive/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-destructive">Falling behind</span>;
}

export function relDays(n: number) {
  return n === 0 ? "Today" : n === 1 ? "Yesterday" : `${n} days ago`;
}
