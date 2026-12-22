import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { VIDEO_LANGUAGES } from "@/data/languages";
import { dur, ease, LINE_STAGGER } from "@/lib/motion";
import { cn } from "@/lib/utils";

const once = { once: true, margin: "0px 0px -15% 0px" } as const;

/* Everything here is used by the landing page only. Its colours and fonts live under ".landing" in styles.css. */

/** The cut-paper mountain. Decoration only, so screen readers skip it. */
export function Mountain({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <img src="/art/mountain-sm.webp" srcSet="/art/mountain-sm.webp 900w, /art/mountain.webp 1760w" sizes="(min-width: 1024px) 880px, 450px" width={1760} height={1443}
      alt="" aria-hidden draggable={false} loading={priority ? "eager" : "lazy"} className={cn("pointer-events-none select-none", className)} />
  );
}

/** The first headline: lines slide up one by one, and the last words are in the ember style. */
export function LandingHeadline({ lines, accent, className, delay = 0 }: { lines: string[]; accent: string; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <h1 className={cn("landing-hero", className)} aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={l} className="-mx-[0.12em] -mb-[0.3em] block overflow-hidden px-[0.12em] pb-[0.3em]" aria-hidden>
          <motion.span className="block" initial={reduced ? { opacity: 0 } : { y: "150%" }} animate={reduced ? { opacity: 1 } : { y: "0%" }}
            transition={{ duration: dur.cinematic, ease: ease.enter, delay: delay + i * LINE_STAGGER }}>
            {l.endsWith(accent) ? <>{l.slice(0, -accent.length)}<span className="landing-accent inline-block">{accent}</span></> : l}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

/** A strip of ember paper with the next sheet laid over it: the edge between two landing sections. */
export function PaperEdge({ fill, flip, id }: { fill: string; flip?: boolean; id: string }) {
  const under = flip ? "M0 30C173 74 346 10 576 34S864 82 1066 54 1296 14 1440 40" : "M0 44C173 6 346 74 576 48S864 4 1066 40 1296 70 1440 34";
  const over = flip ? "M0 58C173 98 346 36 576 58S864 104 1066 78 1296 42 1440 64" : "M0 66C173 30 346 96 576 72S864 30 1066 62 1296 92 1440 60";
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-full z-10 -mb-px h-[64px] w-full md:h-[120px]" aria-hidden>
      <defs><linearGradient id={id}><stop offset="0" stopColor="#FF4D6D" /><stop offset="1" stopColor="#FF8A5B" /></linearGradient></defs>
      <path d={`${under}V120H0z`} fill={`url(#${id})`} />
      <path d={`${over}V120H0z`} fill={fill} />
    </svg>
  );
}

export function LandingTitle({ children, accent, className }: { children: ReactNode; accent: string; className?: string }) {
  return (
    <h2 className={cn("landing-hero text-[clamp(40px,11vw,60px)] md:text-[clamp(58px,9.2vw,124px)] leading-[1.13]", className)}>
      {children} <span className="landing-accent inline-block align-top">{accent}</span>
    </h2>
  );
}

const SIGNS = [
  { role: "Forward Deployed Engineer", right: true, tone: "landing-ember text-[#08090B]", place: "ml-[4%] w-[80%] md:ml-[12%] md:w-[76%]", tilt: -2 },
  { role: "AI/LLM Engineer", right: false, tone: "bg-[#FFC23C] text-[#08090B]", place: "ml-0 w-[62%] md:ml-[2%]", tilt: 1.5 },
  { role: "Full Stack Developer", right: true, tone: "bg-[#34363F] text-[#F4F2EE]", place: "ml-[28%] w-[68%]", tilt: -1 },
  { role: "UI/UX Designer", right: false, tone: "bg-[#FF7AB6] text-[#08090B]", place: "ml-0 w-[60%]", tilt: -1.7 },
  { role: "Cybersecurity Analyst", right: true, tone: "bg-[#2BD576] text-[#08090B]", place: "ml-[26%] w-[70%]", tilt: 1.6 },
  { role: "Data Scientist", right: false, tone: "bg-[#6BB1F2] text-[#08090B]", place: "ml-[10%] w-[52%]", tilt: 0.6 },
];

/** A trail signpost: each arm is a real role from the app. Arms swing in from the pole. */
export function RoleSignpost() {
  const reduced = useReducedMotion();
  return (
    <ul className="relative mx-auto w-full max-w-[640px] pb-20 pt-8 md:pb-32" aria-label="Some of the roles">
      <span className="absolute inset-y-0 left-1/2 w-[18px] -translate-x-1/2 rounded-t bg-linear-to-r from-[#96694F] via-[#7B5142] to-[#543428] md:w-[32px]" aria-hidden />
      {SIGNS.map((s, i) => (
        <motion.li key={s.role} className={cn("relative mb-3.5 drop-shadow-[0_10px_10px_rgba(0,0,0,0.3)] md:mb-6", s.place)} style={{ originX: s.right ? 0.35 : 0.8 }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: s.right ? 14 : -14, scaleX: 0.7 }} whileInView={{ opacity: 1, rotate: s.tilt, scaleX: 1 }} viewport={once}
          transition={{ type: "spring", stiffness: 160, damping: 13, delay: i * 0.08 }}>
          <span className={cn("flex min-h-[54px] items-center text-[clamp(17px,2vw,29px)] font-bold leading-tight md:min-h-[80px]", s.tone, s.right ? "pl-[6%] pr-[12%] [clip-path:polygon(0_0,91%_0,100%_50%,91%_100%,0_100%)]" : "pl-[17%] pr-[4%] [clip-path:polygon(9%_0,100%_0,100%_100%,9%_100%,0_50%)]")}>{s.role}</span>
        </motion.li>
      ))}
    </ul>
  );
}

