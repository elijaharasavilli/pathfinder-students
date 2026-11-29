import { createFileRoute, useRouter } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { useApp } from "@/context/app-store";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { XP } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus — PathFinder" },
      { name: "description", content: "A calm Pomodoro timer for deep learning sessions." },
      { property: "og:title", content: "Focus — PathFinder" },
      { property: "og:description", content: "A calm Pomodoro timer for deep learning sessions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FocusPage,
});

const MODES = { short: { work: 25, rest: 5, label: "25 / 5" }, long: { work: 50, rest: 10, label: "50 / 10" } } as const;
type ModeKey = keyof typeof MODES;

function FocusPage() {
  const router = useRouter();
  const { addFocusSession, learn } = useApp();
  const [mode, setMode] = useState<ModeKey>("short");
  const [phase, setPhase] = useState<"work" | "rest">("work");
  const [running, setRunning] = useState(false);
  const total = MODES[mode][phase] * 60;
  const [left, setLeft] = useState(total);
  const [sessions, setSessions] = useState(0);
  const endAt = useRef<number | null>(null);

  useEffect(() => { if (!running) setLeft(total); }, [total]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running) { endAt.current = null; return; }
    endAt.current = Date.now() + left * 1000;
    const id = window.setInterval(() => {
      const s = Math.max(0, Math.round(((endAt.current ?? 0) - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        window.clearInterval(id);
        vibrate([20, 60, 20]);
        if (phase === "work") {
          addFocusSession(MODES[mode].work);
          setSessions((n) => n + 1);
          toast(`Session done. +${XP.focus} XP`, { description: "Take a real break. Stretch, drink water." });
          setPhase("rest");
        } else {
          toast("Break over", { description: "Ready for the next session?" });
          setPhase("work");
        }
        setRunning(false);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const R = 130, C = 2 * Math.PI * R;
  const frac = total ? left / total : 0;

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background grain">
      <ParticleScene spec={{ kind: "ambient" }} density={0.5} speed={phase === "rest" ? 0.25 : running ? 1 : 0.6} className={cn("transition-opacity duration-1000", phase === "rest" ? "opacity-50" : "opacity-90")} />
      <div className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col px-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-[max(env(safe-area-inset-top),24px)]">
        <div className="flex items-center justify-between">
          <MonoLabel>— Focus · {sessions} {sessions === 1 ? "session" : "sessions"}</MonoLabel>
          <motion.button whileTap={{ scale: 0.9 }} type="button" onClick={() => router.history.back()} aria-label="Close focus"
            className="grid size-12 place-items-center rounded-full border border-border bg-surface/60 edge-highlight"><X className="size-[18px]" /></motion.button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-full border border-border bg-surface p-1" role="radiogroup" aria-label="Timer length">
          {(Object.keys(MODES) as ModeKey[]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={mode === k} disabled={running} onClick={() => { setMode(k); setPhase("work"); }}
              className={cn("relative min-h-[44px] rounded-full font-mono text-[13px] font-semibold", mode === k ? "text-cta-foreground" : "text-muted-foreground")}>
              {mode === k && <motion.span layoutId="focus-mode" className="absolute inset-0 rounded-full bg-ember-gradient" transition={spring.smooth} />}
              <span className="relative">{MODES[k].label}</span>
            </button>
          ))}
        </div>

        <div className="my-auto grid place-items-center py-8">
          <div className="relative grid place-items-center" style={{ width: 300, height: 300 }}>
            <svg viewBox="0 0 300 300" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx={150} cy={150} r={R} fill="none" stroke="var(--border)" strokeWidth={6} />
              <motion.circle cx={150} cy={150} r={R} fill="none" stroke={phase === "rest" ? "var(--info)" : "var(--ember-a)"} strokeWidth={6} strokeLinecap="round"
                strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - frac) }} transition={{ duration: 0.3, ease: "linear" }} />
            </svg>
            <div className="text-center" role="timer" aria-live="off">
              <AnimatePresence mode="wait">
                <motion.p key={phase} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.medium, ease: ease.enter }}>
                  <MonoLabel className={phase === "rest" ? "text-info" : "text-ember"}>{phase === "rest" ? "Break" : "Deep focus"}</MonoLabel>
                </motion.p>
              </AnimatePresence>
              <p className="mt-2 font-display text-[76px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{mm}:{ss}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
          <motion.button whileTap={{ scale: 0.9 }} type="button" aria-label="Reset timer" onClick={() => { setRunning(false); setLeft(total); }}
            className="grid size-14 place-items-center rounded-full border border-border bg-surface edge-highlight"><RotateCcw className="size-5" /></motion.button>
          <Button className="w-full" onClick={() => setRunning((r) => !r)} icon={running ? <Pause className="size-4" /> : <Play className="size-4" />}>
            {running ? "Pause" : left < total ? "Resume" : phase === "rest" ? "Start break" : "Start session"}
          </Button>
        </div>
        <p className="mt-4 text-center text-[13px] text-muted-foreground">{learn.focusSessions} sessions all time · +{XP.focus} XP each</p>
      </div>
    </main>
  );
}
