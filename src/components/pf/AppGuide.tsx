import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Compass, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { useApp } from "@/context/app-store";
import { GUIDE_STEPS, GUIDE_VIDEO, guideNeeded } from "@/lib/guide";
import { dur, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 8;

/**
 * First-time guide on Home: a short video, then a step-by-step tour of the real screen.
 * It can't be skipped the first time (so nobody gets lost) and ends by opening Day 1.
 * Profile → Replay app guide shows it again.
 */
export function AppGuide() {
  const { hydrated, career, updateCareer, plan, currentDay } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(-1); // -1 = video, 0..n-1 = tour steps
  const show = hydrated && plan.length > 0 && guideNeeded(career.guideSeen);
  useEffect(() => { if (show) setStep(-1); }, [show]);
  useEffect(() => {
    if (!show) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [show]);

  const finish = useCallback((openDay: boolean) => {
    updateCareer((c) => ({ ...c, guideSeen: new Date().toISOString() }));
    if (openDay) void navigate({ to: "/day/$day", params: { day: String(Math.max(1, currentDay)) } });
  }, [updateCareer, navigate, currentDay]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="App guide">
      {step < 0 ? <VideoStep onDone={() => setStep(0)} /> : (
        <TourStep key={step} index={step} onNext={() => (step + 1 < GUIDE_STEPS.length ? setStep(step + 1) : finish(true))} onBack={step > 0 ? () => setStep(step - 1) : () => setStep(-1)} />
      )}
    </div>
  );
}

function VideoStep({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "playing" | "ended" | "none">("loading");
  const [p, setP] = useState(0);
  const play = () => { void ref.current?.play().then(() => setState("playing")).catch(() => setState("ready")); };
  const replay = () => { if (ref.current) { ref.current.currentTime = 0; setP(0); play(); } };
  const canGo = state === "ended" || state === "none";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid h-full place-items-center overflow-y-auto bg-background/95 px-5 py-8 backdrop-blur">
      <div className="w-full max-w-[420px]">
        <MonoLabel className="block text-center">— Welcome to PathFinder</MonoLabel>
        <h2 className="mt-2 text-center font-display text-[32px] font-semibold leading-[1.06] tracking-[-0.02em]">{state === "none" ? "Let's take a quick tour." : "Watch this first."}</h2>
        {state !== "none" ? (
          <div className="relative mt-5 overflow-hidden rounded-[24px] border border-border bg-black">
            <video ref={ref} src={GUIDE_VIDEO} playsInline preload="auto" className="aspect-[9/16] max-h-[62dvh] w-full object-contain"
              onCanPlay={() => setState((s) => (s === "loading" ? "ready" : s))} onError={() => setState("none")}
              onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setP(v.currentTime / v.duration); }}
              onEnded={() => { setP(1); setState("ended"); }} onPause={() => setState((s) => (s === "playing" ? "ready" : s))} />
            {state !== "playing" && state !== "ended" && (
              <button type="button" onClick={play} aria-label="Play the guide video" className="absolute inset-0 grid place-items-center bg-black/30">
                <span className="grid size-16 place-items-center rounded-full bg-ember-gradient text-cta-foreground shadow-ember"><Play className="ml-1 size-7" /></span>
              </button>
            )}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15"><div className="h-full origin-left bg-ember" style={{ transform: `scaleX(${p})` }} /></div>
          </div>
        ) : (
          <div className="mt-6 rounded-[24px] border border-border bg-surface p-6 text-center">
            <img src="/bunny/idle.webp" alt="" width={72} height={72} className="mx-auto size-[72px]" />
            <p className="mt-3 text-[15px] text-muted-foreground">In 6 quick steps you'll see where everything is: your day, roadmap, videos, career tools and Bunny. Then you'll start Day 1.</p>
          </div>
        )}
        <Button className="mt-5 w-full" disabled={!canGo} onClick={onDone} icon={<ArrowRight className="size-4" />}>{canGo ? "Start the tour" : "Continue unlocks after the video"}</Button>
        {state === "ended" && <button type="button" onClick={replay} className="mx-auto mt-3 flex min-h-10 items-center gap-1.5 text-[13px] text-muted-foreground"><RotateCcw className="size-3.5" />Watch again</button>}
      </div>
    </motion.div>
  );
}

