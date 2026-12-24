import { isDemo } from "@/lib/demo";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Mic, MicOff, RotateCcw, Square, Trash2, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { topicById } from "@/data/topics";
import { useLearner } from "@/hooks/use-learner";
import { navTarget } from "@/lib/bunnyNav";
import { askBunny, askBunnyStream, fallbackPrompt, splitReply, type BunnyContext, type BunnyMsg, type BunnyResult } from "@/lib/bunny";
import { dur, ease } from "@/lib/motion";
import { canListen, canSpeak, listen, micErrorText, speak, stopSpeaking } from "@/lib/speech";
import { load, save } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { needsEmailVerification, refreshVerified, resendVerification } from "@/lib/auth";
import { getFirebase } from "@/lib/firebase";

type Pose = "idle" | "think" | "jump" | "sleep";
type Problem = "daily-limit" | "resting" | "signin" | "busy" | "network" | "verify-email" | null;
const KEY = "bunny";
const SUGGESTIONS = ["Explain today's topic simply", "How do I use PathFinder?", "Give me a 2-minute study tip", "I feel stuck. Motivate me!"];

/** The pose image, with a little hop when it changes. */
function BunnyPose({ pose, size = 56 }: { pose: Pose; size?: number }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.img
        key={pose} src={`/bunny/${pose}.webp`} alt="" width={size} height={size} draggable={false}
        style={{ width: size, height: size }} className="select-none"
        initial={{ opacity: 0, y: 6, scale: 0.9 }}
        animate={pose === "jump" ? { opacity: 1, y: [0, -16, 0], scale: [1, 1.05, 1] } : pose === "think" ? { opacity: 1, y: 0, scale: 1, rotate: [0, -4, 4, 0] } : { opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={pose === "think" ? { rotate: { repeat: Infinity, duration: 1.6 }, duration: dur.small } : { duration: 0.5, ease: ease.enter }}
      />
    </AnimatePresence>
  );
}

/** Bunny's answer with **bold** text and tap-to-open buttons for app pages. */
function ReplyText({ text, onOpenPage }: { text: string; onOpenPage: (to: string) => void }) {
  return (
    <>
      {splitReply(text).map((s, i) =>
        s.kind === "link" ? (
          <button key={i} type="button" onClick={() => onOpenPage(s.to)} className="mx-0.5 inline-flex min-h-8 items-center gap-1 rounded-full bg-ember/15 px-2.5 align-baseline text-[13px] font-semibold text-ember">
            {s.label}<ArrowUpRight className="size-3.5" />
          </button>
        ) : s.kind === "bold" ? <strong key={i}>{s.text}</strong> : <span key={i}>{s.text}</span>,
      )}
    </>
  );
}

/** Shown when the email isn't verified yet: resend the email, or confirm after clicking the link. */
function VerifyEmailCard({ onVerified }: { onVerified: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const resend = async () => {
    setBusy(true);
    try { await resendVerification(); setMsg("Sent! Check your inbox (and spam), tap the link, then come back."); }
    catch { setMsg("Couldn't send right now. Wait a minute and try again."); }
    finally { setBusy(false); }
  };
  const confirm = async () => {
    setBusy(true);
    try { if (await refreshVerified()) onVerified(); else setMsg("Not verified yet. Tap the link in the email first."); }
    catch { setMsg("Couldn't check right now. Try again."); }
    finally { setBusy(false); }
  };
  return (
    <div className="mt-4 rounded-[18px] border border-ember/40 bg-surface p-4 text-center">
      <p className="text-[15px] font-semibold">Verify your email to chat with Bunny</p>
      <p className="mt-1 text-[13px] text-muted-foreground">We sent a link to your email when you signed up. This keeps Bunny free for real students.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => void resend()} disabled={busy} className="min-h-11 rounded-full border border-border text-[14px] font-semibold disabled:opacity-50">Resend email</button>
        <button type="button" onClick={() => void confirm()} disabled={busy} className="min-h-11 rounded-full bg-ember text-[14px] font-semibold text-background disabled:opacity-50">I've verified</button>
      </div>
      {msg && <p className="mt-2 text-[13px] text-muted-foreground">{msg}</p>}
    </div>
  );
}

export default function BunnyChat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const learner = useLearner();
  const { preferences, plan, learn } = useApp();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const openPage = (to: string) => { onClose(); void navigate({ to: to as "/home" }); };
  const [msgs, setMsgs] = useState<BunnyMsg[]>(() => load<BunnyMsg[]>(KEY, []));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [pose, setPose] = useState<Pose>("idle");
  const [problem, setProblem] = useState<Problem>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [speakingAt, setSpeakingAt] = useState<number | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const langId = preferences.videoLanguages[0] ?? "en";

  const context = useMemo<BunnyContext>(() => {
    const today = plan[learn.doneCount];
    return {
      firstName: learner.name.split(/\s+/)[0], stage: learner.year ?? undefined, role: learner.role,
      language: learner.videoLanguages[0], daysDone: learn.doneCount, page: path,
      todayTopic: today ? today.topicIds.map((id) => topicById(id)?.title).filter(Boolean).join(", ") : undefined,
    };
  }, [learner, plan, learn.doneCount, path]);

  useEffect(() => { save(KEY, msgs.slice(-20)); }, [msgs]);
  useEffect(() => {
    const box = listRef.current;
    if (!box) return;
    if (typeof box.scrollTo === "function") box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
    else box.scrollTop = box.scrollHeight; // older browsers
  }, [msgs, busy, problem]);
  useEffect(() => () => { stopRef.current?.(); stopSpeaking(); }, []);
  useEffect(() => { if (!open) { stopRef.current?.(); stopSpeaking(); setSpeakingAt(null); } }, [open]);

  const send = async (raw?: string, base: BunnyMsg[] = msgs) => {
    const q = (raw ?? text).trim();
    if (!q || busy) return;
    // Bunny needs a verified email (Google accounts already are).
    if (!navTarget(q) && needsEmailVerification(getFirebase().auth.currentUser)) { setProblem("verify-email"); return; }
    stopRef.current?.();
    const next = [...base, { role: "user" as const, content: q.slice(0, 1500), at: Date.now() }];
    // "Go to roadmap" / "roadmap open cheyyi": open the page right away (no AI message used).
    const nav = navTarget(q);
    if (nav) {
      setMsgs([...next, { role: "assistant", content: `Opening ${nav.name}… 🐇`, at: Date.now() + 1 }]);
      setText(""); setProblem(null); setPose("jump");
      setTimeout(() => { setPose("idle"); openPage(nav.to); }, 650);
      return;
    }
    setMsgs(next); setText(""); setBusy(true); setProblem(null); setPose("think");
    const at = Date.now() + 1;
    let started = false;
    let res: BunnyResult = await askBunnyStream(next, context, (sofar) => {
      // First words arrived: show the answer growing, word by word.
      if (!started) { started = true; setBusy(false); setMsgs((m) => [...m, { role: "assistant", content: sofar, at }]); }
      else setMsgs((m) => m.map((x) => (x.at === at ? { ...x, content: sofar } : x)));
    });
    // Word-by-word failed before any words arrived → quietly ask again the normal way.
    if (!res.ok && !started && (res.code === "busy" || res.code === "network")) res = await askBunny(next, context);
    setBusy(false);
    if (res.ok) {
      setMsgs((m) => (m.some((x) => x.at === at) ? m.map((x) => (x.at === at ? { ...x, content: res.reply } : x)) : [...m, { role: "assistant", content: res.reply, at }]));
      if (res.remaining !== null) setRemaining(res.remaining);
      setPose("jump");
      setTimeout(() => setPose("idle"), 1200);
    } else {
      setProblem(res.code);
      setPose(res.code === "daily-limit" || res.code === "resting" ? "sleep" : "idle");
    }
  };

  const toggleMic = () => {
    setMicError(null);
    if (listening) { stopRef.current?.(); return; }
    setListening(true);
    stopRef.current = listen(langId, {
      onText: (t) => setText(t),
      onEnd: () => setListening(false),
      onError: (code) => { setListening(false); if (code !== "aborted") setMicError(micErrorText(code)); },
    });
  };

  const readAloud = (m: BunnyMsg) => {
    if (speakingAt === m.at) { stopSpeaking(); setSpeakingAt(null); return; }
    setSpeakingAt(m.at);
    speak(m.content, langId, () => setSpeakingAt(null));
  };

  const lastQuestion = [...msgs].reverse().find((m) => m.role === "user")?.content ?? "";
  const resting = problem === "daily-limit" || problem === "resting";

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="bunny-chat" className="fixed inset-0 z-[65] flex items-end justify-end bg-background/50 sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.section
            role="dialog" aria-label="Chat with Bunny" onClick={(e) => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 50, opacity: 0 }} transition={{ duration: dur.medium, ease: ease.enter }}
            className="flex h-[86dvh] w-full flex-col overflow-hidden rounded-t-[26px] border border-border bg-raised shadow-ember sm:h-[640px] sm:max-w-[420px] sm:rounded-[26px]"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <BunnyPose pose={busy ? "think" : pose} size={48} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-[19px] font-semibold leading-tight">Bunny</p>
                <p className="truncate font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                  {busy ? "Thinking…" : listening ? "Listening…" : resting ? "Resting till morning" : remaining !== null ? `Your AI helper · ${remaining} left today` : "Your AI helper"}
                </p>
              </div>
              {msgs.length > 0 && <button type="button" aria-label="Clear chat" onClick={() => { setMsgs([]); setProblem(null); setPose("idle"); }} className="grid size-10 place-items-center rounded-full text-muted-foreground"><Trash2 className="size-4" /></button>}
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-10 place-items-center rounded-full text-muted-foreground"><X className="size-5" /></button>
            </header>

            <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.length === 0 && !problem && (
                <div className="flex flex-col items-center pt-4 text-center">
                  <BunnyPose pose="idle" size={96} />
                  <p className="mt-2 font-display text-[20px] font-semibold">Hi{context.firstName ? ` ${context.firstName}` : ""}! I'm Bunny 🐇</p>
                  <p className="mt-1 max-w-[30ch] text-[14px] text-muted-foreground">Ask me anything about your plan, a topic, or how to use PathFinder. You can type or tap the mic.</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => void send(s)} className="min-h-10 rounded-full border border-border bg-surface px-3 text-[13px]">{s}</button>)}
                  </div>
                </div>
              )}
              <ul className="flex flex-col gap-3">
                {msgs.map((m) => (
                  <motion.li key={m.at} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[85%] whitespace-pre-wrap break-words rounded-[18px] px-4 py-2.5 text-[14.5px] leading-relaxed", m.role === "user" ? "rounded-br-[6px] bg-ember text-background" : "rounded-bl-[6px] border border-border bg-surface")}>
                      {m.role === "assistant" ? <ReplyText text={m.content} onOpenPage={openPage} /> : m.content}
                      {m.role === "assistant" && canSpeak() && (
                        <button type="button" onClick={() => readAloud(m)} aria-label={speakingAt === m.at ? "Stop reading" : "Read aloud"} className="mt-1.5 flex min-h-8 items-center gap-1 text-[12px] text-muted-foreground">
                          {speakingAt === m.at ? <Square className="size-3.5" /> : <Volume2 className="size-3.5" />}{speakingAt === m.at ? "Stop" : "Listen"}
                        </button>
                      )}
                    </div>
                  </motion.li>
                ))}
                {busy && (
                  <li className="flex justify-start"><div className="flex gap-1 rounded-[18px] rounded-bl-[6px] border border-border bg-surface px-4 py-3" aria-label="Bunny is typing">
                    {[0, 1, 2].map((i) => <motion.span key={i} className="size-2 rounded-full bg-muted-foreground" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}
                  </div></li>
                )}
              </ul>

              {problem === "verify-email" && <VerifyEmailCard onVerified={() => setProblem(null)} />}
              {problem && problem !== "verify-email" && (
                <div className="mt-4 rounded-[18px] border border-border bg-surface p-4 text-center">
                  {resting && <div className="flex justify-center"><BunnyPose pose="sleep" size={84} /></div>}
                  <p className="mt-1 text-[15px] font-semibold">
                    {problem === "daily-limit" ? "You've used today's Bunny messages" : problem === "resting" ? "Bunny is resting till 5:30 AM 😴" : problem === "signin" ? (isDemo() ? "Bunny answers students with an account" : "Please sign in again") : problem === "network" ? "No internet connection" : "Bunny is a bit busy"}
                  </p>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {resting ? "Continue now in a free AI app — copy this ready-made question:" : problem === "signin" ? isDemo() ? "It's free. Leave the example and sign up to talk with Bunny." : "Your session expired. Sign out and sign in again from Profile." : "Please try again in a moment."}
                  </p>
                  {resting && <div className="mt-3"><CopyButton text={fallbackPrompt(lastQuestion, context, learner.videoLanguages)} label="Copy question for ChatGPT / Gemini / Claude" className="w-full" /></div>}
                  {(problem === "busy" || problem === "network") && lastQuestion && (
                    <button type="button" onClick={() => { const i = msgs.map((m) => m.role).lastIndexOf("user"); void send(lastQuestion, i >= 0 ? msgs.slice(0, i) : msgs); }} className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-[14px]"><RotateCcw className="size-4" />Try again</button>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-border p-3">
              {micError && <p role="alert" className="mb-2 px-1 text-[12.5px] text-ember">{micError}</p>}
              <div className="flex items-end gap-2">
                <textarea
                  value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={1500}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) { e.preventDefault(); void send(); } }}
                  placeholder={listening ? "Listening… speak now" : "Ask Bunny…"} aria-label="Message Bunny" disabled={resting}
                  className="max-h-32 min-h-12 flex-1 resize-none rounded-[18px] border border-border bg-background/60 px-4 py-3 text-[15px] outline-hidden focus:border-ember/60 disabled:opacity-50"
                />
                {canListen() && (
                  <button type="button" onClick={toggleMic} disabled={resting} aria-label={listening ? "Stop listening" : "Speak"} aria-pressed={listening}
                    className={cn("relative grid size-12 shrink-0 place-items-center rounded-full border", listening ? "border-ember bg-ember/15 text-ember" : "border-border text-muted-foreground")}>
                    {listening && <motion.span className="absolute inset-0 rounded-full border-2 border-ember" animate={{ scale: [1, 1.35], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 1.1 }} />}
                    {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
                  </button>
                )}
                <button type="button" onClick={() => void send()} disabled={!text.trim() || busy || resting} aria-label="Send"
                  className="grid size-12 shrink-0 place-items-center rounded-full bg-ember text-background disabled:opacity-40"><ArrowUp className="size-5" /></button>
              </div>
              <p className="mt-2 px-1 text-[11px] text-muted-foreground">Bunny can make mistakes — check important facts.</p>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
