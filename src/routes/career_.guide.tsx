import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { MonoLabel } from "@/components/pf/Bits";
import { Card, CareerScreen } from "@/components/pf/CareerBits";
import { beforeYouApply, JOB_PLAN, JOB_SITES, providersFor, SALARY_TIPS } from "@/data/career";
import { useCareer } from "@/hooks/use-career";
import { ease, listContainer, listItem } from "@/lib/motion";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/career_/guide")({
  head: () => pageHead("Role guide", "Before you apply, where freshers find jobs, free certificates, a 30-day job plan and salary basics."),
  component: GuidePage,
});

function GuidePage() {
  const { role1 } = useCareer();
  if (!role1) return null;
  return (
    <CareerScreen label="— Role guide" title={["Your way", "into " + shortName(role1.name) + "."]}>
      <Link to="/role/$id" params={{ id: role1.id }} className="mt-4 inline-flex min-h-11 items-center text-[14px] font-semibold text-ember">Full role explained: skills, languages, pay, time →</Link>
      <Section label="— Before you apply">
        <ol className="space-y-3">
          {beforeYouApply(role1).map((s, i) => (
            <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-[14px] leading-relaxed"><span className="font-mono text-[11px] text-ember">{String(i + 1).padStart(2, "0")}</span><span>{s}</span></li>
          ))}
        </ol>
      </Section>

      <Section label="— Where freshers find jobs">
        <motion.ul variants={listContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="space-y-3">
          {JOB_SITES.map((j) => (
            <motion.li key={j.name} variants={listItem}>
              <Card className="p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <span className="text-[15px] font-semibold">{j.name}</span>
                  {j.url && <a href={j.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[13px] text-ember">Open <ExternalLink className="size-3.5" /></a>}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{j.tip}</p>
              </Card>
            </motion.li>
          ))}
        </motion.ul>
      </Section>

      <Section label="— Free certificates">
        <ul className="mb-4 space-y-2 text-[14px]">
          {role1.certificates.map((c) => <li key={c} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2"><span className="mt-2 size-1.5 rounded-full bg-success" /><span>{c}</span></li>)}
        </ul>
        <div className="grid grid-cols-2 gap-2">
          {providersFor(role1).map((p) => (
            <a key={p.name} href={p.url} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-between gap-2 rounded-[16px] border border-border bg-surface px-3 text-[13px] font-medium edge-highlight">
              <span className="min-w-0 truncate">{p.name}</span><ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
            </a>
          ))}
        </div>
      </Section>

      <Section label="— 30-day job search plan">
        <ol className="relative ml-3 border-l border-border">
          {JOB_PLAN.map((w, i) => (
            <motion.li key={w.week} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.48, ease: ease.enter }} className="relative pb-6 pl-6 last:pb-0">
              <span className="absolute -left-[7px] top-1 size-3.5 rounded-full border-2 border-background bg-ember" />
              <MonoLabel>Week {w.week}</MonoLabel>
              <p className="mt-1 font-display text-[20px] font-semibold">{w.title}</p>
              <ul className="mt-2 space-y-1 text-[14px] text-muted-foreground">{w.tasks.map((t) => <li key={t}>· {t}</li>)}</ul>
            </motion.li>
          ))}
        </ol>
      </Section>

      <Section label="— Salary basics">
        <Card>
          <p className="font-semibold">CTC vs in-hand</p>
          <ul className="mt-2 space-y-2 text-[14px] leading-relaxed text-muted-foreground">{SALARY_TIPS.ctc.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="mt-5 font-semibold">Negotiating politely</p>
          <ul className="mt-2 space-y-2 text-[14px] leading-relaxed text-muted-foreground">{SALARY_TIPS.negotiate.map((t) => <li key={t}>{t}</li>)}</ul>
        </Card>
      </Section>
    </CareerScreen>
  );
}

const shortName = (n: string) => n.split(" / ")[0] ?? n;
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return <section className="mb-9"><MonoLabel className="mb-3 block">{label}</MonoLabel>{children}</section>;
}
