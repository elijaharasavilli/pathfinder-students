import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { MonoLabel, StreakFlame } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { RevealText } from "@/components/pf/RevealText";
import { StatNumber } from "@/components/pf/StatNumber";
import { useApp } from "@/context/app-store";
import { skillById } from "@/data/skills";
import { topicById } from "@/data/topics";
import { DRAG_ELASTIC, dur, ease } from "@/lib/motion";
import { WEEK_LEN } from "@/lib/plan";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/recap")({
  validateSearch: (s: Record<string, unknown>): { week?: number } => {
    const w = Number(s["week"]);
    return Number.isFinite(w) && w > 0 ? { week: Math.floor(w) } : {};
  },
  head: () => ({
    meta: [
      { title: "Weekly recap — PathFinder" },
      { name: "description", content: "Your week in learning: days, minutes, streak and top skill." },
      { property: "og:title", content: "Weekly recap — PathFinder" },
      { property: "og:description", content: "Your week in learning: days, minutes, streak and top skill." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecapPage,
});

function RecapPage() {
  const { week: wParam } = Route.useSearch();
  const { learn, plan } = useApp();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const week = wParam ?? Math.max(1, Math.floor(learn.doneCount / WEEK_LEN) || 1);
  const days = plan.filter((d) => d.week === week);
  const done = days.filter((d) => d.n <= learn.doneCount);
  const minutes = done.reduce((s, d) => s + d.minutes, 0);
  const skillMin = new Map<string, number>();
  for (const d of done) for (const id of d.topicIds) { const t = topicById(id); if (t) skillMin.set(t.skillId, (skillMin.get(t.skillId) ?? 0) + t.minutes); }
  const topSkill = [...skillMin.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const weak = learn.weak.map((id) => topicById(id)?.title).filter((x): x is string => !!x);

  const cards: ReactNode[] = [
    <Card key="days" label={`— Week ${String(week).padStart(2, "0")} · Recap`}>
      <RevealText lines={["Your week,", "wrapped."]} className="display-hero text-[60px]" lineClassName={(i) => (i === 1 ? "text-ember-gradient" : "")} />
      <div className="mt-10"><StatNumber value={done.length} suffix={` / ${days.length || WEEK_LEN}`} caption="Days completed" numberClassName="text-[88px]" /></div>
    </Card>,
    <Card key="min" label="— Time invested">
      <StatNumber value={minutes} caption="Minutes learned" numberClassName="text-[96px] text-xp" />
      <p className="mt-6 text-[17px] text-muted-foreground">That's {Math.round(minutes / 60 * 10) / 10} hours of real focus.</p>
    </Card>,
    <Card key="streak" label="— Consistency">
      <div className="flex items-end gap-3"><StatNumber value={learn.bestStreak} caption="Best streak" numberClassName="text-[96px]" /><StreakFlame streak={learn.bestStreak} size={64} /></div>
      <p className="mt-6 text-[17px] text-muted-foreground">Current streak: {learn.streak} days.</p>
    </Card>,
    <Card key="skill" label="— Top skill this week">
      <p className="display-hero text-[60px] text-ember-gradient">{topSkill ? skillById(topSkill)?.name : "Getting started"}</p>
      <p className="mt-6 text-[17px] text-muted-foreground">You spent the most time here.</p>
    </Card>,
    <Card key="weak" label="— To revise">
      {weak.length ? (
        <ul className="flex flex-col gap-3">{weak.slice(0, 5).map((w) => <li key={w} className="rounded-[16px] border border-xp/50 bg-surface px-4 py-3 text-[17px] font-semibold">{w}</li>)}</ul>
      ) : <p className="display-hero text-[48px]">Nothing to review. Clean week.</p>}
      <p className="mt-6 text-[15px] text-muted-foreground">These come back on your next revision day.</p>
    </Card>,
    <Card key="tree" label="— Your Growth Tree">
      <div className="relative h-[52dvh]"><ParticleScene spec={{ kind: "tree", days: learn.doneCount, total: Math.max(plan.length, 1) }} density={0.6} /></div>
      <p className="mt-4 text-[17px] text-muted-foreground">{learn.doneCount} days of leaves so far.</p>
    </Card>,
    <Card key="next" label="— Next">
      <RevealText lines={[`Week ${week + 1}`, "starts now."]} className="display-hero text-[64px]" lineClassName={(i) => (i === 1 ? "text-ember-gradient" : "")} />
      <Button className="mt-10 w-full" onClick={() => void navigate({ to: "/home" })}>Let's go</Button>
    </Card>,
  ];
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (d: number) => { const n = Math.min(cards.length - 1, Math.max(0, i + d)); if (n !== i) { setDir(d); setI(n); } };

  return (
    <main className="relative min-h-dvh overflow-hidden bg-background grain">
      <div className="absolute inset-0 bg-ember-halo opacity-60" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-[max(env(safe-area-inset-top),16px)]">
        <div className="flex gap-1.5" aria-hidden>
          {cards.map((_, k) => (
            <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-foreground/15">
              <motion.span className="block h-full origin-left bg-foreground" initial={false} animate={{ scaleX: k <= i ? 1 : 0 }} transition={{ duration: dur.medium, ease: ease.move }} />
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <MonoLabel>{i + 1} / {cards.length}</MonoLabel>
          <button type="button" aria-label="Close recap" onClick={() => void navigate({ to: "/profile" })} className="grid size-12 place-items-center rounded-full border border-border bg-surface/60"><X className="size-[18px]" /></button>
        </div>
        <div className="relative flex-1">
          <AnimatePresence mode="popLayout" custom={dir} initial={false}>
            <motion.div key={i} custom={dir}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir * 60 }} animate={{ opacity: 1, x: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir * -40 }}
              transition={{ duration: dur.large, ease: ease.enter }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={DRAG_ELASTIC}
              onDragEnd={(_e, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1); }}
              className="absolute inset-0">
              {cards[i]}
            </motion.div>
          </AnimatePresence>
          <button type="button" aria-label="Previous card" onClick={() => go(-1)} className={cn("absolute bottom-28 top-0 left-0 w-1/4", i === 0 && "pointer-events-none")} />
          <button type="button" aria-label="Next card" onClick={() => go(1)} className={cn("absolute bottom-28 top-0 right-0 w-1/4", i === cards.length - 1 && "pointer-events-none")} />
        </div>
      </div>
    </main>
  );
}

function Card({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex h-full flex-col justify-center py-8">
      <MonoLabel>{label}</MonoLabel>
      <div className="mt-6">{children}</div>
    </section>
  );
}
