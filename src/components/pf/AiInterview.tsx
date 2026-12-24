import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, History, Loader2, Mic, MicOff, RotateCcw, Sparkles, ThumbsUp, TrendingUp, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { Card, fireConfetti, Pill, ScoreRing } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { videoLanguageById } from "@/data/languages";
import type { InterviewQ } from "@/data/interview";
import { bunnyInterview, bunnyQuestions } from "@/lib/bunny";
import { isDemo } from "@/lib/demo";
import { bankSet, jobQuestions, MAX_JOB, MIN_JOB, readJobPost } from "@/lib/jobPost";
import { addAiMock, AI_ERROR, AI_KINDS, AI_QUESTIONS, aiTrend, makeAiMock, MAX_AI_ANSWER, pickAiSet, scoreWord, type AiKind, type AiMock } from "@/lib/interviewAi";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { canListen, canSpeak, listen, micErrorText, speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";

/** `job`: the title of the job post, when the interview is made from one. */
type Stage = { s: "setup" } | { s: "ask"; set: InterviewQ[]; i: number; answers: string[]; kind: AiKind; job?: string } | { s: "scoring"; set: InterviewQ[]; answers: string[]; kind: AiKind; job?: string; error: string | null } | { s: "result"; mock: AiMock };

/** Bunny interviews the student: 5 questions, typed or spoken answers, scored out of 10 each. */
export function AiInterview({ qs, roleId, roleName }: { qs: InterviewQ[]; roleId: string; roleName: string }) {
  const { career, updateCareer, preferences } = useApp();
  const langId = preferences.videoLanguages[0] ?? "en";
  const language = videoLanguageById(langId)?.label;
  const [kind, setKind] = useState<AiKind>("mixed");
  const [stage, setStage] = useState<Stage>({ s: "setup" });
  const [post, setPost] = useState("");
  const [reading, setReading] = useState(false);
  const [jobNote, setJobNote] = useState("");
  const history = (career.aiMocks ?? []).filter((m) => m.roleId === roleId);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeaking(); }; }, []);

  /** Five questions from the pasted job post: written by Bunny, or from the question bank when Bunny can't. */
  const startJob = async () => {
    const read = readJobPost(post);
    setReading(true);
    setJobNote("");
    const r = await bunnyQuestions(post.slice(0, MAX_JOB));
    setReading(false);
    if (!alive.current) return;
    const written = r.ok ? jobQuestions(r.questions, roleId) : [];
    if (r.ok && written.length === AI_QUESTIONS) {
      setStage({ s: "ask", set: written, i: 0, answers: written.map(() => ""), kind: "job", job: r.title || read?.roleName || roleName });
      return;
    }
    if (!read) { setJobNote("This doesn't look like a job post yet. Paste the whole text, with the job title and the skills."); return; }
    const set = bankSet(read);
    setJobNote(`${isDemo() ? "With an account Bunny writes new questions from the post. Here they" : "Bunny couldn't write new questions now, so these"} come from PathFinder's ${read.roleName} questions${read.skills.length ? `, picked for ${read.skills.slice(0, 3).map((s) => s.word).join(", ")}` : ""}.`);
    setStage({ s: "ask", set, i: 0, answers: set.map(() => ""), kind: "job", job: read.roleName });
  };

  const start = () => {
    if (kind === "job") { void startJob(); return; }
    setJobNote("");
    const set = pickAiSet(qs, kind);
    if (!set.length) return;
    setStage({ s: "ask", set, i: 0, answers: set.map(() => ""), kind });
  };

  const score = async (set: InterviewQ[], answers: string[], k: AiKind, job?: string) => {
    const base = { s: "scoring" as const, set, answers, kind: k, ...(job ? { job } : {}) };
    setStage({ ...base, error: null });
    const r = await bunnyInterview(job ?? roleName, set.map((q, i) => ({ question: q.question, answer: answers[i] ?? "" })), language);
    if (!r.ok) { setStage({ ...base, error: AI_ERROR[isDemo() ? "demo" : r.code] ?? AI_ERROR["busy"]! }); return; }
    const mock = makeAiMock(roleId, k, set, answers, r);
    updateCareer((c) => ({ ...c, aiMocks: addAiMock(c.aiMocks, mock) }));
    vibrate([20, 40, 20]);
    if (mock.overall >= 60) fireConfetti();
    setStage({ s: "result", mock });
  };

  if (stage.s === "ask") return <Ask key={stage.i} stage={stage} note={stage.kind === "job" ? jobNote : ""} langId={langId} onAnswer={(text) => {
    const answers = stage.answers.map((a, j) => (j === stage.i ? text : a));
    if (stage.i + 1 < stage.set.length) setStage({ ...stage, i: stage.i + 1, answers });
    else void score(stage.set, answers, stage.kind, stage.job);
  }} />;

  if (stage.s === "scoring") return (
    <Card className="text-center">
      {!stage.error ? (
        <>
          <Loader2 className="mx-auto size-8 animate-spin text-ember" />
          <p className="mt-4 font-display text-[24px] font-semibold">Bunny is reading your answers…</p>
          <p className="mt-2 text-[14px] text-muted-foreground">Scoring technical knowledge, communication and problem solving. This takes about 10 seconds.</p>
        </>
      ) : (
        <>
          <p className="font-display text-[22px] font-semibold">Couldn't score yet</p>
          <p className="mt-2 text-[14px] text-muted-foreground">{stage.error}</p>
          <Button className="mt-5 w-full" onClick={() => void score(stage.set, stage.answers, stage.kind, stage.job)} icon={<RotateCcw className="size-4" />}>Try again</Button>
          <Button variant="ghost" className="mt-2 w-full" onClick={() => setStage({ s: "setup" })}>Back</Button>
        </>
      )}
    </Card>
  );

  if (stage.s === "result") return <Result mock={stage.mock} trend={aiTrend(career.aiMocks ?? [], stage.mock)} onAgain={() => setStage({ s: "setup" })} />;

  return (
    <div>
      <Card className="text-center">
        <img src="/bunny/idle.webp" alt="" width={64} height={64} className="mx-auto size-16" />
        <p className="mt-3 font-display text-[26px] font-semibold leading-tight">Bunny interviews you.</p>
        <p className="mt-2 text-[14px] text-muted-foreground">{AI_QUESTIONS} questions for {roleName}. Type or speak your answer. Bunny scores each one out of 10 and tells you what to improve. Uses 1 Bunny message.</p>
      </Card>
      <MonoLabel className="mb-2 mt-5 block">— Interview type</MonoLabel>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Interview type">
        {AI_KINDS.map((k) => (
          <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} onClick={() => setKind(k.id)}
            className={cn("rounded-[16px] border p-3 text-left", k.id === "job" && "col-span-2", kind === k.id ? "border-ember bg-ember/10" : "border-border bg-surface")}>
            <span className="block text-[15px] font-semibold">{k.label}</span>
            <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">{k.hint}</span>
          </button>
        ))}
      </div>
      {kind === "job" && (
        <div className="mt-4">
          <label htmlFor="job-post" className="mb-2 block"><MonoLabel>— The job post</MonoLabel></label>
          <textarea id="job-post" value={post} onChange={(e) => { setPost(e.target.value.slice(0, MAX_JOB)); setJobNote(""); }} rows={7}
            placeholder="Paste the whole post here: title, what you will do, skills they want."
            className="w-full resize-y rounded-[16px] border border-border bg-surface p-4 text-[15px] leading-relaxed outline-none focus:border-ember" />
          {jobNote && <p role="status" className="mt-2 text-[13px] text-xp">{jobNote}</p>}
        </div>
      )}
      <Button className="mt-5 w-full" onClick={start} disabled={reading || (kind === "job" && post.trim().length < MIN_JOB)} icon={reading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}>{reading ? "Bunny is reading the post…" : kind === "job" ? "Make my interview" : "Start AI interview"}</Button>
      {kind === "job" && post.trim().length < MIN_JOB && <p className="mt-2 text-center text-[12px] text-muted-foreground">Paste the full post to start. Writing the questions uses 1 more Bunny message.</p>}
      {history.length > 0 && (
        <section className="mt-8">
          <MonoLabel className="mb-3 flex items-center gap-1.5"><History className="size-3.5" />— Your AI interviews</MonoLabel>
          <ul className="space-y-2">
            {history.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setStage({ s: "result", mock: m })} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[16px] border border-border bg-surface p-3 text-left">
                  <span className="min-w-0"><span className="block text-[14px] font-semibold">{AI_KINDS.find((k) => k.id === m.kind)?.label ?? "Mixed"} interview</span><span className="block text-[12px] text-muted-foreground">{new Date(m.at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} · T {m.technical} · C {m.communication} · P {m.problem}</span></span>
                  <span className="font-display text-[22px] font-semibold tabular-nums">{m.overall}%</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Ask({ stage, note, langId, onAnswer }: { stage: Extract<Stage, { s: "ask" }>; note: string; langId: string; onAnswer: (text: string) => void }) {
  const q = stage.set[stage.i]!;
  const [text, setText] = useState(stage.answers[stage.i] ?? "");
  const [listening, setListening] = useState(false);
  const [micErr, setMicErr] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const base = useRef("");
  useEffect(() => () => { stopRef.current?.(); }, []);
  const last = stage.i + 1 === stage.set.length;

  const toggleMic = () => {
    if (listening) { stopRef.current?.(); setListening(false); return; }
    setMicErr(null); stopSpeaking();
    base.current = text ? text.trimEnd() + " " : "";
    setListening(true);
    stopRef.current = listen("en", {
      onText: (t) => setText((base.current + t).slice(0, MAX_AI_ANSWER)),
      onEnd: () => setListening(false),
      onError: (code) => { setListening(false); setMicErr(micErrorText(code)); },
    }, { keepOn: true });
  };
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div>
      <MonoLabel className="mb-3 block">— Question {stage.i + 1} / {stage.set.length}{stage.job && ` · ${stage.job}`}</MonoLabel>
      {note && stage.i === 0 && <p className="mb-4 rounded-[14px] bg-xp/10 p-3 text-[13px] leading-relaxed">{note}</p>}
      <div className="mb-4 h-[3px] overflow-hidden rounded-full bg-foreground/10"><motion.div className="h-full origin-left bg-ember" animate={{ scaleX: (stage.i + 1) / stage.set.length }} transition={{ duration: 0.5, ease: ease.move }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: dur.medium, ease: ease.enter }}>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <img src="/bunny/idle.webp" alt="" width={40} height={40} className="mt-1 size-10" />
            <div className="rounded-[20px] rounded-tl-[6px] border border-border bg-raised p-4">
              <MonoLabel>Bunny asks</MonoLabel>
              <p className="mt-1.5 font-display text-[21px] font-semibold leading-[1.15]">{q.question}</p>
              {canSpeak() && <button type="button" onClick={() => speak(q.question, "en")} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border px-3 text-[13px]"><Volume2 className="size-4" />Listen</button>}
            </div>
          </div>
          <label htmlFor="ai-answer" className="mb-2 mt-5 block"><MonoLabel>— Your answer</MonoLabel></label>
          <textarea id="ai-answer" value={text} onChange={(e) => setText(e.target.value.slice(0, MAX_AI_ANSWER))} rows={6} placeholder="Answer like you would in a real interview. Short and clear is fine."
            className="w-full resize-y rounded-[16px] border border-border bg-surface p-4 text-[15px] leading-relaxed outline-none focus:border-ember" />
          <div className="mt-2 flex items-center justify-between gap-3">
            {canListen() ? (
              <button type="button" onClick={toggleMic} aria-pressed={listening} className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold", listening ? "border-ember bg-ember/15 text-ember" : "border-border")}>
                {listening ? <><MicOff className="size-4" />Stop</> : <><Mic className="size-4" />Speak</>}
              </button>
            ) : <span className="text-[12px] text-muted-foreground">Voice typing works in Chrome.</span>}
            <span className="font-mono text-[12px] text-muted-foreground tabular-nums">{words} words</span>
          </div>
          {listening && <p className="mt-2 text-[13px] text-ember">Listening… speak in English. Tap Stop when done.</p>}
          {micErr && <p className="mt-2 text-[13px] text-xp">{micErr}</p>}
          <Button className="mt-5 w-full" onClick={() => { stopRef.current?.(); stopSpeaking(); onAnswer(text.trim()); }} disabled={words < 3}
            icon={last ? <Sparkles className="size-4" /> : <ArrowRight className="size-4" />}>{last ? "Finish & get my score" : "Next question"}</Button>
          {words < 3 && <p className="mt-2 text-center text-[12px] text-muted-foreground">Write or say at least a few words. "I'm not sure, but…" is a fine start.</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function SkillBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between"><span className="text-[14px] font-semibold">{label}</span><span className="font-mono text-[13px] tabular-nums">{value}/10</span></div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-foreground/10"><motion.div className={cn("h-full origin-left rounded-full", value >= 7 ? "bg-success" : value >= 4 ? "bg-xp" : "bg-ember")} initial={{ scaleX: 0 }} animate={{ scaleX: value / 10 }} transition={{ duration: 0.8, ease: ease.move }} /></div>
    </div>
  );
}

function Result({ mock, trend, onAgain }: { mock: AiMock; trend: number | null; onAgain: () => void }) {
  const [tab, setTab] = useState(0);
  const it = mock.items[tab]!;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={spring.smooth}>
      <Card className="border-ember/50 text-center shadow-ember">
        <MonoLabel>— AI interview · {AI_KINDS.find((k) => k.id === mock.kind)?.label}</MonoLabel>
        <div className="mt-4 flex justify-center"><ScoreRing value={mock.overall} size={150} stroke={10}><span className="font-display text-[40px] font-semibold tabular-nums">{mock.overall}%</span></ScoreRing></div>
        <p className="mt-4 font-display text-[22px] font-semibold">{scoreWord(mock.overall)}</p>
        {trend !== null && trend !== 0 && <p className={cn("mt-1 inline-flex items-center gap-1 text-[13px]", trend > 0 ? "text-success" : "text-muted-foreground")}><TrendingUp className="size-4" />{trend > 0 ? `Up ${trend} from last time` : `${Math.abs(trend)} lower than last time`}</p>}
      </Card>
      <Card className="mt-4 space-y-4">
        <SkillBar label="Technical knowledge" value={mock.technical} />
        <SkillBar label="Communication" value={mock.communication} />
        <SkillBar label="Problem solving" value={mock.problem} />
      </Card>
      {(mock.good.length > 0 || mock.improve.length > 0) && (
        <Card className="mt-4">
          <MonoLabel className="flex items-center gap-1.5"><img src="/bunny/idle.webp" alt="" className="size-5" />— Bunny's notes</MonoLabel>
          {mock.good.length > 0 && <ul className="mt-3 space-y-2">{mock.good.map((g) => <li key={g} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-[14px]"><ThumbsUp className="mt-0.5 size-4 text-success" /><span>{g}</span></li>)}</ul>}
          {mock.improve.length > 0 && <ul className="mt-3 space-y-2">{mock.improve.map((g) => <li key={g} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-[14px]"><ArrowRight className="mt-0.5 size-4 text-xp" /><span>{g}</span></li>)}</ul>}
        </Card>
      )}
      <MonoLabel className="mb-2 mt-6 block">— Interview transcript</MonoLabel>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Questions">
        {mock.items.map((x, i) => <Pill key={x.qid + i} active={i === tab} onClick={() => setTab(i)}>Q{i + 1} · {x.score}/10</Pill>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: dur.small }} className="mt-3 space-y-3">
          <div className="rounded-[18px] border border-border bg-raised p-4"><MonoLabel>Bunny asked</MonoLabel><p className="mt-1 text-[15px] font-semibold leading-snug">{it.question}</p></div>
          <div className="ml-6 rounded-[18px] border border-ember/30 bg-ember/5 p-4"><MonoLabel>You said</MonoLabel><p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed">{it.answer || "(no answer)"}</p></div>
          {it.feedback && <div className="rounded-[18px] border border-border bg-surface p-4"><MonoLabel>Feedback · {it.score}/10</MonoLabel><p className="mt-1 text-[14px] leading-relaxed">{it.feedback}</p></div>}
        </motion.div>
      </AnimatePresence>
      <Button className="mt-6 w-full" icon={<RotateCcw className="size-4" />} onClick={onAgain}>New AI interview</Button>
      <p className="mt-4 text-center text-[13px] text-muted-foreground">Tip: check the answer outlines in Questions, then try again tomorrow.</p>
    </motion.div>
  );
}
