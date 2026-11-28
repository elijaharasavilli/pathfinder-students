import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Compass, Target } from "lucide-react";
import { useRef } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { Button } from "@/components/pf/Button";
import { MonoLabel, PageTransition } from "@/components/pf/Bits";
import { OptionCard } from "@/components/pf/OptionCard";
import { ProgressBar } from "@/components/pf/Progress";
import { RevealText } from "@/components/pf/RevealText";
import { useApp } from "@/context/app-store";
import { listContainer, vibrate } from "@/lib/motion";

export const Route = createFileRoute("/onboarding/$step")({
  head: () => ({
    meta: [
      { title: "Set up your plan — PathFinder" },
      { name: "description", content: "Four quick questions to shape your daily learning plan." },
      { property: "og:title", content: "Set up your plan — PathFinder" },
      { property: "og:description", content: "Four quick questions to shape your daily learning plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

const TOTAL = 4;
const LANGS = [
  { id: "tamil", label: "Tamil", glyph: "அ", tone: "bg-ember/15 text-ember" },
  { id: "english", label: "English", glyph: "Aa", tone: "bg-info/15 text-info" },
  { id: "hindi", label: "Hindi", glyph: "ह", tone: "bg-xp/15 text-xp" },
  { id: "telugu", label: "Telugu", glyph: "తె", tone: "bg-success/15 text-success" },
];
const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduate"];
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
  const { answers, setAnswer } = useApp();
  const prev = useRef(n);
  const direction = n >= prev.current ? 1 : -1;
  prev.current = n;

  if (!Number.isInteger(n) || n < 1 || n > TOTAL) return <Navigate to="/onboarding/$step" params={{ step: "1" }} />;

  const go = (to: number) => {
    if (to < 1) return void navigate({ to: "/signup" });
    if (to > TOTAL) return void navigate({ to: "/progress", search: { welcome: true } });
    void navigate({ to: "/onboarding/$step", params: { step: String(to) } });
  };
  const pickAndGo = (fn: () => void) => {
    fn();
    vibrate(8);
    window.setTimeout(() => go(n + 1), 260);
  };

  const canContinue = n === 1 ? answers.languages.length > 0 : n === 2 ? !!answers.year : n === 3 ? !!answers.hours : !!answers.knowsRole;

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
              <p className="mt-3 text-[15px] text-muted-foreground">Pick all that work for you. We'll match videos to them.</p>
              <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3" role="group" aria-label="Video languages">
                {LANGS.map((l) => {
                  const on = answers.languages.includes(l.id);
                  return (
                    <OptionCard
                      key={l.id} multi label={l.label} selected={on}
                      leading={<span className={`grid size-12 place-items-center rounded-[14px] font-display text-xl font-semibold ${l.tone}`}>{l.glyph}</span>}
                      onSelect={() => {
                        vibrate(6);
                        setAnswer("languages", on ? answers.languages.filter((x) => x !== l.id) : [...answers.languages, l.id]);
                      }}
                    />
                  );
                })}
              </motion.div>
            </>
          )}
          {n === 2 && (
            <>
              <RevealText key="q2" lines={["What year", "are you in?"]} className="display-hero text-[44px]" />
              <p className="mt-3 text-[15px] text-muted-foreground">So your plan starts at the right level.</p>
              <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label="Year of study">
                {YEARS.map((y) => (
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
              <RevealText key="q4" lines={["Do you know which", "role you want?"]} className="display-hero text-[44px]" />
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

          {(n === 1 || n === 4) && (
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
