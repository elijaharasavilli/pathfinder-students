import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel, PageTransition } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ProgressBar } from "@/components/pf/Progress";
import { RankedSelect } from "@/components/pf/RankedSelect";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { QUIZ } from "@/data/quiz";

export const Route = createFileRoute("/quiz/$q")({
  head: () => ({
    meta: [
      { title: "Find your fit — PathFinder" },
      { name: "description", content: "Ten quick questions to find the CSE roles that fit you." },
      { property: "og:title", content: "Find your fit — PathFinder" },
      { property: "og:description", content: "Ten quick questions to find the CSE roles that fit you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Quiz,
});

function Quiz() {
  const { q } = Route.useParams();
  const n = Number(q);
  const navigate = useNavigate();
  const { quizAnswers, setQuizAnswer } = useApp();
  const prev = useRef(n);
  const direction = n >= prev.current ? 1 : -1;
  prev.current = n;
  const question = QUIZ[n - 1];
  if (!Number.isInteger(n) || !question) return <Navigate to="/quiz/$q" params={{ q: "1" }} />;
  const value = quizAnswers[question.id] ?? [];
  const go = (to: number) => {
    if (to < 1) return void navigate({ to: "/onboarding/$step", params: { step: "6" } });
    if (to > QUIZ.length) return void navigate({ to: "/quiz/results" });
    void navigate({ to: "/quiz/$q", params: { q: String(to) } });
  };

  return (
    <AppFrame>
      <ScreenTop label={`— Question ${String(n).padStart(2, "0")} / ${QUIZ.length}`} onBack={() => go(n - 1)} />
      <div className="px-6"><ProgressBar value={n / QUIZ.length} className="mt-6" /></div>
      <PageTransition k={q} direction={direction}>
        <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
          <RevealText key={question.id} lines={[question.question]} className="display-hero text-[40px]" />
          <div className="mt-8">
            <RankedSelect
              key={question.id} ariaLabel={question.question} noun="answers" maxSelections={2} minSelections={1} pinSelected={false}
              helper="Pick up to 2. Your 1st counts double."
              value={value} onChange={(v) => setQuizAnswer(question.id, v)}
              items={question.options.map((o) => ({ id: o.id, label: o.label }))}
            />
          </div>
          <div className="mt-auto pt-10">
            <Button className="w-full" disabled={!value.length} icon={<ArrowRight className="size-4" />} onClick={() => go(n + 1)}>
              {n === QUIZ.length ? "See my matches" : "Next"}
            </Button>
            <MonoLabel className="mt-3 block text-center">{QUIZ.length - n} to go</MonoLabel>
          </div>
        </div>
      </PageTransition>
    </AppFrame>
  );
}
