import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { FileText, ListChecks, Lock, MessagesSquare } from "lucide-react";
import { MonoLabel } from "@/components/pf/Bits";
import { ProgressRing } from "@/components/pf/Progress";
import { RevealText } from "@/components/pf/RevealText";
import { TabScreen } from "@/components/pf/TabScreen";
import { useApp } from "@/context/app-store";
import { listContainer, listItem } from "@/lib/motion";

export const Route = createFileRoute("/career")({
  head: () => ({
    meta: [
      { title: "Career — PathFinder" },
      { name: "description", content: "Job Ready unlocks at 60%: resume, interview prep and checklist." },
      { property: "og:title", content: "Career — PathFinder" },
      { property: "og:description", content: "Job Ready unlocks at 60%: resume, interview prep and checklist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CareerPage,
});

const UNLOCK = 0.6;

function CareerPage() {
  const { learn, plan } = useApp();
  const pct = plan.length ? learn.doneCount / plan.length : 0;
  const toUnlock = Math.min(1, pct / UNLOCK);
  return (
    <TabScreen>
      <MonoLabel>— Career</MonoLabel>
      <RevealText lines={["Job ready,", "soon."]} className="display-hero mt-3 text-[52px]" lineClassName={(i) => (i === 1 ? "text-muted-foreground" : "")} />
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-[24px] border border-ember/50 bg-raised p-6 shadow-ember edge-highlight">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5">
          <ProgressRing value={toUnlock} size={104} tone="xp">
            <span className="font-display text-[24px] font-semibold tabular-nums">{Math.round(pct * 100)}%</span>
          </ProgressRing>
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-display text-[22px] font-semibold leading-tight"><Lock className="size-4 shrink-0 text-xp" /> Job Ready</p>
            <p className="mt-1 text-[14px] text-muted-foreground">Unlocks at 60% · Resume, interview prep, checklist</p>
          </div>
        </div>
      </motion.div>
      <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-5 flex flex-col gap-3">
        {[[FileText, "Resume builder", "A one-page resume from your projects and skills."], [MessagesSquare, "Interview prep", "Role-wise questions with model answers."], [ListChecks, "Job-ready checklist", "Portfolio, GitHub, LinkedIn and applications."]].map(([Icon, t, d]) => {
          const I = Icon as typeof FileText;
          return (
            <motion.li key={t as string} variants={listItem} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[20px] border border-border bg-surface p-4 opacity-70 edge-highlight">
              <span className="grid size-11 place-items-center rounded-[14px] bg-foreground/5"><I className="size-5 text-muted-foreground" /></span>
              <span className="min-w-0"><span className="block text-[15px] font-semibold">{t as string}</span><span className="block text-[13px] text-muted-foreground">{d as string}</span></span>
            </motion.li>
          );
        })}
      </motion.ul>
    </TabScreen>
  );
}
