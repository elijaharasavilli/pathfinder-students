import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { RevealText } from "@/components/pf/RevealText";
import { RoleIcon, salaryText } from "@/components/pf/RoleBits";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { roleById, ROLE_LEVELS, type Role } from "@/data/roles";
import { skillById } from "@/data/skills";
import { ease, listContainer, listItem } from "@/lib/motion";
import { sharedSkills } from "@/lib/plan";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare your roles — PathFinder" },
      { name: "description", content: "Salary, days, difficulty and shared skills, side by side." },
      { property: "og:title", content: "Compare your roles — PathFinder" },
      { property: "og:description", content: "Salary, days, difficulty and shared skills, side by side." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Compare,
});

const CODE = { none: 0, low: 1, high: 2 } as const;

function Bar({ label, a, b, max, fmtA, fmtB }: { label: string; a: number; b: number; max: number; fmtA: string; fmtB: string }) {
  return (
    <motion.div variants={listItem} className="py-3">
      <MonoLabel className="block text-center">{label}</MonoLabel>
      <div className="mt-2 grid grid-cols-2 gap-3">
        {[{ v: a, f: fmtA, tone: "bg-ember-gradient", align: "justify-end" }, { v: b, f: fmtB, tone: "bg-xp", align: "justify-start" }].map((x, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <span className={cn("font-mono text-[12px] tabular-nums", i === 0 ? "text-right" : "")}>{x.f}</span>
            <div className={cn("flex h-2 rounded-full bg-foreground/8", x.align)}>
              <motion.div className={cn("h-full rounded-full", x.tone)} initial={{ width: 0 }} whileInView={{ width: `${Math.max(8, (x.v / max) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: ease.enter, delay: 0.1 }} />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function Compare() {
  const { roleIds } = useApp();
  const navigate = useNavigate();
  const a = roleIds[0] ? roleById(roleIds[0]) : undefined;
  const b = roleIds[1] ? roleById(roleIds[1]) : undefined;
  if (!a || !b) return <Navigate to="/roles" />;
  const shared = sharedSkills(a, b);
  const only = (r: Role, o: Role) => r.skillIds.filter((s) => !o.skillIds.includes(s));

  return (
    <AppFrame>
      <ScreenTop label="— Compare" />
      <div className="flex flex-1 flex-col px-6 pb-10 pt-8">
        <RevealText lines={["Two paths,", "side by side."]} className="display-hero text-[48px]" lineClassName={(i) => (i === 1 ? "text-muted-foreground" : "")} />
        <div className="mt-8 grid grid-cols-2 gap-3">
          {[a, b].map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.48, ease: ease.enter, delay: i * 0.08 }}
              className={cn("rounded-[20px] border bg-surface p-4 edge-highlight", i === 0 ? "border-ember shadow-ember" : "border-xp")}>
              <div className="flex items-center justify-between"><RoleIcon role={r} size={40} /><span className={cn("mono-label", i === 0 ? "text-ember" : "text-xp")}>{i === 0 ? "1st" : "2nd"}</span></div>
              <p className="mt-3 font-body text-[15px] font-semibold leading-tight">{r.name}</p>
            </motion.div>
          ))}
        </div>

        <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-6 divide-y divide-border rounded-[20px] border border-border bg-surface px-4 edge-highlight">
          <Bar label="Fresher salary" a={a.salary[1]} b={b.salary[1]} max={Math.max(a.salary[1], b.salary[1])} fmtA={salaryText(a)} fmtB={salaryText(b)} />
          <Bar label="Days needed" a={a.days} b={b.days} max={Math.max(a.days, b.days)} fmtA={`${a.days} days`} fmtB={`${b.days} days`} />
          <Bar label="Difficulty" a={ROLE_LEVELS.indexOf(a.level) + 1} b={ROLE_LEVELS.indexOf(b.level) + 1} max={3} fmtA={a.level} fmtB={b.level} />
          <Bar label="Code level" a={CODE[a.codeLevel] + 1} b={CODE[b.codeLevel] + 1} max={3} fmtA={a.codeLevel} fmtB={b.codeLevel} />
        </motion.div>

        <div className="mt-8 grid grid-cols-[1fr_auto_1fr] gap-3">
          <SkillCol ids={only(a, b)} title="Only here" tone="text-ember" />
          <div className="relative flex w-[118px] flex-col items-center">
            <motion.span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-linear-to-b from-ember via-xp to-ember shadow-ember" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.2, ease: ease.enter }} style={{ originY: 0 }} />
            <MonoLabel className="relative bg-background px-1 text-xp">Shared · {shared.length}</MonoLabel>
            <div className="relative mt-3 flex flex-col items-center gap-2">
              {shared.map((s, i) => (
                <motion.span key={s} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + i * 0.045 }}
                  className="rounded-full border border-xp/50 bg-background px-2.5 py-1 text-center text-[12px] text-xp">{skillById(s)?.name ?? s}</motion.span>
              ))}
              {!shared.length && <span className="bg-background text-[12px] text-muted-foreground">None yet</span>}
            </div>
          </div>
          <SkillCol ids={only(b, a)} title="Only here" tone="text-xp" />
        </div>
        <p className="mt-6 text-center text-[13px] text-muted-foreground">Shared skills are learned once and count for both.</p>

        <div className="mt-auto pt-10">
          <Button className="w-full" icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: "/mode" })}>Choose how to learn</Button>
        </div>
      </div>
    </AppFrame>
  );
}

function SkillCol({ ids, title, tone }: { ids: string[]; title: string; tone: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <MonoLabel className={tone}>{title}</MonoLabel>
      {ids.map((s) => <span key={s} className="rounded-[12px] border border-border px-2.5 py-1.5 text-[12px]">{skillById(s)?.name ?? s}</span>)}
    </div>
  );
}
