import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, Snowflake, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FlagTag, MonoLabel, Mountain, StreakFlame, ThemeToggle, XPBurst } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ActivityStrip, CatchUpBanner, TaskRow } from "@/components/pf/LearnBits";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { ProgressBar, ProgressRing } from "@/components/pf/Progress";
import { AnimatedNumber } from "@/components/pf/AnimatedNumber";
import { TabScreen } from "@/components/pf/TabScreen";
import { InstallCard } from "@/components/pf/PwaBits";
import { useApp } from "@/context/app-store";
import { roleById } from "@/data/roles";
import { topicById } from "@/data/topics";
import { useDayComplete } from "@/hooks/use-day-complete";
import { dur, ease, listContainer, listItem, vibrate } from "@/lib/motion";
import { dayTitle } from "@/lib/plan";
import { dayTasks, levelForXp, XP } from "@/lib/progress";
import { InboxBell } from "@/components/pf/InboxBits";
import { canTick } from "@/lib/dayRules";
import { cn } from "@/lib/utils";
import { WelcomeBack } from "@/components/pf/WelcomeBack";
import { AppGuide } from "@/components/pf/AppGuide";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Today — PathFinder" },
      { name: "description", content: "Your learning day: today's topics, tasks, streak and XP." },
      { property: "og:title", content: "Today — PathFinder" },
      { property: "og:description", content: "Your learning day: today's topics, tasks, streak and XP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function greeting(h: number) {
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function HomePage() {
  const { profile, plan, currentDay, learn, toggleTask, hydrated, displayRoleIds } = useApp();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const first = profile.name.trim().split(/\s+/)[0] || "there";
  const day = plan[currentDay - 1];
  const finished = learn.doneCount >= plan.length && plan.length > 0;
  const tasks = day ? dayTasks(day.kind) : [];
  const doneIds = learn.tasks[String(currentDay)] ?? [];
  const allDone = tasks.length > 0 && tasks.every((t) => doneIds.includes(t.id));
  const pct = plan.length ? learn.doneCount / plan.length : 0;
  const lvl = levelForXp(learn.xp);
  const role = day ? roleById(day.roleId) : undefined;
  const xpRef = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState<null | { from: { x: number; y: number }; to: { x: number; y: number } }>(null);
  const { complete, overlay } = useDayComplete();

  const navigate = useNavigate();
  const onTask = (id: string) => (e: React.MouseEvent) => {
    // Video, quiz and practice are done on the day page (open / pass / submit), never by a tick here.
    if (!canTick(id)) { void navigate({ to: "/day/$day", params: { day: String(currentDay) } }); return; }
    const on = toggleTask(currentDay, id);
    if (on) {
      const t = xpRef.current?.getBoundingClientRect();
      setBurst({ from: { x: e.clientX - 30, y: e.clientY - 14 }, to: { x: (t?.left ?? 0) + 10, y: (t?.top ?? 0) + 6 } });
      vibrate([10, 30, 14]);
    }
  };

  return (
    <TabScreen>
      <header className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 lg:pt-4">
        <Mountain priority className="absolute -bottom-16 -right-4 w-[clamp(146px,45vw,176px)] lg:-bottom-16 lg:right-6 lg:w-[clamp(250px,26vw,380px)]" />
        <div className="relative min-w-0">
          <MonoLabel>— {now ? now.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" }) : "Today"}</MonoLabel>
          <h1 className="mt-2 font-display whitespace-nowrap text-[clamp(37px,11.2vw,44px)] font-medium leading-[1.06] tracking-[-0.022em] lg:text-[clamp(56px,5.6vw,82px)]">
            {now ? greeting(now.getHours()) : "Hello"},<br /><span className="text-ember-line inline-block max-w-[62vw] truncate lg:max-w-[560px]">{first}.</span>
          </h1>
        </div>
        <div className="relative flex items-center gap-2"><InboxBell /><ThemeToggle /></div>
      </header>

      <div className="relative">
        <WelcomeBack />
        <div className="mt-5"><CatchUpBanner /></div>
        <InstallCard />
      </div>

      <motion.div variants={listContainer} initial="hidden" animate="show" className="relative mt-5 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-4">
        <motion.div variants={listItem} className="rounded-[20px] border border-border bg-surface p-4 edge-highlight">
          <div className="flex items-end gap-1">
            <span className="font-display text-[56px] font-medium leading-none tabular-nums"><AnimatedNumber value={learn.streak} /></span>
            <StreakFlame streak={learn.streak} size={30} />
          </div>
          <MonoLabel className="mt-3 block text-foreground">Day streak</MonoLabel>
          <p className="mt-2 flex items-center gap-1.5 text-[14px] font-semibold text-info"><Snowflake className="size-3.5" /> {learn.freezesLeft} freeze left</p>
        </motion.div>
        <motion.div variants={listItem} className="grid place-items-center rounded-[20px] border border-border bg-surface p-4 edge-highlight">
          <ProgressRing value={pct} size={104} stroke={8}>
            <span className="font-display text-[28px] font-medium tabular-nums"><AnimatedNumber value={pct * 100} />%</span>
          </ProgressRing>
          <MonoLabel className="mt-2">{learn.doneCount} / {plan.length} days</MonoLabel>
        </motion.div>
        <motion.div variants={listItem} ref={xpRef} className="rounded-[20px] border border-border bg-surface p-4 edge-highlight">
          <MonoLabel className="text-foreground">Lv.{lvl.level} · {lvl.name}</MonoLabel>
          <p className="mt-2 font-display text-[48px] font-medium leading-none text-xp tabular-nums"><AnimatedNumber value={learn.xp} /></p>
          <ProgressBar value={lvl.progress} className="mt-3 h-[7px]" />
          <p className="mt-2 text-[14px] text-muted-foreground">{lvl.next ? `${lvl.next.xp - learn.xp} XP to ${lvl.next.name}` : "Max level"}</p>
        </motion.div>
        <motion.div variants={listItem}>
          <Link to="/progress" aria-label="Open your Growth Tree" className="relative block h-full min-h-[176px] overflow-hidden rounded-[20px] border border-border bg-surface edge-highlight">
            {hydrated && <ParticleScene spec={{ kind: "tree", days: learn.doneCount, total: Math.max(plan.length, 1), ...(displayRoleIds[1] ? { second: { side: -1 as const, shared: 0.2 } } : {}) }} density={0.45} size={46} />}
            <span className="absolute bottom-3 left-3"><MonoLabel className="text-[15px] font-bold text-foreground">Growth tree</MonoLabel></span>
            <ArrowRight className="absolute right-3 top-3 size-4 text-muted-foreground" />
          </Link>
        </motion.div>
      </motion.div>

      {/* The one standout: today's card */}
      {day && !finished ? (
        <motion.section data-tour="today" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.large, ease: ease.enter, delay: 0.2 }}
          className="relative mt-10 rounded-[24px] border border-ember/50 bg-raised p-5 shadow-ember edge-highlight lg:p-8">
          <FlagTag className="absolute -top-[19px] left-5 lg:left-8">Today · Day {day.n}</FlagTag>
          <div className="flex items-center justify-end gap-3">
            <MonoLabel className="flex items-center gap-1"><Clock className="size-3" /> {day.minutes} min</MonoLabel>
          </div>
          <div className="mt-3 flex items-start gap-2">
            {day.kind === "project" ? <Trophy className="mt-1 size-5 shrink-0 text-xp" /> : day.kind === "revision" ? <BookOpen className="mt-1 size-5 shrink-0 text-xp" /> : null}
            <h2 className="font-display text-[38px] font-semibold leading-[1.06] lg:text-[48px] tracking-[-0.02em]">{dayTitle(day)}</h2>
          </div>
          {role && <p className="mt-2 text-[15px] text-muted-foreground">{role.name}{day.shared ? " · shared skill" : ""}</p>}
          {day.kind === "learn" && day.topicIds.length > 1 && (
            <ul className="mt-3 flex flex-col gap-1 text-[15px] text-muted-foreground">
              {day.topicIds.map((id) => <li key={id}>· {topicById(id)?.title} — {topicById(id)?.minutes} min</li>)}
            </ul>
          )}
          <div className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
            {tasks.map((t) => <TaskRow key={t.id} label={t.label} reward={`+${XP.task} XP`} done={doneIds.includes(t.id)} onToggle={onTask(t.id)} />)}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to="/day/$day" params={{ day: String(day.n) }} className={cn("inline-flex min-h-[52px] items-center justify-center rounded-full text-[16px] font-bold", allDone ? "border border-border bg-surface edge-highlight" : "bg-cta text-cta-foreground shadow-cta")}>Open day</Link>
            <Button variant={allDone ? "primary" : "secondary"} className="text-[16px] disabled:opacity-70" onClick={() => complete(day.n)} disabled={!allDone}>{allDone ? "Complete day" : `${doneIds.length}/3 done`}</Button>
          </div>
        </motion.section>
      ) : (
        <section className="mt-5 rounded-[24px] border border-border bg-surface p-6 edge-highlight">
          <MonoLabel>— Plan complete</MonoLabel>
          <p className="mt-2 font-display text-[28px] font-semibold leading-none">You finished every day.</p>
        </section>
      )}

      <div className="lg:mt-4 lg:grid lg:grid-cols-2 lg:gap-4 lg:[&>section]:mt-0">
      {plan[currentDay] && (
        <section className="mt-4 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
          <MonoLabel>— Tomorrow</MonoLabel>
          <p className="mt-2 font-display text-[26px] font-semibold leading-[1.06] tracking-[-0.01em]">{dayTitle(plan[currentDay])}</p>
        </section>
      )}

      <section className="mt-4 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
        <MonoLabel>— Last 7 days</MonoLabel>
        <div className="mt-4"><ActivityStrip /></div>
      </section>
      </div>

      {burst && <XPBurst from={burst.from} to={burst.to} amount={XP.task} onDone={() => setBurst(null)} />}
      {overlay}
      <AppGuide />
    </TabScreen>
  );
}