const DAYS = ["Python syntax, variables and input", "Conditions, loops and functions", "What is machine learning", "Lists, dicts and files", "HTTP methods and status codes", "Revision day", "Document Q&A assistant"];

/** Week 1 of a real plan, printed on a folded map. The trail draws itself up to today. */
export function FoldedWeek() {
  const reduced = useReducedMotion();
  return (
    <div className="overflow-hidden pb-14 pt-16 md:px-[4%]">
      <div className="relative -ml-[26px] w-[896px] drop-shadow-[0_26px_26px_rgba(0,0,0,0.55)] md:ml-0 md:w-full">
        <ol className="grid grid-cols-7" aria-label="The first week of a plan">
          {DAYS.map((t, i) => (
            <motion.li key={t} className="relative -mr-px h-[270px] bg-[#F6F4EF] text-[#121316] md:h-[330px]"
              style={{ backgroundImage: `${i % 2 ? "linear-gradient(90deg,rgb(40 20 20/.2),rgb(40 20 20/.06))" : "linear-gradient(90deg,rgb(255 255 255/.4),rgb(255 255 255/0))"}, url(/art/map-light.webp)`, backgroundSize: "auto, 1400px auto", backgroundPosition: `0 0, ${-i * 150}px 0` }}
              initial={reduced ? { opacity: 0, skewY: i % 2 ? -4 : 4 } : { opacity: 0, skewY: i % 2 ? -24 : 24 }} whileInView={{ opacity: 1, skewY: i % 2 ? -4 : 4 }} viewport={once} transition={{ duration: 0.8, ease: ease.enter, delay: i * 0.06 }}>
              <div className={cn("absolute inset-x-0 top-[54%] pl-3.5 pr-2 md:pl-5", i === 0 && "pl-9")}>
                <p className={cn("text-[15px] font-bold", i === 2 ? "text-[#C41F45]" : "text-[#5B5E66]")}>Day {i + 1}</p>
                <p className="mt-1 font-display text-[18px] font-semibold leading-[1.1] md:text-[clamp(16px,1.65vw,23px)]">{t}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <svg viewBox="0 0 1320 330" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <path d="M471 84C540 130 600 130 660 98S790 60 849 100 980 130 1037 84 1160 70 1226 102" fill="none" stroke="#3A3B44" strokeWidth={6} strokeLinecap="round" strokeDasharray="1 15" />
          <motion.path d="M0 100C50 60 70 66 94 80S230 130 283 102 400 50 471 84" fill="none" stroke="#FF4D6D" strokeWidth={9} strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={once} transition={{ duration: 1.3, ease: ease.move, delay: 0.5 }} />
        </svg>
        {DAYS.map((t, i) => {
          const y = [24.2, 30.9, 25.5, 29.7, 30.3, 25.5, 30.9][i];
          return (
            <span key={t} className={cn("absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full", i < 2 ? "size-10 bg-[#2BD576] md:size-12" : i === 2 ? "size-6 border-[6px] border-white bg-[#FF4D6D]" : cn("size-8 border-[3px] border-[#3A3B44] md:size-10", i < 5 ? "bg-white" : "bg-[#FFC23C]"))}
              style={{ left: `${((i + 0.5) / 7) * 100}%`, top: `${y}%` }} aria-hidden>
              {i < 2 && <Check className="size-6 text-[#08090B]" strokeWidth={3.4} />}
            </span>
          );
        })}
        <div className="absolute left-[35.71%] top-[-44px] h-[calc(25.5%+32px)] w-[6px] -translate-x-1/2 rounded-full bg-[#F4F2EE]" aria-hidden />
        <span className="landing-flag absolute left-[35.95%] top-[-42px] md:min-h-[48px] md:text-[20px]">Today</span>
      </div>
    </div>
  );
}

export function LanguageRow() {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 px-6 text-[20px] md:flex md:justify-between md:px-[5%] md:text-[25px]">
      {VIDEO_LANGUAGES.map((l) => (
        <li key={l.id} className="flex items-center gap-4 md:gap-5">
          <span className="min-w-14 font-display text-[44px] leading-none text-[#FF8A5B] md:text-[66px]" aria-hidden>{l.glyph}</span>{l.label}
        </li>
      ))}
    </ul>
  );
}

const STAGES = [1, 10, 20, 28];
const SMALL = [
  { n: "a", cls: "right-[calc(100%-12%)] w-[34%] md:right-[92%] md:w-[28%]" },
  { n: "b", cls: "max-md:hidden! md:right-[74%] md:w-[42%]" },
  { n: "c", cls: "max-md:hidden! md:right-[48%] md:w-[56%]" },
] as const;

/** The app's own growth tree. It grows from day 1 to a full tree when you reach it; smaller trees show the way there. */
export function GrowingTree() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    if (reduced) { setStage(STAGES.length - 1); return; }
    if (stage >= STAGES.length - 1) return;
    const t = window.setTimeout(() => setStage((s) => s + 1), 1500);
    return () => window.clearTimeout(t);
  }, [seen, stage, reduced]);
  return (
    <div ref={ref} className="relative ml-auto aspect-square w-full max-w-[420px] md:max-w-none md:w-[50vw] lg:max-w-[720px]" role="img" aria-label="The PathFinder growth tree, growing from day 1 to a full tree">
      {SMALL.map((s) => (["dark", "light"] as const).map((t) => (
        <img key={s.n + t} src={`/art/tree-${s.n}-${t}.webp`} alt="" loading="lazy" className={cn("absolute bottom-0 max-w-none opacity-85", s.cls, t === "dark" ? "light:hidden!" : "hidden light:block")} />
      )))}
      {/* No motion: a still picture of the full tree. */}
      {reduced ? (["dark", "light"] as const).map((t) => (
        <img key={t} src={`/art/tree-c-${t}.webp`} alt="" loading="lazy" className={cn("absolute inset-0 size-full object-contain object-bottom", t === "dark" ? "light:hidden!" : "hidden light:block")} />
      )) : <ParticleScene spec={{ kind: "tree", days: STAGES[stage]!, total: 30 }} density={1.6} size={84} className="overflow-visible" />}
    </div>
  );
}
