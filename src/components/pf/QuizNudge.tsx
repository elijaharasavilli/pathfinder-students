import { useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { useInbox } from "@/context/inbox";
import { topicById } from "@/data/topics";
import { quizNudge } from "@/lib/dayRules";
import { save } from "@/lib/storage";

const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Next day after a tough quiz: "Try a fresh set?" Shown once, never on top of an Info box pop-up. */
export function QuizNudge() {
  const { user } = useAuth();
  const { learn, plan, dismissQuizNudge } = useApp();
  const { popup } = useInbox();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const n = quizNudge(learn.lastQuiz, learn.quizNudgeSeen, todayLocal());
  const hidden = !user || !n || !!popup || path === "/" || path === "/signup" || path.startsWith("/admin") || path.startsWith("/onboarding") || path.startsWith("/day/");
  const day = n ? plan.find((d) => d.kind === "learn" && d.topicIds.includes(n.topicId))?.n : undefined;
  const title = n ? topicById(n.topicId)?.title : undefined;
  const go = () => {
    if (!n || !day) return;
    dismissQuizNudge(n.key);
    save("freshQuiz", n.topicId); // the day page starts the quiz with a fresh order
    void navigate({ to: "/day/$day", params: { day: String(day) } });
  };
  return (
    <AnimatePresence>
      {!hidden && n && day && (
        <motion.div key={n.key} className="pf-fixed fixed inset-x-4 bottom-28 z-[60] lg:bottom-8 mx-auto max-w-[440px] rounded-[20px] border border-ember/40 bg-raised p-4 shadow-ember" role="dialog" aria-label="Try a fresh quiz"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
          <p className="text-[15px] font-semibold">Yesterday's quiz had a few tricky ones 💪</p>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{title ? `"${title}": ` : ""}you got {n.score}/5. Want to try a fresh set? Questions and answers come in a new order.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => dismissQuizNudge(n.key)} className="min-h-11 rounded-full border border-border text-[14px]">Later</button>
            <button type="button" onClick={go} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-ember text-[14px] font-semibold text-background"><RotateCcw className="size-4" />Try a fresh set</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
