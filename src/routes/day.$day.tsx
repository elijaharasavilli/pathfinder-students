import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, ExternalLink, Flag, HelpCircle, Lock, Timer, X, Upload, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FlagTag, MonoLabel } from "@/components/pf/Bits";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { Button } from "@/components/pf/Button";
import { TaskRow, TopicVideos } from "@/components/pf/LearnBits";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { skillById } from "@/data/skills";
import { roleById } from "@/data/roles";
import { topicById, type Topic } from "@/data/topics";
import { useDayComplete } from "@/hooks/use-day-complete";
import { useLearner } from "@/hooks/use-learner";
import { useLenis } from "@/hooks/use-lenis";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { takeOrigin } from "@/lib/origin";
import { dayTitle } from "@/lib/plan";
import { dayTasks } from "@/lib/progress";
import { stuckPrompt } from "@/lib/prompts";
import { cn } from "@/lib/utils";
import { practicePrompt, reviewPrompt } from "@/lib/practicePrompt";
import { videoLanguageById } from "@/data/languages";
import { CopyButton } from "@/components/pf/CareerBits";
import { AiOpenButtons } from "@/components/pf/AiOpenButtons";
import { CODE_EXTS, extractText, FileReadError } from "@/lib/docText";
import { fitToCap, MAX_SUBMISSION } from "@/lib/dayRules";
import { checkPractice } from "@/lib/practiceCheck";
import { bunnyCheck } from "@/lib/bunny";
import { useMyReviews } from "@/hooks/use-reviews";
import { WorkBadges } from "@/components/pf/WorkBadges";
import { QUIZ_PASS } from "@/lib/dayRules";
import { freshSet } from "@/lib/quizShuffle";
import { load, save } from "@/lib/storage";

