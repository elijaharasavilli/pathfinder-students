import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Layers, ListChecks, Mic, RotateCcw, Sparkles, TriangleAlert } from "lucide-react";
import { AiInterview } from "@/components/pf/AiInterview";
import { useEffect, useMemo, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { Card, CareerScreen, fireConfetti, Pill, ScoreRing, useXpBurst } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { GROUP_LABEL, questionsFor, type InterviewQ, type QGroup } from "@/data/interview";
import { useCareer } from "@/hooks/use-career";
import { mockScore, type Rating } from "@/lib/career";
import { DRAG_ELASTIC, dur, ease, listContainer, listItem, spring, vibrate } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/interview")({
  head: () => pageHead("Interview prep", "Real fresher interview questions for your role, flashcards, a timed mock and an AI interview scored by Bunny."),
  component: InterviewPage,
});

type Mode = "ai" | "list" | "cards" | "mock";
const DIFF_TONE = { easy: "bg-success/15 text-success", medium: "bg-xp/15 text-xp", hard: "bg-ember/15 text-ember" } as const;

function InterviewPage() {
  const { role1, role2, practicedFor } = useCareer();
  const roles = [role1, role2].filter((r): r is NonNullable<typeof r> => !!r);
  const [pick, setPick] = useState(0);
  const [mode, setMode] = useState<Mode>("ai");
  const role = roles[pick] ?? roles[0];
  const qs = useMemo(() => (role ? questionsFor(role.id) : []), [role]);
  if (!role) return null;
  const n = practicedFor(role.id);

  return (
    <CareerScreen label="— Interview prep" title={["Say it out loud,", "then say it better."]}>
      {roles.length > 1 && <div className="mb-4 flex gap-2 overflow-x-auto">{roles.map((r, i) => <Pill key={r.id} active={i === pick} onClick={() => setPick(i)}>{r.name}</Pill>)}</div>}
      <div className="flex items-center justify-between gap-3">
        <MonoLabel>— {n} / {qs.length} practiced</MonoLabel>
        <div className="h-[3px] w-24 overflow-hidden rounded-full bg-foreground/10"><motion.div className="h-full origin-left bg-success" animate={{ scaleX: n / Math.max(1, qs.length) }} transition={{ duration: 0.6, ease: ease.move }} /></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4" role="tablist" aria-label="Practice mode">
        {([["ai", "AI interview", Sparkles], ["list", "Questions", ListChecks], ["cards", "Flashcards", Layers], ["mock", "Self mock", Mic]] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)}
            className={cn("relative flex min-h-12 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold", mode === id ? "text-foreground" : "text-muted-foreground")}>
            {mode === id && <motion.span layoutId="iv-tab" className="absolute inset-0 rounded-full border border-ember/50 bg-ember/10" transition={spring.snappy} />}
            <Icon className="relative size-4" /><span className="relative">{label}</span>
          </button>
        ))}
      </div>
      <div className="mt-6">
        {mode === "ai" && <AiInterview key={role.id} qs={qs} roleId={role.id} roleName={role.name} />}
        {mode === "list" && <QuestionList qs={qs} />}
        {mode === "cards" && <Flashcards key={role.id} qs={qs} />}
        {mode === "mock" && <Mock key={role.id} qs={qs} roleId={role.id} />}
      </div>
    </CareerScreen>
  );
}

function usePracticed() {
  const { career, updateCareer } = useApp();
  const set = (id: string, on: boolean) => updateCareer((s) => ({ ...s, practiced: on ? [...new Set([...s.practiced, id])] : s.practiced.filter((x) => x !== id) }));
  return { practiced: career.practiced, set };
}

