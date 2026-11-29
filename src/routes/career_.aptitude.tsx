import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Timer, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { Card, CareerScreen, Pill, ScoreRing, useXpBurst } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { aptSetById, setsFor, TRACKS, type AptSet, type TrackId } from "@/data/aptitude";
import type { AptAttempt } from "@/lib/career";
import { dur, ease, listContainer, listItem, spring, vibrate } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/aptitude")({
  head: () => pageHead("Aptitude & placement prep", "Quantitative, logical and verbal practice sets with timers and step-by-step solutions."),
  component: AptitudePage,
});

function AptitudePage() {
  const { career } = useApp();
  const [track, setTrack] = useState<TrackId>("quant");
  const [active, setActive] = useState<AptSet | null>(null);
  const t = TRACKS.find((x) => x.id === track)!;
  const attempts = career.aptitude.filter((a) => aptSetById(a.setId)?.track === track);

  if (active) return <Runner set={active} minutes={t.minutes} onExit={() => setActive(null)} />;

  return (
    <CareerScreen label="— Aptitude" title={["Speed comes", "from practice."]} intro="Most campus drives start with an aptitude test. 10 questions per set, with a timer and full solutions.">
      <div className="flex gap-2 overflow-x-auto pb-1">{TRACKS.map((x) => <Pill key={x.id} active={x.id === track} onClick={() => setTrack(x.id)}>{x.name}</Pill>)}</div>
      <p className="mt-3 text-[13px] text-muted-foreground">{t.topics.join(" · ")}</p>

      <Card className="mt-5">
        <MonoLabel>— Accuracy history</MonoLabel>
        <HistoryChart attempts={attempts.slice(-10)} />
      </Card>

      <motion.ul key={track} variants={listContainer} initial="hidden" animate="show" className="mt-5 space-y-3">
        {setsFor(track).map((s) => {
          const tries = career.aptitude.filter((a) => a.setId === s.id);
          const best = tries.reduce((m, a) => Math.max(m, a.correct), -1);
          return (
            <motion.li key={s.id} variants={listItem}>
              <button type="button" onClick={() => setActive(s)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[20px] border border-border bg-surface p-4 text-left edge-highlight">
                <span className="grid size-12 place-items-center rounded-[14px] bg-foreground/5 font-mono text-[13px]">{String(s.n).padStart(2, "0")}</span>
                <span className="min-w-0"><span className="block text-[15px] font-semibold">Set {s.n} · {s.title}</span><span className="block text-[13px] text-muted-foreground">{best >= 0 ? `Best ${best}/10 · ${tries.length} tries` : `10 questions · ${t.minutes} min`}</span></span>
                <ChevronRight className="size-5 text-muted-foreground" />
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
    </CareerScreen>
  );
}

function HistoryChart({ attempts }: { attempts: AptAttempt[] }) {
  if (!attempts.length) return <p className="mt-3 text-[14px] text-muted-foreground">Finish a set to see your accuracy here.</p>;
  const W = 300, H = 90, pad = 6;
  const pts = attempts.map((a, i) => [pad + (attempts.length === 1 ? (W - 2 * pad) / 2 : (i / (attempts.length - 1)) * (W - 2 * pad)), H - pad - (a.correct / a.total) * (H - 2 * pad)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const last = attempts[attempts.length - 1]!;
  return (
    <div className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-[90px] w-full" role="img" aria-label={`Accuracy over ${attempts.length} attempts, latest ${Math.round((last.correct / last.total) * 100)}%`}>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={H - pad - g * (H - 2 * pad)} y2={H - pad - g * (H - 2 * pad)} stroke="currentColor" className="text-foreground/10" strokeDasharray="2 4" />)}
        <motion.path d={d} fill="none" stroke="var(--ember-a)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: ease.enter }} />
        {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="var(--ember-b)" />)}
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground"><span>{attempts.length} attempts</span><span>Latest {Math.round((last.correct / last.total) * 100)}%</span></div>
    </div>
  );
}

function Runner({ set, minutes, onExit }: { set: AptSet; minutes: number; onExit: () => void }) {
  const { updateCareer } = useApp();
  const { fire, node } = useXpBurst();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [left, setLeft] = useState(minutes * 60);
  const [done, setDone] = useState(false);
  const started = useRef(Date.now());
  const q = set.questions[i];
  const chosen = answers[i];

  useEffect(() => {
    if (done) return;
    const t = window.setInterval(() => setLeft((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [done]);
  useEffect(() => { if (left === 0 && !done) finish(answers); });

  function finish(a: number[]) {
    if (done) return;
    const correct = set.questions.filter((x, k) => a[k] === x.correct).length;
    updateCareer((s) => ({ ...s, aptitude: [...s.aptitude, { setId: set.id, at: new Date().toISOString(), correct, total: set.questions.length, seconds: Math.round((Date.now() - started.current) / 1000) }].slice(-200) }));
    setDone(true);
    fire(null, 20 + correct * 5);
  }
  const choose = (k: number) => {
    if (chosen !== undefined) return;
    const next = [...answers]; next[i] = k; setAnswers(next);
    vibrate(k === q?.correct ? 12 : [8, 40, 8]);
  };

  if (done) {
    const correct = set.questions.filter((x, k) => answers[k] === x.correct).length;
    return (
      <CareerScreen label={`— Set ${set.n} result`} title={[`${correct} out of 10.`, correct >= 8 ? "Excellent." : correct >= 5 ? "Good progress." : "Keep practising."]}>
        {node}
        <div className="flex justify-center"><ScoreRing value={correct * 10} size={150} stroke={10} tone={correct >= 7 ? "success" : "xp"}><span className="font-display text-[40px] font-semibold">{correct * 10}%</span></ScoreRing></div>
        <MonoLabel className="mb-3 mt-8 block">— Review</MonoLabel>
        <ul className="space-y-3">
          {set.questions.map((x, k) => (
            <li key={x.id} className="rounded-[18px] border border-border bg-surface p-4">
              <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-[14px] font-semibold">{answers[k] === x.correct ? <Check className="size-4 text-success" /> : <X className="size-4 text-ember" />}<span>{x.question}</span></p>
              <p className="mt-2 text-[13px] text-success">Answer: {x.options[x.correct]}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{x.solution}</p>
            </li>
          ))}
        </ul>
        <Button className="mt-6 w-full" onClick={onExit}>Back to sets</Button>
      </CareerScreen>
    );
  }
  if (!q) return null;
  return (
    <CareerScreen label={`— Set ${set.n} · ${String(i + 1).padStart(2, "0")} / 10`} title={[set.title]}>
      <div className="flex items-center justify-between">
        <span className={cn("inline-flex items-center gap-1.5 font-mono text-[13px] tabular-nums", left < 60 && "text-ember")}><Timer className="size-4" />{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
        <div className="flex gap-1">{set.questions.map((x, k) => <span key={x.id} className={cn("h-1.5 w-4 rounded-full", k < i ? (answers[k] === x.correct ? "bg-success" : "bg-ember") : k === i ? "bg-foreground" : "bg-foreground/15")} />)}</div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-6">
          <p className="text-[18px] font-semibold leading-snug">{q.question}</p>
          <div className="mt-5 space-y-2.5">
            {q.options.map((o, k) => {
              const state = chosen === undefined ? "idle" : k === q.correct ? "right" : k === chosen ? "wrong" : "dim";
              return (
                <motion.button key={o} type="button" onClick={() => choose(k)} whileTap={chosen === undefined ? { scale: 0.98 } : {}} transition={{ ...spring.snappy, x: { duration: 0.4, ease: "easeInOut" } }} disabled={chosen !== undefined}
                  animate={state === "wrong" ? { x: [0, -6, 6, -4, 0] } : {}}
                  className={cn("grid min-h-12 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-[16px] border px-4 py-3 text-left text-[15px]",
                    state === "right" ? "border-success/60 bg-success/10" : state === "wrong" ? "border-ember/60 bg-ember/10" : state === "dim" ? "border-border opacity-60" : "border-border bg-surface")}>
                  <span className="font-mono text-[12px] text-muted-foreground">{"ABCD"[k]}</span><span>{o}</span>
                </motion.button>
              );
            })}
          </div>
          {chosen !== undefined && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.small }}>
              <Card className="mt-4 p-4"><MonoLabel className={chosen === q.correct ? "text-success" : "text-ember"}>{chosen === q.correct ? "Correct" : "Not quite"} · Solution</MonoLabel><p className="mt-2 text-[14px] leading-relaxed">{q.solution}</p></Card>
              <Button className="mt-4 w-full" onClick={() => (i + 1 < set.questions.length ? setI(i + 1) : finish(answers))}>{i + 1 < set.questions.length ? "Next question" : "See my score"}</Button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      <button type="button" onClick={onExit} className="mt-6 min-h-11 w-full text-[13px] text-muted-foreground">Leave set</button>
    </CareerScreen>
  );
}