export const Route = createFileRoute("/day/$day")({
  head: ({ params }) => ({
    meta: [
      { title: `Day ${params.day} — PathFinder` },
      { name: "description", content: "Today's topic, videos, practice task and mini quiz." },
      { property: "og:title", content: `Day ${params.day} — PathFinder` },
      { property: "og:description", content: "Today's topic, videos, practice task and mini quiz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DayPage,
});

function DayPage() {
  useLenis();
  const { day: param } = Route.useParams();
  const n = Number.parseInt(param, 10);
  const { plan, currentDay, learn, toggleTask, markVideoOpened, passQuiz, hydrated } = useApp();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [origin] = useState(() => takeOrigin());
  const day = Number.isFinite(n) ? plan[n - 1] : undefined;
  const [active, setActive] = useState(0);
  const [stuck, setStuck] = useState(false);
  const { complete, overlay } = useDayComplete();

  if (!hydrated) return <main className="min-h-dvh bg-background" />;
  if (!day) return <Missing text="This day isn't in your plan." />;
  if (day.n > currentDay) return <Missing text={`Finish Day ${currentDay} first.`} locked />;

  const role = roleById(day.roleId);
  const isCurrent = day.n === currentDay && learn.doneCount < day.n;
  const done = day.n <= learn.doneCount;
  const doneIds = learn.tasks[String(day.n)] ?? [];
  const tasks = dayTasks(day.kind);
  const topics = day.topicIds.map((id) => topicById(id)).filter((t): t is Topic => !!t);
  const topic = topics[active] ?? topics[0];
  const titleLines = wrapWords(topic ? topic.title : dayTitle(day), 16);
  /** Video completes when a video is opened; quiz only when passed. */
  const markVideo = () => { if (isCurrent) markVideoOpened(day.n); };

  return (
    <motion.main
      className="relative min-h-dvh bg-background grain"
      initial={origin && !reduced ? { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` } : { opacity: 0 }}
      animate={origin && !reduced ? { clipPath: `circle(150% at ${origin.x}px ${origin.y}px)` } : { opacity: 1 }}
      transition={{ duration: dur.cinematic * 0.7, ease: ease.enter }}
    >
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-x-0 top-0 h-[360px] bg-ember-halo opacity-70" />
      <div className="relative mx-auto flex w-full max-w-[480px] flex-col pb-36 md:max-w-[720px] lg:max-w-[860px]">
        <ScreenTop label={`Day ${day.n} / ${plan.length}`} right={<FlagTag>Day {day.n} / {plan.length}</FlagTag>} onBack={() => void navigate({ to: "/roadmap" })} />
        <div className="px-6 pt-8">
          <MonoLabel>Day {day.n} · {role?.name ?? ""} · {topic?.minutes ?? day.minutes} min</MonoLabel>
          <RevealText key={topic?.id ?? day.n} lines={titleLines} className="display-hero mt-3 text-[56px] lg:text-[88px]" lineClassName={(i) => (i > 0 && i === titleLines.length - 1 ? "text-ember-line" : "")} />
          {day.kind === "revision" && <p className="mt-3 text-[15px] text-xp">Revision day · {learn.weak.length ? "your weak topics first" : "this week's topics"}</p>}
          {topic && <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground"><span className="text-foreground">Why it matters: </span>{topic.why}</p>}

          {topics.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Topics today">
              {topics.map((t, i) => (
                <button key={t.id} type="button" role="tab" aria-selected={i === active} onClick={() => setActive(i)}
                  className={cn("relative min-h-[40px] rounded-full border px-4 text-[13px] font-semibold", i === active ? "border-transparent text-cta-foreground" : "border-border text-muted-foreground")}>
                  {i === active && <motion.span layoutId="topic-tab" className="absolute inset-0 rounded-full bg-ember-gradient" transition={spring.smooth} />}
                  <span className="relative">{i + 1}. {t.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {day.kind === "project" ? (
          <section className="mx-6 mt-8 rounded-[20px] border border-xp/50 bg-surface p-5 edge-highlight">
            <MonoLabel className="text-xp">— Project day</MonoLabel>
            <p className="mt-2 font-display text-[24px] font-semibold leading-[1.05]">{day.project}</p>
            <p className="mt-2 text-[14px] text-muted-foreground">Build it end to end, write a short README and push it to GitHub. It goes straight into your portfolio.</p>
            <div className="mt-4 flex flex-col gap-1">
              {tasks.map((t) => <TaskRow key={t.id} label={t.label} done={done || doneIds.includes(t.id)} disabled={!isCurrent} onToggle={() => toggleTask(day.n, t.id)} />)}
            </div>
          </section>
        ) : topic ? (
          <>
            <section className="mt-8 px-6">
              <MonoLabel>— Videos</MonoLabel>
              <div className="mt-3"><TopicVideos topicId={topic.id} title={topic.title} roleName={role?.name} onOpen={markVideo} /></div>
            </section>

            <section className="mx-6 mt-6 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
              <MonoLabel>— Practice task</MonoLabel>
              <p className="mt-2 text-[15px] leading-relaxed">{topic.task}</p>
              <PracticeBox day={day.n} topic={topic.title} task={topic.task} skillId={topic.skillId} skill={skillById(topic.skillId)?.name ?? ""} roleName={role?.name} isCurrent={isCurrent} done={done || doneIds.includes("practice")} />
            </section>

            <MiniQuiz key={topic.id} topic={topic} onPass={(score) => { if (isCurrent) passQuiz(day.n, score); }} />
            <WeakAndNotes topicId={topic.id} />
          </>
        ) : (
          <p className="mx-6 mt-8 text-muted-foreground">Nothing to revise yet. Add topics to your review list and they will show up here.</p>
        )}

        <div className="mx-6 mt-6 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setStuck(true)} className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-border bg-surface text-[14px] font-semibold edge-highlight">
            <HelpCircle className="size-4" /> I'm stuck
          </button>
          <Link to="/focus" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-border bg-surface text-[14px] font-semibold edge-highlight">
            <Timer className="size-4" /> Start focus
          </Link>
        </div>
      </div>

      <div className="pf-fixed fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] md:max-w-[720px] lg:max-w-[860px] bg-linear-to-t from-background via-background to-transparent px-6 pb-[max(env(safe-area-inset-bottom),20px)] pt-8">
        {isCurrent ? (
          <Button className="w-full" onClick={() => complete(day.n)} icon={<Flag className="size-4" />}>Complete day</Button>
        ) : (
          <p className="text-center"><MonoLabel className="text-success">Day {day.n} · Completed</MonoLabel></p>
        )}
      </div>

      {topic && <StuckSheet open={stuck} onClose={() => setStuck(false)} topic={topic} day={n} roleName={role?.name} />}
      {overlay}
    </motion.main>
  );
}

/** Practice step: real work is submitted (typed, pasted, or read from a file). A plain tick is not allowed. */
function PracticeBox({ day, topic, task, skillId, skill, roleName, isCurrent, done }: { day: number; topic: string; task: string; skillId: string; skill: string; roleName?: string; isCurrent: boolean; done: boolean }) {
  const { learn, submitPractice, editSubmission, setSubmissionCheck, preferences } = useApp();
  const reviews = useMyReviews();
  const [checking, setChecking] = useState(false);
  /** Level 2: Bunny reads the task and the work (one daily Bunny message). Feedback only, never blocks. */
  const askBunnyCheck = async () => {
    if (!saved || checking) return;
    setChecking(true); setErr(null);
    const r = await bunnyCheck(task, saved.text, language);
    setChecking(false);
    if (r.ok) setSubmissionCheck(day, { verdict: r.verdict, feedback: r.feedback, at: new Date().toISOString() });
    else setErr(r.code === "verify-email" ? "Verify your email first (open Bunny to resend the link), then check again." : r.code === "daily-limit" ? "You've used today's Bunny messages. Try the check tomorrow." : r.code === "resting" ? "Bunny is resting till 5:30 AM. Try the check later." : "Bunny couldn't check it right now. Please try again.");
  };
  const language = videoLanguageById(preferences.videoLanguages[0] ?? "en")?.label;
  const prompt = practicePrompt({ task, topic, skill, roleName, language });
  const saved = learn.submissions?.[String(day)];
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const locked = !isCurrent && !done;

  /** Reads a code, text, PDF or Word file on this phone. Nothing is sent anywhere until you submit. */
  const pickFile = async (f: File | undefined) => {
    if (!f) return;
    setErr(null); setNote(null); setReading(true);
    try {
      const raw = await extractText(f);
      const fit = fitToCap(raw);
      setText(fit.text); setFileName(f.name);
      setNote(fit.trimmed ? `"${f.name}" is long, so the first ${MAX_SUBMISSION.toLocaleString("en-IN")} characters were kept. Check it, then submit.` : `Read "${f.name}". Check it below, then submit.`);
    } catch (e) {
      setErr(e instanceof FileReadError ? e.message : "Couldn't read this file. Try another file, or paste your work.");
    } finally { setReading(false); }
  };

  const [tips, setTips] = useState<string[]>([]);
  const send = () => {
    // Level 1: instant checks on the phone. Clear problems block; softer hints are tips.
    const earlier = Object.values(learn.submissions ?? {}).filter((x) => x.day !== day).map((x) => x.text);
    const chk = checkPractice({ task, skillId, text, earlier });
    setTips(chk.tips);
    if (!chk.ok) { setErr(chk.problems.join(" ")); return; }
    const r = saved && editing ? editSubmission(day, text, fileName) : submitPractice(day, text, { topic, skill, fileName });
    if (!r.ok) { setErr(r.reason); return; }
    setErr(null); setNote(null); setEditing(false); setText(""); setFileName(undefined);
  };

  if (saved && !editing) {
    return (
      <div className="mt-4">
        <p className="flex items-center gap-2 text-[14px] font-semibold text-success"><Check className="size-4" />Work submitted · {new Date(saved.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
        {saved.fileName && <p className="mt-1 font-mono text-[12px] text-muted-foreground">{saved.fileName}</p>}
        <WorkBadges s={saved} reviewedAt={reviews[String(day)]} />
        {saved.aiCheck?.feedback && <p className="mt-2 text-[13px] text-muted-foreground">{saved.aiCheck.feedback}</p>}
        <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-[14px] border border-border bg-background/60 p-3 font-mono text-[12.5px]">{saved.text}</pre>
        {err && <p role="alert" className="mt-2 text-[13px] text-ember">{err}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => { setText(saved.text); setFileName(saved.fileName); setEditing(true); }} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-[14px] font-semibold">Replace my work</button>
          {!saved.aiCheck && (
            <button type="button" onClick={() => void askBunnyCheck()} disabled={checking} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ember/50 px-4 text-[14px] font-semibold text-ember disabled:opacity-50">
              <Sparkles className="size-4" />{checking ? "Bunny is checking…" : "Check with Bunny"}
            </button>
          )}
        </div>
        <div className="mt-4 rounded-[14px] border border-border p-3">
          <p className="text-[13px] font-semibold">Ask AI to review my work</p>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Feedback and hints on your own code, not a rewrite.</p>
          <AiOpenButtons prompt={reviewPrompt({ task, topic, skill, roleName, language }, saved.text)} />
        </div>
      </div>
    );
  }
  return (
    <div className="mt-4">
      {!locked && (
        <div className="mb-4">
          <p className="mb-2 text-[13px] text-muted-foreground">Stuck? Ask an AI tutor. It guides you with hints, not the full answer.</p>
          <CopyButton text={prompt} label="Copy practice prompt" className="w-full" />
          <AiOpenButtons prompt={prompt} />
        </div>
      )}
      <label className="block text-[13px] text-muted-foreground" htmlFor={`practice-${day}`}>Show your work: paste your code or answer, or upload a file (code, text, PDF or Word). Only you can see it.</label>
      <textarea id={`practice-${day}`} value={text} onChange={(e) => setText(e.target.value)} disabled={locked} rows={6} spellCheck={false}
        className="mt-2 w-full rounded-[14px] border border-border bg-background/60 p-3 font-mono text-[13px] outline-hidden focus:border-ember/60 disabled:opacity-50" />
      {note && <p className="mt-2 text-[13px] text-success">{note}</p>}
      {err && <p role="alert" className="mt-2 text-[13px] text-ember">{err}</p>}
      {tips.length > 0 && !err && <ul className="mt-2 list-disc pl-5 text-[13px] text-xp">{tips.map((t) => <li key={t}>{t}</li>)}</ul>}
      <div className="mt-3 flex flex-wrap gap-2">
        <label className={cn("inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-border px-5 text-[14px] font-semibold", (locked || reading) && "pointer-events-none opacity-40")}>
          <Upload className="size-4" />{reading ? "Reading file…" : "Upload a file"}
          <input type="file" className="sr-only" disabled={locked || reading}
            accept={[".pdf", ".docx", ".txt", ".md", ...CODE_EXTS].join(",")}
            onChange={(e) => { void pickFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <button type="button" onClick={send} disabled={locked || !text.trim() || reading}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ember px-5 text-[14px] font-semibold text-background disabled:opacity-40">
          <Check className="size-4" />{editing ? "Save changes" : "Submit my work"}
        </button>
        {editing && <button type="button" onClick={() => { setEditing(false); setErr(null); setNote(null); }} className="inline-flex min-h-[48px] items-center rounded-full border border-border px-5 text-[14px]">Cancel</button>}
      </div>
    </div>
  );
}

function Missing({ text, locked }: { text: string; locked?: boolean }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-6 text-center">
      <div>
        {locked && <Lock className="mx-auto size-8 text-muted-foreground" />}
        <p className="mt-4 font-display text-[28px] font-semibold">{text}</p>
        <Link to="/roadmap" className="mt-6 inline-flex min-h-[48px] items-center rounded-full border border-border px-5 font-semibold">Back to roadmap</Link>
      </div>
    </main>
  );
}

const PASS = QUIZ_PASS;
function MiniQuiz({ topic, onPass }: { topic: Topic; onPass: (score: number) => void }) {
  const { learn, setQuizScore } = useApp();
  // seed 0 = normal order; a retake (or the "fresh set" nudge) shuffles questions and options.
  const [seed, setSeed] = useState(0);
  useEffect(() => { if (load<string | null>("freshQuiz", null) === topic.id) { save("freshQuiz", null); setSeed(Date.now() % 2147483647); } }, [topic.id]);
  const quiz = useMemo(() => freshSet(topic.quiz, seed), [topic.quiz, seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const finished = i >= quiz.length;
  const q = quiz[i];
  const best = learn.quizBest[topic.id];

  const choose = (k: number) => {
    if (picked !== null || !q) return;
    setPicked(k);
    const right = k === q.answer;
    vibrate(right ? 10 : [20, 40, 20]);
    if (right) setScore((s) => s + 1);
  };
  const next = () => {
    const ni = i + 1;
    setPicked(null);
    setI(ni);
    if (ni >= quiz.length) {
      setQuizScore(topic.id, score);
      if (score >= PASS) onPass(score);
    }
  };

  return (
    <section className="mx-6 mt-6 rounded-[20px] border border-border bg-surface p-5 edge-highlight" aria-live="polite">
      <div className="flex items-center justify-between">
        <MonoLabel>— Mini quiz</MonoLabel>
        <MonoLabel>{finished ? `${score} / ${topic.quiz.length}` : `${i + 1} / ${topic.quiz.length}`}{best !== undefined ? ` · best ${best}` : ""}</MonoLabel>
      </div>
      <AnimatePresence mode="wait">
        {!finished && q ? (
          <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: dur.medium, ease: ease.enter }}>
            <p className="mt-3 font-display text-[24px] font-semibold leading-[1.12]">{q.q}</p>
            <div className="mt-4 flex flex-col gap-2">
              {q.options.map((o, k) => {
                const state = picked === null ? "idle" : k === q.answer ? "right" : k === picked ? "wrong" : "dim";
                return (
                  <motion.button key={o} type="button" onClick={() => choose(k)} disabled={picked !== null}
                    animate={state === "wrong" ? { x: [0, -6, 6, -3, 3, 0] } : {}} transition={{ duration: 0.4 }}
                    className={cn("grid min-h-[52px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[16px] border px-4 text-left text-[15px] transition-colors",
                      state === "idle" && "border-border bg-raised hover:border-foreground/20",
                      state === "right" && "border-success bg-success/10 text-foreground",
                      state === "wrong" && "border-ember bg-ember/10",
                      state === "dim" && "border-border opacity-50")}>
                    <span className="min-w-0">{o}</span>
                    {state === "right" && <Check className="size-4 text-success" />}
                    {state === "wrong" && <X className="size-4 text-ember" />}
                  </motion.button>
                );
              })}
            </div>
            {picked !== null && <Button variant="secondary" className="mt-4 w-full" onClick={next}>{i + 1 < topic.quiz.length ? "Next question" : "See score"}</Button>}
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring.smooth} className="mt-4">
            <p className="font-display text-[40px] font-semibold leading-none tabular-nums">{score}<span className="text-muted-foreground"> / {topic.quiz.length}</span></p>
            <p className={cn("mt-2 text-[15px]", score >= PASS ? "text-success" : "text-muted-foreground")}>{score >= PASS ? "Passed. +50 XP" : `Get ${PASS} right to pass. Try again?`}</p>
            <Button variant="secondary" className="mt-4 w-full" onClick={() => { setI(0); setScore(0); setPicked(null); setSeed(Date.now() % 2147483647); }}>Try a fresh set</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function WeakAndNotes({ topicId }: { topicId: string }) {
  const { learn, setWeak, setNote } = useApp();
  const weak = learn.weak.includes(topicId);
  const [text, setText] = useState(learn.notes[topicId] ?? "");
  const [saved, setSaved] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaved(false);
    const t = window.setTimeout(() => { setNote(topicId, text); setSaved(true); }, 600);
    return () => window.clearTimeout(t);
  }, [text, topicId, setNote]);
  return (
    <section className="mx-6 mt-6 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
      <button type="button" role="switch" aria-checked={weak} onClick={() => setWeak(topicId, !weak)} className="grid min-h-[48px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-left">
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold">Add to review list</span>
          <span className="block text-[13px] text-muted-foreground">It comes back on your next revision day.</span>
        </span>
        <span className={cn("relative h-6 w-11 rounded-full transition-colors", weak ? "bg-xp" : "bg-foreground/15")}>
          <motion.span layout transition={spring.snappy} className={cn("absolute top-0.5 size-5 rounded-full bg-foreground", weak ? "right-0.5" : "left-0.5")} />
        </span>
      </button>
      <label className="mt-4 block">
        <span className="flex items-center justify-between"><MonoLabel>— Notes</MonoLabel><MonoLabel className={saved ? "text-success" : ""}>{saved ? "Saved" : ""}</MonoLabel></span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="What clicked? What's still confusing?"
          className="mt-2 w-full resize-none rounded-[16px] border border-border bg-raised p-4 text-[15px] outline-hidden placeholder:text-muted-foreground focus:border-ember" />
      </label>
    </section>
  );
}

function StuckSheet({ open, onClose, topic, day, roleName }: { open: boolean; onClose: () => void; topic: Topic; day: number; roleName?: string }) {
  const base = useLearner();
  // In Blend mode a day can belong to the 2nd role: tutor for that role.
  const learner = roleName ? { ...base, role: roleName } : base;
  // A personal tutor brief: this topic, what the student already knows, their weak spots and language.
  const prompt = stuckPrompt({ learner, topic: topic.title, skill: skillById(topic.skillId)?.name ?? topic.skillId, why: topic.why, task: topic.task, day });
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(prompt); } catch { /* clipboard blocked */ }
    setCopied(true);
    vibrate(10);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <BottomSheet open={open} onClose={onClose} title="Stuck? Ask an AI tutor">
      <p className="text-[14px]">Copy this prompt and paste it into any assistant.</p>
      <div className="mt-4 max-h-[40vh] overflow-y-auto whitespace-pre-wrap break-words rounded-[16px] border border-border bg-surface p-4 font-mono text-[12.5px] leading-relaxed text-foreground">{prompt}</div>
      <Button variant="secondary" className="mt-3 w-full" onClick={() => void copy()} icon={copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={copied ? "c" : "n"} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: dur.small }}>
            {copied ? "Copied" : "Copy prompt"}
          </motion.span>
        </AnimatePresence>
      </Button>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[["ChatGPT", "https://chatgpt.com"], ["Gemini", "https://gemini.google.com"], ["Claude", "https://claude.ai"]].map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-border bg-raised text-[13px] font-semibold text-foreground edge-highlight">
            {name} <ExternalLink className="size-3.5 opacity-70" />
          </a>
        ))}
      </div>
    </BottomSheet>
  );
}

/** Split a title into short lines so each line-reveal mask holds one visual line. */
function wrapWords(text: string, max: number) {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(/\s+/)) {
    if (line && (line + " " + w).length > max) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}
