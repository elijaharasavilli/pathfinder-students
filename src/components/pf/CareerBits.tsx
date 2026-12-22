import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useApp } from "@/context/app-store";
import { useLenis } from "@/hooks/use-lenis";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { takeOrigin } from "@/lib/origin";
import { cn } from "@/lib/utils";
import { MonoLabel, XPBurst } from "./Bits";
import { RevealText } from "./RevealText";
import { ScreenTop } from "./ScreenTop";
import { AnimatedNumber } from "./AnimatedNumber";
import { calm } from "@/lib/device";

/** A Job Ready section page: grows from the tapped hub card, back returns to the hub. */
export function CareerScreen({ label, title, intro, children, back = "/career", wide }: { label: string; title: string[]; intro?: ReactNode; children: ReactNode; back?: "/career" | "/profile"; wide?: boolean }) {
  useLenis();
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [origin] = useState(() => takeOrigin());
  return (
    <motion.main
      className="relative min-h-dvh bg-background grain"
      initial={origin && !reduced ? { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` } : { opacity: 0 }}
      animate={origin && !reduced ? { clipPath: `circle(150% at ${origin.x}px ${origin.y}px)` } : { opacity: 1 }}
      transition={{ duration: dur.cinematic * 0.7, ease: ease.enter }}
    >
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] bg-ember-halo opacity-60" />
      <div className={cn("relative mx-auto flex w-full flex-col pb-nav pt-[env(safe-area-inset-top)]", wide ? "max-w-[1100px]" : "max-w-[480px] md:max-w-[720px] lg:max-w-[980px]")}>
        <ScreenTop label={label} onBack={() => void navigate({ to: back })} />
        <div className="px-5 pt-7">
          <RevealText lines={title} className="display-hero text-[42px] leading-[1.06]" lineClassName={(i) => (i === title.length - 1 && title.length > 1 ? "text-ember-line" : "")} />
          {intro && <div className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{intro}</div>}
        </div>
        <div className="mt-7 px-5">{children}</div>
      </div>
    </motion.main>
  );
}

export function LockChip({ className, compact, at = 60 }: { className?: string; compact?: boolean; at?: number }) {
  return (
    <span aria-label={`Unlocks at ${at}%`} className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-background/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground", className)}>
      <Lock className="size-3" /> {compact ? `${at}%` : `Unlocks at ${at}%`}
    </span>
  );
}

/** Copy with an animated Copied state. */
export function CopyButton({ text, label = "Copy", className, onCopied }: { text: string; label?: string; className?: string; onCopied?: () => void }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    await copyText(text);
    vibrate(8);
    setDone(true);
    onCopied?.();
    window.setTimeout(() => setDone(false), 1600);
  };
  return (
    <motion.button type="button" onClick={() => void copy()} whileTap={{ scaleX: 1.03, scaleY: 0.94 }} transition={spring.snappy}
      className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors", done ? "border-success/50 bg-success/10 text-success" : "border-border bg-raised text-foreground edge-highlight", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "y" : "n"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: dur.micro }} className="inline-flex items-center gap-2">
          {done ? <Check className="size-4" /> : <Copy className="size-4" />}{done ? "Copied" : label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch { /* ignore */ }
    ta.remove();
    return false;
  }
}

/** Self-drawing check inside a round box. */
export function DrawCheck({ on, size = 26 }: { on: boolean; size?: number }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full border transition-colors", on ? "border-success bg-success/15" : "border-border bg-background/40")} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6} fill="none" aria-hidden>
        <motion.path d="M5 12.5l4.5 4.5L19 7.5" stroke="var(--success)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
          initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: dur.medium, ease: ease.enter }} />
      </svg>
    </span>
  );
}

/** Score ring that animates to every new value (live). */
export function ScoreRing({ value, size = 120, stroke = 8, tone = "ember", caption, children }: { value: number; size?: number; stroke?: number; tone?: "ember" | "success" | "xp"; caption?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = tone === "ember" ? "var(--ember-a)" : tone === "success" ? "var(--success)" : "var(--xp)";
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} className="text-foreground/10" fill="none" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.max(0, Math.min(1, value / 100))) }} transition={{ duration: 1.1, ease: ease.enter }}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        {children ?? (
          <div>
            <AnimatedNumber value={value} from={0} className="font-display font-semibold tabular-nums" format={(n) => `${Math.round(n)}`} />
            {caption && <MonoLabel className="block text-[9px]">{caption}</MonoLabel>}
          </div>
        )}
      </div>
    </div>
  );
}

/** +XP chip arcing from the tap to the top corner; also adds the XP. */
export function useXpBurst() {
  const { addXp } = useApp();
  const [b, setB] = useState<{ k: number; from: { x: number; y: number }; amount: number } | null>(null);
  const fire = (e: { clientX: number; clientY: number } | null, amount: number) => {
    addXp(amount);
    vibrate([10, 30, 14]);
    const from = e ? { x: e.clientX, y: e.clientY } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    setB({ k: Date.now(), from, amount });
  };
  const node = b ? <XPBurst key={b.k} from={b.from} to={{ x: Math.min(window.innerWidth, 480) - 70, y: 40 }} amount={b.amount} onDone={() => setB(null)} /> : null;
  return { fire, node };
}

export function Pill({ children, active, onClick, className }: { children: ReactNode; active?: boolean; onClick?: () => void; className?: string }) {
  return (
    <motion.button type="button" onClick={onClick} whileTap={{ scale: 0.95 }} transition={spring.snappy} aria-pressed={active}
      className={cn("min-h-11 shrink-0 rounded-full border px-4 text-[14px] font-medium transition-colors", active ? "border-ember/60 bg-ember/15 text-foreground" : "border-border bg-surface text-muted-foreground", className)}>
      {children}
    </motion.button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[20px] border border-border bg-surface p-5 edge-highlight", className)}>{children}</div>;
}

export function fireConfetti() {
  if (calm()) return;
  void import("canvas-confetti").then(({ default: confetti }) => confetti({ particleCount: 160, spread: 90, startVelocity: 46, origin: { y: 0.5 }, colors: ["#FF4D6D", "#FF8A5B", "#FFC23C", "#2BD576", "#F4F2EE"], scalar: 0.9, ticks: 220 }));
}
