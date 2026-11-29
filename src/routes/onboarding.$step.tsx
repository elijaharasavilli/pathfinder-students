import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Code2, Compass, Heart, Target, Type } from "lucide-react";
import { useRef } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { Button } from "@/components/pf/Button";
import { MonoLabel, PageTransition } from "@/components/pf/Bits";
import { BTECH_STAGES, OPEN_STAGES } from "@/lib/flow";
import { OptionCard } from "@/components/pf/OptionCard";
import { RankedSelect } from "@/components/pf/RankedSelect";
import { AnimatedNumber } from "@/components/pf/AnimatedNumber";
import { VIDEO_LANGUAGES } from "@/data/languages";
import { SKILL_CATEGORIES, SKILLS } from "@/data/skills";
import { daysSaved, type CodeComfort, type KnownSkill } from "@/lib/plan";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/pf/Progress";
import { RevealText } from "@/components/pf/RevealText";
import { useApp } from "@/context/app-store";
import { listContainer, vibrate } from "@/lib/motion";

export const Route = createFileRoute("/onboarding/$step")({
  head: () => ({
    meta: [
      { title: "Set up your plan — PathFinder" },
      { name: "description", content: "A few quick questions to shape your daily learning plan." },
      { property: "og:title", content: "Set up your plan — PathFinder" },
      { property: "og:description", content: "A few quick questions to shape your daily learning plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

const TOTAL = 6;
const COMFORT: { id: CodeComfort; label: string; hint: string; icon: typeof Heart; tone: string }[] = [
  { id: "love", label: "Love it", hint: "Show me every role", icon: Heart, tone: "bg-ember/15 text-ember" },
  { id: "little", label: "A little is fine", hint: "Some scripts and queries", icon: Code2, tone: "bg-xp/15 text-xp" },
  { id: "none", label: "Prefer no code", hint: "Design, testing, support and more", icon: Type, tone: "bg-info/15 text-info" },
];
const HOURS = [
  { id: "1", label: "1 hour", hint: "A steady daily habit" },
  { id: "2", label: "2 hours", hint: "Balanced pace" },
  { id: "3", label: "3 hours", hint: "Fast track" },
  { id: "4+", label: "4+ hours", hint: "All in" },
];

function Onboarding() {
  const { step } = Route.useParams();
  const n = Number(step);
  const navigate = useNavigate();
  const { answers, setAnswer, preferences, setPref } = useApp();
  const prev = useRef(n);
  const direction = n >= prev.current ? 1 : -1;
  prev.current = n;

  if (!Number.isInteger(n) || n < 1 || n > TOTAL) return <Navigate to="/onboarding/$step" params={{ step: "1" }} />;

  const go = (to: number) => {
    if (to < 1) return void navigate({ to: "/signup" });
    if (to > TOTAL) return void navigate(answers.knowsRole === "no" ? { to: "/quiz/$q", params: { q: "intro" } } : { to: "/roles" });
    void navigate({ to: "/onboarding/$step", params: { step: String(to) } });
  };
  const pickAndGo = (fn: () => void) => {
    fn();
    vibrate(8);
    window.setTimeout(() => go(n + 1), 260);
  };

  const canContinue = n === 1 ? preferences.videoLanguages.length > 0 : n === 2 ? !!answers.year : n === 3 ? !!answers.hours : n === 4 ? !!preferences.codeComfort : n === 5 ? true : !!answers.knowsRole;

  return (
    <AppFrame>
      <div className="px-6 pt-6">
        <div className="flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} type="button" onClick={() => go(n - 1)} aria-label="Back" className="grid size-12 place-items-center rounded-full border border-border bg-surface/60 edge-highlight">
            <ArrowLeft className="size-[18px]" />
          </motion.button>
          <MonoLabel>— Step {String(n).padStart(2, "0")} / {String(TOTAL).padStart(2, "0")}</MonoLabel>
        </div>
        <ProgressBar value={n / TOTAL} className="mt-6" />
      </div>

      <PageTransition k={step} direction={direction}>
        <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
          {n === 1 && (
            <>
              <RevealText key="q1" lines={["Which languages", "do you learn in?"]} className="display-hero text-[44px]" />
              <p className="mt-3 text-[15px] text-muted-foreground">Your 1st choice is used for main videos, your 2nd for backup videos.</p>
              <div className="mt-8">
                <RankedSelect
                  ariaLabel="Video languages" noun="languages" maxSelections={4} minSelections={1}
                  helper="Tap in order of preference"
                  value={preferences.videoLanguages} onChange={(v) => setPref("videoLanguages", v)}
                  rankNote={(r) => (r === 1 ? "Main videos" : r === 2 ? "Backup videos" : null)}
                  items={VIDEO_LANGUAGES.map((l) => ({
                    id: l.id, label: l.label,
                    leading: <span className={`grid size-12 place-items-center rounded-[14px] font-display text-xl font-semibold ${l.tone}`}>{l.glyph}</span>,
                  }))}
                />
              </div>
            </>
          )}
          {n === 2 && (
            <>
              <RevealText key="q2" lines={["Where are", "you now?"]} className="display-hero text-[44px]" />
              <p className="mt-3 text-[15px] text-muted-foreground">PathFinder works for everyone — your plan starts at the right level.</p>
              <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label="Where are you now">
                <MonoLabel className="mt-1 block">— B.Tech / CSE student</MonoLabel>
                {BTECH_STAGES.map((y) => (
                  <OptionCard key={y} label={y} selected={answers.year === y} onSelect={() => pickAndGo(() => setAnswer("year", y))} />
                ))}
                <MonoLabel className="mt-4 block">— Anyone else · no degree needed</MonoLabel>
                {OPEN_STAGES.map((y) => (
                  <OptionCard key={y} label={y} selected={answers.year === y} onSelect={() => pickAndGo(() => setAnswer("year", y))} />
                ))}
              </motion.div>
            </>
          )}
          {n === 3 && (
            <>
              <RevealText key="q3" lines={["How much time", "each day?"]} className="display-hero text-[44px]" />
              <p className="mt-3 text-[15px] text-muted-foreground">Be honest — consistency beats intensity.</p>
              <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Hours per day">
                {HOURS.map((h) => (
                  <OptionCard key={h.id} label={h.label} hint={h.hint} selected={answers.hours === h.id} onSelect={() => pickAndGo(() => setAnswer("hours", h.id))} />
                ))}
              </motion.div>
            </>
          )}
          {n === 4 && (
            <>
              <RevealText key="q4" lines={["How do you feel", "about code?"]} className="display-hero text-[44px]" />
              <p className="mt-3 text-[15px] text-muted-foreground">We'll show matching roles first. Every role stays open to you.</p>
              <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label="Code comfort">
                {COMFORT.map((c) => (
                  <OptionCard key={c.id} label={c.label} hint={c.hint} selected={preferences.codeComfort === c.id}
                    leading={<span className={`grid size-12 place-items-center rounded-[14px] ${c.tone}`}><c.icon className="size-5" /></span>}
                    onSelect={() => pickAndGo(() => setPref("codeComfort", c.id))} />
                ))}
              </motion.div>
            </>
          )}
          {n === 5 && <KnownSkills onDone={() => go(6)} />}
          {n === 6 && (
            <>
              <RevealText key="q6" lines={["Do you know which", "role you want?"]} className="display-hero text-[44px]" />
              <p className="mt-3 text-[15px] text-muted-foreground">Either way is a great place to start.</p>
              <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label="Role">
                <OptionCard label="Yes, I know" hint="Jump straight to picking it" selected={answers.knowsRole === "yes"}
                  leading={<span className="grid size-12 place-items-center rounded-[14px] bg-ember/15 text-ember"><Target className="size-5" /></span>}
                  onSelect={() => setAnswer("knowsRole", "yes")} />
                <OptionCard label="No, help me decide" hint="A short quiz finds your fit" selected={answers.knowsRole === "no"}
                  leading={<span className="grid size-12 place-items-center rounded-[14px] bg-info/15 text-info"><Compass className="size-5" /></span>}
                  onSelect={() => setAnswer("knowsRole", "no")} />
              </motion.div>
            </>
          )}

          {(n === 1 || n === 6) && (
            <div className="mt-auto pt-8">
              <Button className="w-full" disabled={!canContinue} onClick={() => go(n + 1)} icon={<ArrowRight className="size-4" />}>
                {n === TOTAL ? "Build my plan" : "Continue"}
              </Button>
            </div>
          )}
        </div>
      </PageTransition>
    </AppFrame>
  );
}

const LEVEL_NEXT: Record<"none" | KnownSkill["level"], "none" | KnownSkill["level"]> = { none: "basics", basics: "comfortable", comfortable: "none" };
const LEVEL_LABEL = { none: "Not yet", basics: "Basics", comfortable: "Comfortable" } as const;

function KnownSkills({ onDone }: { onDone: () => void }) {
  const { preferences, setPref } = useApp();
  const known = preferences.knownSkills;
  const levelOf = (id: string) => known.find((k) => k.id === id)?.level ?? "none";
  const cycle = (id: string) => {
    const next = LEVEL_NEXT[levelOf(id)];
    vibrate(6);
    setPref("knownSkills", next === "none" ? known.filter((k) => k.id !== id) : [...known.filter((k) => k.id !== id), { id, level: next }]);
  };
  const saved = daysSaved(known);
  return (
    <>
      <RevealText key="q5" lines={["What do you", "already know?"]} className="display-hero text-[44px]" />
      <p className="mt-3 text-[15px] text-muted-foreground">We'll skip these so you finish faster. Tap again to level up.</p>
      <div className="mt-8 flex flex-col gap-6">
        {SKILL_CATEGORIES.map((cat) => (
          <div key={cat}>
            <MonoLabel>— {cat}</MonoLabel>
            <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-3 flex flex-wrap gap-2">
              {SKILLS.filter((s) => s.category === cat).map((s) => {
                const lv = levelOf(s.id);
                return (
                  <motion.button
                    key={s.id} type="button" variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
                    whileTap={{ scaleX: 1.03, scaleY: 0.94 }} onClick={() => cycle(s.id)}
                    aria-label={`${s.name}: ${LEVEL_LABEL[lv]}`}
                    className={cn(
                      "flex min-h-[48px] flex-col items-start justify-center rounded-[14px] border px-3.5 py-1.5 text-left transition-colors duration-300",
                      lv === "none" && "border-border bg-surface text-foreground",
                      lv === "basics" && "border-xp/60 bg-xp/10 text-foreground",
                      lv === "comfortable" && "border-success/60 bg-success/10 text-foreground",
                    )}
                  >
                    <span className="text-[14px] font-semibold leading-tight">{s.name}</span>
                    <span className={cn("font-mono text-[9px] uppercase tracking-[0.12em]", lv === "none" ? "text-muted-foreground" : lv === "basics" ? "text-xp" : "text-success")}>{LEVEL_LABEL[lv]}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 -mx-6 mt-8 bg-linear-to-t from-background via-background to-transparent px-6 pb-2 pt-6">
        <p className="mono-label mb-3 text-center text-muted-foreground" aria-live="polite">
          — <AnimatedNumber value={known.length} /> skills · saves ~<AnimatedNumber value={saved} className="text-success" /> days
        </p>
        <Button className="w-full" onClick={onDone} icon={<ArrowRight className="size-4" />}>Continue</Button>
        <Button variant="ghost" className="mt-1 w-full" onClick={() => { setPref("knownSkills", []); onDone(); }}>I'm a complete beginner</Button>
      </div>
    </>
  );
}
