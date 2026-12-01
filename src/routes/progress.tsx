import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeftRight, Check, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { RoleIcon } from "@/components/pf/RoleBits";
import { RankBadge } from "@/components/pf/RankedSelect";
import { roleById } from "@/data/roles";
import { skillOverlap } from "@/lib/plan";
import { useEffect, useRef, useState } from "react";
import { MonoLabel, StreakFlame, ThemeToggle, XPBurst } from "@/components/pf/Bits";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { Button } from "@/components/pf/Button";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { ProgressBar, ProgressRing } from "@/components/pf/Progress";
import { RevealText } from "@/components/pf/RevealText";
import { StatNumber } from "@/components/pf/StatNumber";
import { useApp } from "@/context/app-store";
import { useLenis } from "@/hooks/use-lenis";
import { dur, ease, listContainer, listItem, spring, vibrate } from "@/lib/motion";
import { dayTasks, levelForXp } from "@/lib/progress";
import { calm } from "@/lib/device";
import { canTick } from "@/lib/dayRules";

export const Route = createFileRoute("/progress")({
  validateSearch: (s: Record<string, unknown>): { welcome?: boolean } => (s["welcome"] === true || s["welcome"] === "true" ? { welcome: true } : {}),
  head: () => ({
    meta: [
      { title: "Your Growth Tree — PathFinder" },
      { name: "description", content: "Your tree grows every day you learn." },
      { property: "og:title", content: "Your Growth Tree — PathFinder" },
      { property: "og:description", content: "Your tree grows every day you learn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  useLenis();
  const { welcome } = Route.useSearch();
  const { progress, displayRoleIds, swapRoles, preferences, currentDay, plan, learn, toggleTask } = useApp();
  const main = displayRoleIds[0] ? roleById(displayRoleIds[0]) : undefined;
  const side = displayRoleIds[1] ? roleById(displayRoleIds[1]) : undefined;
  // Branch sides belong to roles (alphabetical), so switching focus visibly morphs the tree.
  const mainSide: 1 | -1 = main && side && main.id < side.id ? -1 : 1;
  const second = main && side ? { side: (-mainSide) as 1 | -1, shared: skillOverlap(main, side) / 100 } : undefined;
  const switchFocus = () => {
    swapRoles();
    vibrate([8, 30, 8]);
    toast("Switched. Your progress is safe.", { description: "Progress is saved per skill, so nothing is lost." });
  };
  const lvl = levelForXp(progress.xp);
  const [sheet, setSheet] = useState(false);
  const today = plan[currentDay - 1];
  const todayTasks = today ? dayTasks(today.kind) : [];
  const doneIds = learn.tasks[String(currentDay)] ?? [];
  const done = todayTasks.filter((t) => doneIds.includes(t.id)).length;
  const [burst, setBurst] = useState<null | { from: { x: number; y: number }; to: { x: number; y: number } }>(null);
  const xpRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!welcome || calm()) return;
    void import("canvas-confetti").then(({ default: confetti }) => {
      confetti({ particleCount: 90, spread: 70, startVelocity: 38, origin: { y: 0.4 }, colors: ["#FF4D6D", "#FF8A5B", "#FFC23C", "#F4F2EE"], scalar: 0.8, ticks: 160 });
    });
  }, [welcome]);

  const navigate = useNavigate();
  const completeTask = (e: React.MouseEvent) => {
    const nextTask = todayTasks.find((t) => !doneIds.includes(t.id));
    if (!nextTask) return;
    // Only project steps can be ticked here; the rest are done on the day page.
    if (!canTick(nextTask.id)) { void navigate({ to: "/day/$day", params: { day: String(currentDay) } }); return; }
    const t = xpRef.current?.getBoundingClientRect();
    setBurst({ from: { x: e.clientX - 30, y: e.clientY - 14 }, to: { x: (t?.left ?? 0) + 10, y: (t?.top ?? 0) + 10 } });
    toggleTask(currentDay, nextTask.id);
    vibrate([10, 30, 14]);
  };

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-background grain">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="relative mx-auto grid w-full max-w-[1200px] md:grid-cols-[1.15fr_1fr] md:gap-10 md:px-10">
        <section className="relative h-[62dvh] md:sticky md:top-0 md:h-dvh">
          <ParticleScene spec={second ? { kind: "tree", days: progress.daysDone, total: progress.totalDays, second } : { kind: "tree", days: progress.daysDone, total: progress.totalDays }} />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-6 md:px-0">
            <MonoLabel>— Growth tree · Day {currentDay}</MonoLabel>
            <ThemeToggle />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background to-transparent md:hidden" />
        </section>

        <section className="relative z-10 -mt-8 flex flex-col px-6 pb-16 md:mt-0 md:justify-center md:py-16 md:px-0">
          <RevealText lines={["Your tree grows", "every day you learn."]} className="display-hero text-[44px] md:text-[64px]" lineClassName={(i) => (i === 1 ? "text-muted-foreground" : "")} />

          {main && (
            <div className="mt-8 rounded-[20px] border border-border bg-surface p-4 edge-highlight">
              <ul className="flex flex-col gap-3">
                {[main, side].filter((x) => !!x).map((r, i) => (
                  <motion.li key={r.id} layout transition={spring.bouncy} className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3">
                    <RankBadge rank={i + 1} />
                    <span className={i === 0 ? "rounded-[14px] border-2 border-ember" : "rounded-[14px] border-2 border-xp"}><RoleIcon role={r} size={36} /></span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold leading-tight">{r.name}</span>
                      <MonoLabel className="mt-1 block">{i === 0 ? "Main branch" : preferences.roleMode === "focus" ? "Saved for later" : "Side branch"}</MonoLabel>
                    </span>
                  </motion.li>
                ))}
              </ul>
              {side && (
                <Button variant="secondary" className="mt-4 w-full" onClick={switchFocus} icon={<ArrowLeftRight className="size-4" />}>Switch focus</Button>
              )}
            </div>
          )}

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
            <StatNumber value={progress.daysDone} suffix={` / ${progress.totalDays}`} caption="Days done" numberClassName="text-[34px] md:text-[44px]" />
            <div ref={xpRef}>
              <StatNumber value={progress.xp} caption="Total XP" numberClassName="text-[34px] md:text-[44px] text-xp" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-end gap-1">
                <StatNumber value={progress.streak} caption="Day streak" numberClassName="text-[34px] md:text-[44px]" />
                <StreakFlame streak={progress.streak} size={30} />
              </div>
            </div>
          </div>

          <motion.div variants={listContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-8 flex flex-col gap-3">
            <motion.div variants={listItem} className="rounded-[20px] border border-border bg-surface p-5 edge-highlight">
              <div className="flex items-center justify-between">
                <MonoLabel>Lv.{lvl.level} · {lvl.name}</MonoLabel>
                <MonoLabel>{lvl.next ? `${lvl.next.xp - progress.xp} XP to ${lvl.next.name}` : "Max level"}</MonoLabel>
              </div>
              <ProgressBar value={lvl.progress} className="mt-4 h-1" />
            </motion.div>

            <motion.div variants={listItem} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
              <ProgressRing value={done / progress.tasksToday} size={84}>
                <span className="font-display text-xl font-semibold tabular-nums">{done}/{progress.tasksToday}</span>
              </ProgressRing>
              <div className="min-w-0">
                <MonoLabel>Today's goal</MonoLabel>
                <p className="mt-1 line-clamp-2 font-body text-[16px] font-semibold">{progress.todayTopic}</p>
                <button type="button" onClick={completeTask} disabled={done >= progress.tasksToday}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-raised px-4 text-[14px] font-semibold transition-colors hover:border-foreground/20 disabled:text-success">
                  <Check className="size-4" /> {done >= progress.tasksToday ? "Day complete" : "Go to the next step"}
                </button>
              </div>
            </motion.div>

            <motion.button variants={listItem} type="button" onClick={() => setSheet(true)} className="flex min-h-[56px] items-center justify-between rounded-[20px] border border-border bg-surface px-5 text-left edge-highlight">
              <span className="flex items-center gap-3"><Snowflake className="size-[18px] text-info" /><span className="font-body text-[15px] font-semibold">Streak freeze</span></span>
              <MonoLabel>{progress.freezesLeft} left this week</MonoLabel>
            </motion.button>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: dur.large, ease: ease.enter }}
            className="mt-10 rounded-[20px] border border-border p-6 edge-highlight bg-ember-halo">
            <MonoLabel>— Tomorrow</MonoLabel>
            <p className="mt-3 font-display text-[30px] font-semibold leading-[1] tracking-[-0.03em]">{progress.tomorrowTopic}</p>
            <p className="mt-4 text-[15px] text-muted-foreground">See you tomorrow. Your tree is waiting.</p>
          </motion.div>

          <div className="mt-8">
            <Button className="w-full" onClick={() => setSheet(true)}>How the tree grows</Button>
          </div>
        </section>
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="How your tree grows">
        <ul className="flex flex-col gap-3 text-[15px]">
          <li className="flex items-center gap-3"><span className="size-2.5 rounded-full bg-ember" /> Every completed day adds ember leaves.</li>
          <li className="flex items-center gap-3"><span className="size-2.5 rounded-full bg-xp" /> Revision days and shared skills glow gold.</li>
          <li className="flex items-center gap-3"><span className="size-2.5 rounded-full bg-ember-b" /> Your 2nd role grows as a smaller side branch.</li>
          <li className="flex items-center gap-3"><span className="size-2.5 rounded-full bg-foreground" /> Projects bloom as small bursts of light.</li>
          <li className="flex items-center gap-3"><Snowflake className="size-3.5 text-info" /> One streak freeze each week keeps your streak safe on a missed day.</li>
        </ul>
      </BottomSheet>

      {burst && <XPBurst from={burst.from} to={burst.to} amount={50} onDone={() => setBurst(null)} />}
    </main>
  );
}