function useTargetRect(selector: string | null) {
  const [rect, setRect] = useState<Rect | null>(null);
  useLayoutEffect(() => {
    if (!selector) { setRect(null); return; }
    // Phone shows the bottom menu, laptop the side menu: use whichever is visible.
    const el = [...document.querySelectorAll<HTMLElement>(selector)].find((x) => x.getClientRects().length > 0 && x.getBoundingClientRect().width > 0);
    if (!el) { setRect(null); return; }
    // Fixed things (bottom menu, Bunny): scroll to the top so the menu slides back into view.
    // Cards on the page: scroll them to the middle of the screen.
    if (getComputedStyle(el).position === "fixed" || el.closest("nav")) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    else el.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
    const measure = () => { const r = el.getBoundingClientRect(); setRect(r.width ? { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 } : null); };
    measure();
    const timers = [200, 450, 800].map((ms) => window.setTimeout(measure, ms)); // after the menu / scroll settles
    window.addEventListener("resize", measure);
    return () => { timers.forEach((t) => window.clearTimeout(t)); window.removeEventListener("resize", measure); };
  }, [selector]);
  return rect;
}

function TourStep({ index, onNext, onBack }: { index: number; onNext: () => void; onBack: () => void }) {
  const s = GUIDE_STEPS[index]!;
  const rect = useTargetRect(s.target);
  const last = index + 1 === GUIDE_STEPS.length;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const below = rect ? rect.top + rect.height / 2 < vh / 2 : false;
  const cardPos = !rect ? "inset-x-4 top-1/2 -translate-y-1/2" : "inset-x-4";
  const cardStyle = !rect ? undefined : below ? { top: Math.min(rect.top + rect.height + 14, vh - 260) } : { bottom: Math.max(vh - rect.top + 14, 16) };
  return (
    <>
      {rect ? (
        <motion.div aria-hidden className="pointer-events-none fixed rounded-[22px] ring-2 ring-ember"
          initial={{ opacity: 0 }} animate={{ opacity: 1, top: rect.top, left: rect.left, width: rect.width, height: rect.height }} transition={spring.smooth}
          style={{ boxShadow: "0 0 0 9999px rgba(8,8,12,0.78)" }} />
      ) : <div aria-hidden className="fixed inset-0 bg-[rgba(8,8,12,0.82)]" />}
      <div className="fixed inset-0" aria-hidden /> {/* blocks taps on the app behind */}
      <AnimatePresence>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.medium, ease: ease.enter }}
          className={cn("fixed mx-auto max-w-[440px] rounded-[24px] border border-ember/40 bg-raised p-5 shadow-ember", cardPos)} style={cardStyle}>
          <div className="flex items-center justify-between">
            <MonoLabel className="flex items-center gap-1.5"><Compass className="size-3.5 text-ember" />Step {index + 1} of {GUIDE_STEPS.length}</MonoLabel>
            <div className="flex gap-1">{GUIDE_STEPS.map((_, i) => <span key={i} className={cn("h-1.5 rounded-full", i === index ? "w-5 bg-ember" : "w-1.5 bg-foreground/20")} />)}</div>
          </div>
          <p className="mt-3 font-display text-[22px] font-semibold leading-[1.1]">{s.title}</p>
          <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{s.body}</p>
          <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
            <Button variant="ghost" onClick={onBack}>Back</Button>
            <Button onClick={onNext} icon={<ArrowRight className="size-4" />}>{last ? "Start Day 1" : "Next"}</Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

/** Profile → "Replay app guide". */
export function ReplayGuideButton() {
  const { updateCareer } = useApp();
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => { updateCareer((c) => ({ ...c, guideSeen: null })); void navigate({ to: "/home" }); }}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[14px] font-semibold">
      <Compass className="size-4 text-ember" />Replay app guide
    </button>
  );
}
