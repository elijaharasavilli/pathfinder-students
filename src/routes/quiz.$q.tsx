import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, HelpCircle } from "lucide-react";
import { useRef } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel, PageTransition } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ProgressBar } from "@/components/pf/Progress";
import { RadarHex } from "@/components/pf/RadarHex";
import { RankedSelect } from "@/components/pf/RankedSelect";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { FINDER_QUESTIONS, NOT_SURE } from "@/data/roleFinder";
import { spring, vibrate } from "@/lib/motion";
import { buildResult, scoreProfile } from "@/lib/roleFinder";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quiz/$q")({
  head: () => ({
    meta: [
      { title: "Help me decide — PathFinder" },
      { name: "description", content: "12 everyday questions to discover what kind of work you'd enjoy." },
      { property: "og:title", content: "Help me decide — PathFinder" },
      { property: "og:description", content: "12 everyday questions to discover what kind of work you'd enjoy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Quiz,
});

const N = FINDER_QUESTIONS.length;
/** Screen order: intro, 1..6, halfway, 7..12. */
const ORDER = ["intro", ...FINDER_QUESTIONS.slice(0, 6).map((_, i) => String(i + 1)), "half", ...FINDER_QUESTIONS.slice(6).map((_, i) => String(i + 7))];

function Quiz() {
  const { q } = Route.useParams();
  const navigate = useNavigate();
  const { finder, setFinderAnswer, saveFinderResult, preferences } = useApp();
  const idx = ORDER.indexOf(q);
  const prev = useRef(idx);
  const direction = idx >= prev.current ? 1 : -1;
  prev.current = idx;
  if (idx < 0) return <Navigate to="/quiz/$q" params={{ q: "intro" }} />;

  const go = (d: number) => {
    const to = idx + d;
    if (to < 0) return void navigate({ to: "/onboarding/$step", params: { step: "6" } });
    if (to >= ORDER.length) {
      saveFinderResult(buildResult(finder.answers, preferences.codeComfort, new Date().toISOString()));
      return void navigate({ to: "/quiz/results" });
    }
    void navigate({ to: "/quiz/$q", params: { q: ORDER[to]! } });
  };
  const n = Number(q);
  const question = Number.isInteger(n) ? FINDER_QUESTIONS[n - 1] : undefined;
  const progress = question ? n / N : q === "half" ? 0.5 : 0;

  return (
    <AppFrame>
      <ScreenTop label={question ? `— Q ${String(n).padStart(2, "0")} / ${N}` : q === "half" ? "— Halfway" : "— Help me decide"} onBack={() => go(-1)} />
      <div className="px-6"><ProgressBar value={progress} className="mt-6" /></div>
      <PageTransition k={q} direction={direction}>
        {q === "intro" ? (
          <div className="flex flex-1 flex-col px-6 pb-8 pt-12">
            <MonoLabel>— Help me decide</MonoLabel>
            <RevealText lines={["Not sure what", "to do? That's", "completely normal."]} className="display-hero mt-4 text-[44px]" lineClassName={(i) => (i === 2 ? "text-ember-gradient" : "")} />
            <p className="mt-6 text-[16px] leading-relaxed text-muted-foreground">Answer like you would on a normal day. We'll show you the kinds of work you might enjoy.</p>
            <MonoLabel className="mt-6 block">12 everyday questions · about 3 minutes · no right or wrong answers</MonoLabel>
            <div className="mt-auto pt-10"><Button className="w-full" icon={<ArrowRight className="size-4" />} onClick={() => go(1)}>Let's begin</Button></div>
          </div>
        ) : q === "half" ? (
          <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
            <RevealText lines={["Halfway there."]} className="display-hero text-[48px]" />
            <p className="mt-3 text-[16px] text-muted-foreground">Your profile is taking shape.</p>
            <div className="relative mx-auto mt-6 w-full max-w-[320px] blur-[6px]" aria-hidden>
              <RadarHex profile={scoreProfile(finder.answers)} labels={false} />
            </div>
            <div className="mt-auto pt-8"><Button className="w-full" icon={<ArrowRight className="size-4" />} onClick={() => go(1)}>Keep going</Button></div>
          </div>
        ) : question ? (
          <QuestionScreen key={question.id} id={question.id} last={n === N} onNext={() => go(1)} value={finder.answers[question.id] ?? []} onChange={(v) => setFinderAnswer(question.id, v)} />
        ) : null}
      </PageTransition>
    </AppFrame>
  );
}

function QuestionScreen({ id, value, onChange, onNext, last }: { id: string; value: string[]; onChange: (v: string[]) => void; onNext: () => void; last: boolean }) {
  const question = FINDER_QUESTIONS.find((x) => x.id === id)!;
  const notSure = value.includes(NOT_SURE);
  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <h1 className="font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.02em]">{question.text}</h1>
      <div className="mt-7">
        <RankedSelect
          key={question.id} ariaLabel={question.text} noun="answers" maxSelections={2} pinSelected={false}
          helper="Pick your favorite. Add a 2nd if you like."
          value={value.filter((x) => x !== NOT_SURE)} onChange={onChange}
          items={question.options.map((o) => ({ id: o.id, label: o.label, leading: <span className="grid size-11 place-items-center rounded-[14px] bg-foreground/5"><o.icon className="size-5 text-foreground/80" /></span> }))}
        />
        <motion.button type="button" aria-pressed={notSure} onClick={() => { vibrate(8); onChange(notSure ? [] : [NOT_SURE]); }} whileTap={{ scale: 0.98 }} transition={spring.snappy}
          className={cn("mt-3 flex min-h-[60px] w-full items-center gap-4 rounded-[20px] border border-dashed px-4 text-left transition-colors",
            notSure ? "border-foreground/40 bg-foreground/5 text-foreground" : "border-border text-muted-foreground")}>
          <HelpCircle className="size-5 shrink-0" />
          <span className="flex-1 text-[15px] font-medium">I'm not sure yet</span>
          {notSure && <span className="text-[12px]">That's okay</span>}
        </motion.button>
      </div>
      <div className="mt-auto pt-8">
        <Button className="w-full" disabled={!value.length} icon={<ArrowRight className="size-4" />} onClick={onNext}>{last ? "See my result" : "Next"}</Button>
      </div>
    </div>
  );
}