function QuestionList({ qs }: { qs: InterviewQ[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const { practiced, set } = usePracticed();
  return (
    <div className="space-y-8">
      {(["f", "p", "h"] as QGroup[]).map((g) => (
        <section key={g}>
          <MonoLabel className="mb-3 block">— {GROUP_LABEL[g]} · {qs.filter((q) => q.group === g).length}</MonoLabel>
          <motion.ul variants={listContainer} initial="hidden" animate="show" className="space-y-3">
            {qs.filter((q) => q.group === g).map((q) => {
              const isOpen = open === q.id, on = practiced.includes(q.id);
              return (
                <motion.li key={q.id} variants={listItem} className={cn("rounded-[20px] border bg-surface edge-highlight", on ? "border-success/40" : "border-border")}>
                  <button type="button" onClick={() => setOpen(isOpen ? null : q.id)} aria-expanded={isOpen} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 text-left">
                    <span className="min-w-0">
                      <span className="flex items-center gap-2"><span className={cn("rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]", DIFF_TONE[q.difficulty])}>{q.difficulty}</span>{on && <Check className="size-4 text-success" />}</span>
                      <span className="mt-2 block text-[15px] font-semibold leading-snug">{q.question}</span>
                    </span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={spring.snappy} className="mt-1"><ChevronDown className="size-5 text-muted-foreground" /></motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: dur.medium, ease: ease.enter }} className="overflow-hidden">
                        <div className="border-t border-border px-4 pb-4 pt-3">
                          <Outline q={q} />
                          <button type="button" onClick={() => { set(q.id, !on); if (!on) vibrate(10); }} aria-pressed={on}
                            className={cn("mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border text-[14px] font-semibold", on ? "border-success/50 bg-success/10 text-success" : "border-border bg-raised")}>
                            <Check className="size-4" /> {on ? "Practiced" : "Mark as practiced"}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>
      ))}
    </div>
  );
}

function Outline({ q }: { q: InterviewQ }) {
  return (
    <>
      <MonoLabel>Answer outline</MonoLabel>
      <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed">{q.outline.map((p) => <li key={p} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2"><span className="mt-2 size-1.5 rounded-full bg-ember" /><span>{p}</span></li>)}</ul>
      <p className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-[14px] bg-xp/10 p-3 text-[13px] leading-relaxed"><TriangleAlert className="mt-0.5 size-4 text-xp" /><span><span className="font-semibold">Avoid: </span>{q.mistake}</span></p>
    </>
  );
}

function Flashcards({ qs }: { qs: InterviewQ[] }) {
  const [queue, setQueue] = useState<string[]>(() => qs.map((q) => q.id));
  const [flipped, setFlipped] = useState(false);
  const [got, setGot] = useState(0);
  const { set } = usePracticed();
  const reduced = useReducedMotion();
  const q = qs.find((x) => x.id === queue[0]);
  const next = (ok: boolean) => {
    if (!q) return;
    vibrate(ok ? 12 : 6);
    if (ok) { set(q.id, true); setGot((g) => g + 1); }
    setFlipped(false);
    setQueue((qq) => (ok ? qq.slice(1) : [...qq.slice(1), qq[0]!]));
  };
  if (!q) return (
    <Card className="text-center">
      <p className="font-display text-[28px] font-semibold">Deck done.</p>
      <p className="mt-2 text-muted-foreground">{got} cards marked as got it.</p>
      <Button variant="secondary" className="mt-5 w-full" icon={<RotateCcw className="size-4" />} onClick={() => { setQueue(qs.map((x) => x.id)); setGot(0); }}>Start again</Button>
    </Card>
  );
  return (
    <div>
      <MonoLabel className="mb-3 block">— {queue.length} left · swipe right = got it, left = review again</MonoLabel>
      <div className="relative h-[380px] [perspective:1200px]">
        <AnimatePresence mode="popLayout">
          <motion.div key={q.id + queue.length} className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
            initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring.smooth}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={DRAG_ELASTIC * 3}
            onDragEnd={(_e, info) => { if (info.offset.x > 90) next(true); else if (info.offset.x < -90) next(false); }}
            onClick={() => setFlipped((f) => !f)}>
            <motion.div className="relative h-full w-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={reduced ? { duration: 0 } : spring.smooth}>
              <div className="absolute inset-0 flex flex-col justify-between rounded-[24px] border border-ember/40 bg-raised p-6 shadow-ember [backface-visibility:hidden]">
                <MonoLabel>{GROUP_LABEL[q.group]} · {q.difficulty}</MonoLabel>
                <p className="font-display text-[26px] font-semibold leading-[1.1]">{q.question}</p>
                <MonoLabel>Tap to flip</MonoLabel>
              </div>
              <div className="absolute inset-0 overflow-y-auto rounded-[24px] border border-border bg-surface p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]"><Outline q={q} /></div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={() => next(false)}>Review again</Button>
        <Button onClick={() => next(true)} magnetic={false}>Got it</Button>
      </div>
    </div>
  );
}

const MOCK_SECONDS = 120;
function pickMock(qs: InterviewQ[]) {
  const take = (g: QGroup, n: number) => [...qs.filter((q) => q.group === g)].sort(() => Math.random() - 0.5).slice(0, n);
  return [...take("f", 4), ...take("p", 3), ...take("h", 1)];
}

function Mock({ qs, roleId }: { qs: InterviewQ[]; roleId: string }) {
  const { updateCareer } = useApp();
  const { fire, node } = useXpBurst();
  const [list, setList] = useState<InterviewQ[] | null>(null);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(MOCK_SECONDS);
  const [show, setShow] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const q = list?.[i];

  useEffect(() => {
    if (!list || show || !q) return;
    const t = window.setInterval(() => setLeft((s) => { if (s <= 1) { setShow(true); vibrate([20, 40, 20]); return 0; } return s - 1; }), 1000);
    return () => window.clearInterval(t);
  }, [list, show, q]);

  const start = () => { setList(pickMock(qs)); setI(0); setLeft(MOCK_SECONDS); setShow(false); setRatings({}); };
  const rate = (r: Rating, e: React.MouseEvent) => {
    if (!q || !list) return;
    const next = { ...ratings, [q.id]: r };
    setRatings(next);
    if (i + 1 < list.length) { setI(i + 1); setLeft(MOCK_SECONDS); setShow(false); return; }
    const score = mockScore(Object.values(next));
    updateCareer((s) => ({ ...s, mocks: [...s.mocks, { at: new Date().toISOString(), roleId, ratings: next, score }].slice(-30) }));
    setI(i + 1);
    fire(e, 100);
    fireConfetti();
  };

  if (!list) return (
    <Card className="text-center">
      <Mic className="mx-auto size-8 text-ember" />
      <p className="mt-3 font-display text-[26px] font-semibold">8 questions, 2 minutes each.</p>
      <p className="mt-2 text-[14px] text-muted-foreground">4 fundamentals, 3 practical, 1 HR. Answer out loud, then rate yourself honestly.</p>
      <Button className="mt-6 w-full" onClick={start}>Start mock interview</Button>
    </Card>
  );

  if (!q) {
    const vals = Object.values(ratings);
    const score = mockScore(vals);
    const strengths = list.filter((x) => ratings[x.id] === "nailed");
    const revisit = list.filter((x) => ratings[x.id] === "need");
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring.smooth}>
        {node}
        <Card className="border-ember/50 text-center shadow-ember">
          <MonoLabel>— Mock complete · +100 XP</MonoLabel>
          <div className="mt-4 flex justify-center"><ScoreRing value={score} size={150} stroke={10}><span className="font-display text-[40px] font-semibold tabular-nums">{score}%</span></ScoreRing></div>
          <p className="mt-4 font-display text-[24px] font-semibold">{score >= 75 ? "Interview ready energy." : score >= 45 ? "Solid start. Keep going." : "Every pro started here."}</p>
        </Card>
        {strengths.length > 0 && <div className="mt-5"><MonoLabel className="mb-2 block">— Strengths</MonoLabel><ul className="space-y-2">{strengths.map((x) => <li key={x.id} className="rounded-[16px] border border-success/30 bg-success/5 p-3 text-[14px]">{x.question}</li>)}</ul></div>}
        {revisit.length > 0 && <div className="mt-5"><MonoLabel className="mb-2 block">— Revisit these</MonoLabel><ul className="space-y-2">{revisit.map((x) => <li key={x.id} className="rounded-[16px] border border-xp/30 bg-xp/5 p-3 text-[14px]">{x.question}</li>)}</ul></div>}
        <Button variant="secondary" className="mt-6 w-full" icon={<RotateCcw className="size-4" />} onClick={start}>New mock interview</Button>
        <p className="mt-6 text-center text-[14px] text-muted-foreground">See you tomorrow — try the questions to revisit first.</p>
      </motion.div>
    );
  }

  return (
    <div>
      <MonoLabel className="mb-3 block">— Question {String(i + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")} · {GROUP_LABEL[q.group]}</MonoLabel>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: dur.medium, ease: ease.enter }}>
          <p className="font-display text-[26px] font-semibold leading-[1.12]">{q.question}</p>
          <div className="mt-6 flex items-center gap-5">
            <ScoreRing value={(left / MOCK_SECONDS) * 100} size={96} tone={left <= 20 ? "xp" : "success"}>
              <span className="font-mono text-[18px] tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
            </ScoreRing>
            <p className="min-w-0 text-[14px] text-muted-foreground">{show ? "Time's up. Compare with the outline." : "Speak your answer out loud. The outline shows when time ends."}</p>
          </div>
          {!show && <Button variant="ghost" className="mt-4 w-full" onClick={() => setShow(true)}>I'm done — show answer outline</Button>}
          {show && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-5">
              <Card><Outline q={q} /></Card>
              <MonoLabel className="mb-2 mt-5 block">— How did you do?</MonoLabel>
              <div className="grid grid-cols-3 gap-2">
                {([["nailed", "Nailed it"], ["okay", "Okay"], ["need", "Need practice"]] as const).map(([r, l]) => (
                  <motion.button key={r} type="button" onClick={(e) => rate(r, e)} whileTap={{ scaleX: 1.03, scaleY: 0.94 }} transition={spring.bouncy}
                    className={cn("min-h-12 rounded-full border px-2 text-[13px] font-semibold", r === "nailed" ? "border-success/50 bg-success/10 text-success" : r === "okay" ? "border-xp/40 bg-xp/10 text-xp" : "border-border bg-raised")}>{l}</motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
