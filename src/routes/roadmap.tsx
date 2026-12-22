import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Check, Lock, Trophy } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { RevealText } from "@/components/pf/RevealText";
import { TabScreen } from "@/components/pf/TabScreen";
import { useApp } from "@/context/app-store";
import { roleById } from "@/data/roles";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { setOrigin } from "@/lib/origin";
import { dayTitle, WEEK_LEN, type PlanDay } from "@/lib/plan";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Roadmap — PathFinder" },
      { name: "description", content: "Your day-by-day learning path, week by week." },
      { property: "og:title", content: "Roadmap — PathFinder" },
      { property: "og:description", content: "Your day-by-day learning path, week by week." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoadmapPage,
});

const W = 340;
const STEP = 92;
const WEEK_GAP = 56;

function layout(plan: PlanDay[]) {
  let y = 40;
  return plan.map((d, i) => {
    if (i > 0 && (d.n - 1) % WEEK_LEN === 0) y += WEEK_GAP;
    const p = { d, x: W / 2 + Math.sin(i * 0.85) * (W * 0.3), y, weekStart: (d.n - 1) % WEEK_LEN === 0 };
    y += STEP;
    return p;
  });
}

function pathFor(pts: { x: number; y: number }[]) {
  if (!pts.length) return "";
  let s = `M ${pts[0]!.x} ${pts[0]!.y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!;
    const my = (a.y + b.y) / 2;
    s += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }
  return s;
}

function RoadmapPage() {
  const { plan, currentDay, learn, preferences, displayRoleIds } = useApp();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const pts = useMemo(() => layout(plan), [plan]);
  const height = (pts[pts.length - 1]?.y ?? 0) + 80;
  const d = useMemo(() => pathFor(pts), [pts]);
  const doneUpTo = pts[Math.max(0, learn.doneCount - 1)];
  const curRef = useRef<HTMLButtonElement>(null);
  const [shake, setShake] = useState<{ n: number } | null>(null);
  const blend = preferences.roleMode === "blend" && !!displayRoleIds[1];

  useEffect(() => {
    const t = window.setTimeout(() => curRef.current?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }), 450);
    return () => window.clearTimeout(t);
  }, [reduced]);

  const open = (day: PlanDay) => (e: React.MouseEvent) => {
    if (day.n > currentDay) {
      setShake(null);
      requestAnimationFrame(() => setShake({ n: day.n }));
      vibrate(20);
      toast(`Finish Day ${currentDay} first`, { description: "Days unlock one at a time." });
      return;
    }
    setOrigin(e.clientX, e.clientY);
    void navigate({ to: "/day/$day", params: { day: String(day.n) } });
  };

  return (
    <TabScreen>
      <MonoLabel>— Roadmap · {plan.length} days</MonoLabel>
      <RevealText lines={["Your path,", "day by day."]} className="display-hero mt-3 text-[48px]" lineClassName={(i) => (i === 1 ? "text-muted-foreground" : "")} />
      {blend && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full border-2 border-ember" /> {roleById(displayRoleIds[0] ?? "")?.name}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full border-2 border-xp" /> {roleById(displayRoleIds[1] ?? "")?.name}</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-xp" /> Shared skill</span>
        </div>
      )}

      <div className="relative mx-auto mt-6 w-full" style={{ maxWidth: W, height }}>
        <svg viewBox={`0 0 ${W} ${height}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <motion.path d={d} fill="none" stroke="var(--border)" strokeWidth={6} strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: ease.move }} />
          {doneUpTo && learn.doneCount > 0 && (
            <motion.path d={pathFor(pts.slice(0, learn.doneCount + 1))} fill="none" stroke="var(--success)" strokeWidth={6} strokeLinecap="round" opacity={0.55}
              initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: ease.move, delay: 0.3 }} />
          )}
        </svg>
        {pts.map(({ d: day, x, y, weekStart }) => {
          const done = day.n <= learn.doneCount;
          const cur = day.n === currentDay && !done;
          const locked = day.n > currentDay;
          const side = blend && day.kind === "learn" && day.roleId !== displayRoleIds[0];
          const size = cur ? 76 : 56;
          return (
            <div key={day.n}>
              {weekStart && (
                <div className="absolute left-0" style={{ top: y - 52 }}>
                  <MonoLabel>— Week {String(Math.ceil(day.n / WEEK_LEN)).padStart(2, "0")}</MonoLabel>
                </div>
              )}
              <motion.button
                ref={cur ? curRef : undefined}
                type="button" onClick={open(day)}
                aria-label={`Day ${day.n}: ${dayTitle(day)}${done ? ", done" : locked ? ", locked" : ", today"}`}
                className={cn(
                  "absolute grid place-items-center rounded-full border-[3px]",
                  done && "border-success bg-success text-background",
                  cur && "border-ember bg-raised text-foreground shadow-ember",
                  locked && "border-border bg-surface text-muted-foreground",
                  !done && !cur && !locked && "border-border bg-surface",
                  side && !done && "border-xp",
                  (day.kind !== "learn") && !done && !locked && "border-xp",
                )}
                style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
                initial={{ scale: 0, opacity: 0 }}
                animate={shake?.n === day.n ? { x: [0, -7, 7, -4, 4, 0], scale: 1, opacity: 1 } : { scale: 1, opacity: 1, x: 0 }}
                transition={shake?.n === day.n ? { duration: 0.42 } : { ...spring.bouncy, delay: reduced ? 0 : Math.min(day.n, 14) * 0.045 }}
                whileTap={{ scaleX: 1.06, scaleY: 0.9 }}
              >
                {cur && !reduced && <motion.span className="absolute inset-[-10px] rounded-full border-2 border-ember/50" animate={{ scale: [1, 1.18, 1], opacity: [0.7, 0, 0.7] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />}
                {done ? <Check className="size-6" strokeWidth={3} /> : locked && day.kind === "learn" ? <Lock className="size-[18px]" /> :
                  day.kind === "revision" ? <BookOpen className={cn("size-5", locked ? "" : "text-xp")} /> : day.kind === "project" ? <Trophy className={cn("size-5", locked ? "" : "text-xp")} /> :
                  <span className="font-display text-[22px] font-semibold tabular-nums">{day.n}</span>}
                {day.shared && blend && <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-background bg-xp" aria-hidden />}
              </motion.button>
              {cur && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: dur.large, ease: ease.enter }}
                  className="pointer-events-none absolute w-[150px] text-center" style={{ left: Math.min(Math.max(x - 75, 0), W - 150), top: y + size / 2 + 8 }}>
                  <MonoLabel className="text-ember">Today · Day {day.n}</MonoLabel>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </TabScreen>
  );
}
