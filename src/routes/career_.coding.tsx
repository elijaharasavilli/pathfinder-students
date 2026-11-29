import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Card, CareerScreen, Pill, ScoreRing, useXpBurst } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { codingLadder, PLATFORMS } from "@/data/career";
import { useCareer } from "@/hooks/use-career";
import { codingStreak, weekStart } from "@/lib/career";
import { listContainer, listItem, spring } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { isoDate } from "@/lib/progress";

export const Route = createFileRoute("/career_/coding")({
  head: () => pageHead("Coding practice path", "A 4-level coding ladder for your role with free practice platforms and a weekly target."),
  component: CodingPage,
});

function CodingPage() {
  const { career, updateCareer } = useApp();
  const { role1, role2 } = useCareer();
  const { fire, node } = useXpBurst();
  const roles = [role1, role2].filter((r): r is NonNullable<typeof r> => !!r && r.codeLevel !== "none");
  const [pick, setPick] = useState(0);
  const role = roles[pick] ?? roles[0];
  const today = isoDate(new Date());
  const wk = weekStart(new Date());
  const solved = career.coding.solved[wk] ?? 0;
  const streak = codingStreak(career.coding.days, today);

  if (!role) return (
    <CareerScreen label="— Coding path" title={["No coding", "needed."]} intro="Your chosen roles don't need coding practice. Spend this time on aptitude and interview prep instead."><span /></CareerScreen>
  );
  const ladder = codingLadder(role) ?? [];
  const plus = (e: React.MouseEvent) => {
    updateCareer((s) => ({ ...s, coding: { ...s.coding, solved: { ...s.coding.solved, [wk]: (s.coding.solved[wk] ?? 0) + 1 }, days: s.coding.days.includes(today) ? s.coding.days : [today, ...s.coding.days].slice(0, 400) } }));
    fire(e, 10);
  };

  return (
    <CareerScreen label="— Coding path" title={["Climb one", "rung at a time."]} intro="Practise on free platforms. Links open each platform's home page.">
      {node}
      {roles.length > 1 && <div className="mb-5 flex gap-2 overflow-x-auto">{roles.map((r, i) => <Pill key={r.id} active={i === pick} onClick={() => setPick(i)}>{r.name}</Pill>)}</div>}
      <Card className="border-ember/40 shadow-ember">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5">
          <ScoreRing value={Math.min(100, (solved / career.coding.target) * 100)} size={104} tone="success">
            <div className="text-center"><span className="font-display text-[28px] font-semibold tabular-nums">{solved}</span><MonoLabel className="block text-[9px]">/ {career.coding.target}</MonoLabel></div>
          </ScoreRing>
          <div className="min-w-0">
            <MonoLabel>— This week · {streak}-day streak</MonoLabel>
            <div className="mt-3 flex gap-2">{[5, 10, 15].map((t) => <Pill key={t} active={career.coding.target === t} onClick={() => updateCareer((s) => ({ ...s, coding: { ...s.coding, target: t } }))} className="px-3">{t}</Pill>)}</div>
          </div>
        </div>
        <motion.button type="button" onClick={plus} whileTap={{ scaleX: 1.03, scaleY: 0.94 }} transition={spring.bouncy}
          className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-cta font-semibold text-cta-foreground shadow-cta">
          <Plus className="size-5" /> +1 solved
        </motion.button>
      </Card>

      <motion.ol variants={listContainer} initial="hidden" animate="show" className="relative mt-8 space-y-4">
        {ladder.map((r, i) => (
          <motion.li key={r.level} variants={listItem}>
            <Card>
              <MonoLabel className="text-ember">Level {i + 1} / 4</MonoLabel>
              <p className="mt-1 font-display text-[22px] font-semibold">{r.level}</p>
              <div className="mt-3 flex flex-wrap gap-2">{r.topics.map((t) => <span key={t} className="rounded-full bg-foreground/5 px-3 py-1 text-[13px]">{t}</span>)}</div>
              <p className="mt-3 text-[13px] text-muted-foreground">{r.tip}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.platforms.map((p) => (
                  <a key={p} href={PLATFORMS[p].url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-medium">{PLATFORMS[p].name}<ExternalLink className="size-3.5 text-muted-foreground" /></a>
                ))}
              </div>
            </Card>
          </motion.li>
        ))}
      </motion.ol>
    </CareerScreen>
  );
}
