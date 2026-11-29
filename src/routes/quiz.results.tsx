import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { RankBadge, RankHeader, SwapPill, rankRing, useRanked } from "@/components/pf/RankedSelect";
import { RevealText } from "@/components/pf/RevealText";
import { RoleDetailSheet } from "@/components/pf/RoleDetailSheet";
import { RoleIcon, salaryText } from "@/components/pf/RoleBits";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { QUIZ } from "@/data/quiz";
import { roleById } from "@/data/roles";
import { afterRoles } from "@/lib/flow";
import { ease, press, spring } from "@/lib/motion";
import { scoreQuiz } from "@/lib/plan";
import { placeAt } from "@/lib/ranked";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quiz/results")({
  head: () => ({
    meta: [
      { title: "Your top matches — PathFinder" },
      { name: "description", content: "The three CSE roles that fit you best." },
      { property: "og:title", content: "Your top matches — PathFinder" },
      { property: "og:description", content: "The three CSE roles that fit you best." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Results,
});

/** Builds a "why" line from the answers that pointed at this role. */
function why(roleId: string, answers: Record<string, string[]>) {
  const hits: string[] = [];
  for (const q of QUIZ) for (const id of answers[q.id] ?? []) {
    const o = q.options.find((x) => x.id === id);
    if (o?.roles.includes(roleId)) hits.push(o.label.toLowerCase());
  }
  return hits.length ? `You chose "${hits[0]}"${hits[1] ? ` and "${hits[1]}"` : ""}.` : "A strong all-round fit for your answers.";
}

function Ring({ value, delay }: { value: number; delay: number }) {
  const size = 64, stroke = 5, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" className="stroke-foreground/10" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" className="stroke-success"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1.2, ease: ease.enter, delay }} />
      </svg>
      <span className="absolute font-mono text-[13px] font-bold tabular-nums">{value}%</span>
    </div>
  );
}

function Results() {
  const { quizAnswers, roleIds, setRoleIds, preferences } = useApp();
  const navigate = useNavigate();
  const top = useMemo(() => scoreQuiz(quizAnswers).slice(0, 3), [quizAnswers]);
  const [detail, setDetail] = useState<string | null>(null);
  const r = useRanked({ value: roleIds, onChange: setRoleIds, max: 2, noun: "roles", labelOf: (id) => roleById(id)?.name ?? id });
  useEffect(() => { if (!top.length) void navigate({ to: "/quiz/$q", params: { q: "1" } }); }, [top.length, navigate]);

  return (
    <AppFrame>
      <ScreenTop label="— Your matches" />
      <div className="flex flex-1 flex-col px-6 pb-8 pt-8">
        <RevealText lines={["Your top", "matches."]} className="display-hero text-[56px]" lineClassName={(i) => (i === 1 ? "text-ember-gradient" : "")} />
        <p className="mt-3 text-[15px] text-muted-foreground">Tap in order of preference. Pick 1, or 2 if you're torn.</p>
        <div className="mt-6 flex items-end justify-between"><RankHeader count={roleIds.length} max={2} /><SwapPill show={roleIds.length >= 2} onSwap={r.swap} /></div>
        <motion.div animate={r.controls} className="mt-4 flex flex-col gap-3">
          {top.map((m, i) => {
            const role = roleById(m.id);
            if (!role) return null;
            const rank = r.rank(role.id);
            return (
              <motion.div key={role.id} initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring.smooth, delay: 0.9 + i * 0.6 }}
                className={cn("relative rounded-[20px] border bg-surface edge-highlight transition-[border-color,box-shadow]", rankRing(rank), r.atMax && !rank && "opacity-55")}>
                <motion.button type="button" whileTap={press} onClick={() => r.toggle(role.id)} aria-pressed={rank > 0} aria-label={`${role.name}, ${m.match}% match${rank ? `, choice ${rank}` : ""}`}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 p-4 text-left">
                  <Ring value={m.match} delay={1.1 + i * 0.6} />
                  <div className="min-w-0">
                    <MonoLabel className="text-[10px]">#{i + 1} match · {salaryText(role)}</MonoLabel>
                    <p className="mt-1 font-body text-[16px] font-semibold leading-tight">{role.name}</p>
                    <p className="mt-1 text-[13px] text-muted-foreground">{why(role.id, quizAnswers)}</p>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <RoleIcon role={role} size={36} />
                    <RankBadge rank={rank} />
                  </div>
                </motion.button>
                <button type="button" onClick={() => setDetail(role.id)} className="mx-4 mb-3 min-h-[40px] font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground">
                  See details →
                </button>
              </motion.div>
            );
          })}
        </motion.div>
        <span className="sr-only" aria-live="polite">{r.announce}</span>
        <button type="button" onClick={() => void navigate({ to: "/roles" })} className="mt-5 min-h-[44px] text-[14px] text-muted-foreground underline-offset-4 hover:underline">Browse all roles instead</button>
        <div className="mt-auto pt-8">
          <Button className="w-full" disabled={!roleIds.length} icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: afterRoles(roleIds) })}>Continue</Button>
        </div>
      </div>
      <RoleDetailSheet role={detail ? roleById(detail) ?? null : null} rank={detail ? r.rank(detail) : 0} knownSkillIds={preferences.knownSkills.map((k) => k.id)}
        onClose={() => setDetail(null)} onSetRank={(rank) => { if (detail) setRoleIds(placeAt(roleIds, detail, rank, 2)); setDetail(null); }} />
    </AppFrame>
  );
}
