import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Check, Lock, Trophy } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { FlagTag, MonoLabel } from "@/components/pf/Bits";
import { RevealText } from "@/components/pf/RevealText";
import { TabScreen } from "@/components/pf/TabScreen";
import { useApp } from "@/context/app-store";
import { roleById } from "@/data/roles";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { setOrigin } from "@/lib/origin";
import { dayTitle, WEEK_LEN, type PlanDay } from "@/lib/plan";
import { phoneLayout, ROW, TOP, WIDE_MIN, wideLayout } from "@/lib/roadmapLayout";
import { useWidth } from "@/hooks/use-width";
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

const LEFT_EDGE = 56;

function RoadmapPage() {
  const { plan, currentDay, learn, preferences, displayRoleIds } = useApp();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  // Measured, so the trail and its stops always line up, on any screen.
  const [boxRef, room] = useWidth<HTMLDivElement>();
  const wide = (room ?? 0) >= WIDE_MIN;
  const map = useMemo(() => (wide ? wideLayout(plan, room ?? undefined) : phoneLayout(plan, currentDay, room ?? undefined)), [wide, room, plan, currentDay]);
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
    <TabScreen map>
      <MonoLabel>— Roadmap · {plan.length} days</MonoLabel>
      <RevealText lines={["Your path,", "day by day."]} className="display-hero mt-3 text-[62px] lg:text-[96px]" lineClassName={(i) => (i === 1 ? "text-ember-line" : "")} />
      {blend && (
        <div className="relative z-10 mt-5 flex flex-wrap gap-x-4 lg:mt-8 gap-y-2 text-[15px] font-semibold text-foreground">
          <span className="flex items-center gap-1.5"><span className="size-4 rounded-full border-[3px] border-ember" /> {roleById(displayRoleIds[0] ?? "")?.name}</span>
          <span className="flex items-center gap-1.5"><span className="size-4 rounded-full border-[3px] border-xp" /> {roleById(displayRoleIds[1] ?? "")?.name}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-xp" /> Shared skill</span>
        </div>
      )}

      <div ref={boxRef} className="mt-4 w-full">
      <div className="relative mx-auto" style={{ width: map.width, height: map.height }}>
        <svg key={wide ? "wide" : "phone"} viewBox={`0 0 ${map.width} ${map.height}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <path d={map.path()} fill="none" stroke="var(--color-foreground)" strokeOpacity={0.32} strokeWidth={6} strokeLinecap="round" strokeDasharray="1 14" />
          {learn.doneCount > 0 && (
            <motion.path d={map.path(learn.doneCount + 1)} fill="none" stroke="var(--success)" strokeWidth={9} strokeLinecap="round"
              initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: ease.move, delay: 0.3 }} />
          )}
        </svg>
        {map.stops.map(({ d: day, x, y, weekStart }) => {
          const done = day.n <= learn.doneCount;
          const cur = day.n === currentDay && !done;
          const locked = day.n > currentDay;
          const side = blend && day.kind === "learn" && day.roleId !== displayRoleIds[0];
          const project = day.kind === "project";
          const size = cur ? 66 : 54;
          // Phone titles sit on the roomier side of the trail; laptop titles sit under each stop.
          const onLeft = x > map.width / 2;
          const gap = size / 2 + (project ? 16 : 11);
          const titleStyle: React.CSSProperties = map.wide
            ? { left: x - 64, top: y + size / 2 + (project ? 16 : 9), width: 128 }
            : onLeft ? { right: map.width - x + gap, top: y - 32, height: 64, width: x - gap } : { left: x + gap, top: y - 32, height: 64, width: map.width - x - gap };
          // The week name goes where the trail isn't: left for week 1, right for the others.
          const weekStyle: React.CSSProperties = map.wide ? { left: LEFT_EDGE, top: TOP + ((day.n - 1) / WEEK_LEN) * ROW - 90 } : day.n === 1 ? { left: 0, top: y - 74 } : { right: 0, top: y - 100 };
          return (
            <div key={day.n}>
              {weekStart && (
                <p className="absolute font-display text-[32px] font-medium italic leading-none text-ember" style={weekStyle}>Week {String(Math.ceil(day.n / WEEK_LEN)).padStart(2, "0")}</p>
              )}
              <div aria-hidden className={cn("pointer-events-none absolute flex font-display text-[17px] font-semibold leading-[1.24]", map.wide ? "justify-center text-center" : onLeft ? "items-center justify-end text-right" : "items-center",
                cur && "text-[21px] leading-[1.24]", locked && day.kind === "learn" ? "text-muted-foreground" : "text-foreground")} style={titleStyle}>
                <span className="line-clamp-3">{dayTitle(day)}</span>
              </div>
              <motion.button
                ref={cur ? curRef : undefined}
                type="button" onClick={open(day)}
                aria-label={`Day ${day.n}: ${dayTitle(day)}${done ? ", done" : locked ? ", locked" : ", today"}`}
                className={cn(
                  "absolute grid place-items-center border-[3px] shadow-[0_6px_14px_-4px_rgba(0,0,0,0.45)]",
                  project ? "rounded-[13px]" : "rounded-full",
                  done && "border-success bg-success text-background",
                  cur && "border-[5px] border-ember bg-raised text-foreground shadow-ember",
                  locked && "border-foreground/25 bg-surface text-muted-foreground",
                  !done && !cur && !locked && "border-border bg-surface",
                  side && !done && !cur && "border-xp",
                  day.kind !== "learn" && !done && !cur && "border-xp text-xp",
                )}
                style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
                initial={{ scale: 0, opacity: 0, rotate: project ? 45 : 0 }}
                animate={shake?.n === day.n ? { x: [0, -7, 7, -4, 4, 0], scale: project ? 0.84 : 1, opacity: 1, rotate: project ? 45 : 0 } : { scale: project ? 0.84 : 1, opacity: 1, x: 0, rotate: project ? 45 : 0 }}
                transition={shake?.n === day.n ? { duration: 0.42 } : { ...spring.bouncy, delay: reduced ? 0 : Math.min(day.n, 14) * 0.045 }}
                whileTap={{ scale: 0.86 }}
              >
                {cur && !reduced && <motion.span className="absolute inset-[-12px] rounded-full border-2 border-ember/50" animate={{ scale: [1, 1.18, 1], opacity: [0.7, 0, 0.7] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />}
                <span className={cn("grid place-items-center", project && "-rotate-45")}>
                  {done ? <Check className="size-6" strokeWidth={3} /> : day.kind === "revision" ? <BookOpen className="size-5" /> : project ? <Trophy className="size-6" /> :
                    locked ? <Lock className="size-[18px]" /> : <span className="font-display text-[28px] font-bold leading-none tabular-nums">{day.n}</span>}
                </span>
                {day.shared && blend && <span className="absolute -right-1 -top-1 size-3.5 rounded-full border-2 border-background bg-xp" aria-hidden />}
              </motion.button>
              {cur && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: dur.large, ease: ease.enter }}
                  className="pointer-events-none absolute" style={{ top: y - size / 2 - 50, ...(onLeft && !map.wide ? { right: map.width - x - 3 } : { left: x - 3 }) }} aria-hidden>
                  <span className={cn("absolute top-0 h-[54px] w-[6px] rounded-full bg-foreground", onLeft && !map.wide ? "right-0" : "left-0")} />
                  <FlagTag className={cn(onLeft && !map.wide ? "mr-[5px] -scale-x-100" : "ml-[5px]")}><span className={cn("whitespace-nowrap", onLeft && !map.wide && "-scale-x-100")}>Today · Day {day.n}</span></FlagTag>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
      </div>
    </TabScreen>
  );
}
