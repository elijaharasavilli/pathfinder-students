import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { AiOpenButtons } from "@/components/pf/AiOpenButtons";
import { MonoLabel } from "@/components/pf/Bits";
import { Card, CareerScreen } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { explainRole } from "@/lib/roleExplain";
import { listContainer, listItem } from "@/lib/motion";

export const Route = createFileRoute("/role/$id")({
  head: () => ({ meta: [{ title: "Role explained · PathFinder" }] }),
  component: RoleExplainedPage,
});

const lpa = (r: [number, number]) => `₹${r[0]}–${r[1]} LPA`;
const CODE: Record<string, string> = { none: "No coding needed", low: "A little coding", high: "Lots of coding" };

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return <motion.section variants={listItem}><Card className="mt-3"><MonoLabel>— {label}</MonoLabel><div className="mt-2">{children}</div></Card></motion.section>;
}

/** Everything about one role, in plain words: what it is, what to learn, how long, and the first steps. */
function RoleExplainedPage() {
  const { id } = Route.useParams();
  const { answers, preferences, displayRoleIds } = useApp();
  const second = displayRoleIds.find((r) => r !== id) ?? null;
  const x = useMemo(() => explainRole(id, { hours: answers.hours, known: preferences.knownSkills, secondId: second }), [id, answers.hours, preferences.knownSkills, second]);
  if (!x) return <CareerScreen label="— Role" title={["Role not found"]} intro="This role doesn't exist."><span /></CareerScreen>;
  const { role } = x;
  const askPrompt = `I'm an Indian student thinking about becoming a ${role.name}. In simple words: what does this job really involve day to day, is it a good fit for someone who enjoys ${x.suits.join(" and ").toLowerCase() || "learning new things"}, and what should I focus on in my first month? Be honest about the hard parts.`;
  return (
    <CareerScreen label={`— ${role.category} · ${role.level}`} title={[role.name]} intro={role.plain}>
      <motion.div variants={listContainer} initial="hidden" animate="show">
        <Section label="At a glance">
          <ul className="grid grid-cols-2 gap-2 text-[14px]">
            <li><span className="block text-[12px] text-muted-foreground">Starting pay (India)</span><b>{lpa(role.salary)}</b></li>
            <li><span className="block text-[12px] text-muted-foreground">Time to learn (your hours)</span><b>about {x.daysEstimate} days</b></li>
            <li><span className="block text-[12px] text-muted-foreground">Coding</span><b>{CODE[role.codeLevel] ?? role.codeLevel}</b></li>
            <li><span className="block text-[12px] text-muted-foreground">Suits</span><b>{x.suits.join(" · ") || "Curious learners"}</b></li>
          </ul>
        </Section>
        <Section label="What you'll do in a day">
          <ol className="list-decimal space-y-1 pl-5 text-[14.5px]">{role.day.map((d) => <li key={d}>{d}</li>)}</ol>
        </Section>
        {x.languages.length > 0 && (
          <Section label="Languages to learn">
            <ul className="space-y-2 text-[14.5px]">{x.languages.map((l) => <li key={l.name}><b>{l.name}</b>: <span className="text-muted-foreground">{l.why}</span></li>)}</ul>
          </Section>
        )}
        <Section label="Skills, in the order you'll learn them">
          <ol className="space-y-1.5 text-[14.5px]">
            {x.skills.map((s, i) => <li key={s.id} className="flex justify-between gap-3"><span>{i + 1}. {s.name}</span><span className="shrink-0 text-[12px] text-muted-foreground">{s.topics} topics</span></li>)}
          </ol>
        </Section>
        <Section label="Tools you'll use">
          <div className="flex flex-wrap gap-2">{role.tools.map((t) => <span key={t} className="rounded-full border border-border px-3 py-1 text-[13px]">{t}</span>)}</div>
        </Section>
        <Section label="Projects to build">
          <ul className="list-disc space-y-1 pl-5 text-[14.5px]">{role.projects.map((p) => <li key={p}>{p}</li>)}</ul>
        </Section>
        <Section label="Free certificates worth adding">
          <ul className="list-disc space-y-1 pl-5 text-[14.5px]">{role.certificates.map((c) => <li key={c}>{c}</li>)}</ul>
        </Section>
        <Section label="Where it leads">
          <p className="text-[14.5px]">{role.growth.join(" → ")}</p>
        </Section>
        {x.interview.length > 0 && (
          <Section label="Interview preview">
            <ul className="list-disc space-y-1 pl-5 text-[14.5px]">{x.interview.map((q) => <li key={q}>{q}</li>)}</ul>
          </Section>
        )}
        <Section label="Words recruiters look for">
          <div className="flex flex-wrap gap-2">{x.keywords.map((k) => <span key={k} className="rounded-full bg-foreground/5 px-3 py-1 text-[13px]">{k}</span>)}</div>
        </Section>
        <Section label="Your first 3 steps this week">
          <ol className="list-decimal space-y-1 pl-5 text-[14.5px]">{x.firstSteps.map((f) => <li key={f}>{f}</li>)}</ol>
        </Section>
        {x.compare && (
          <Section label={`Compare with ${x.compare.name}`}>
            <table className="w-full text-left text-[13.5px]">
              <thead><tr className="text-muted-foreground"><th className="py-1 font-normal" /><th className="py-1 font-normal">{role.name}</th><th className="py-1 font-normal">{x.compare.name}</th></tr></thead>
              <tbody>
                <tr><td className="py-1 text-muted-foreground">Days</td><td>{x.daysEstimate}</td><td>{x.compare.days}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Pay</td><td>{lpa(role.salary)}</td><td>{lpa(x.compare.salary)}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Coding</td><td>{CODE[role.codeLevel]}</td><td>{CODE[x.compare.codeLevel]}</td></tr>
              </tbody>
            </table>
            <p className="mt-2 text-[12.5px] text-muted-foreground">{x.compare.shared} skills overlap, so learning one helps the other.</p>
          </Section>
        )}
        <Section label="Still unsure? Ask an AI">
          <p className="text-[13px] text-muted-foreground">Opens with an honest question about this role, ready to send.</p>
          <AiOpenButtons prompt={askPrompt} />
        </Section>
        <p className="mt-6 text-center text-[12px] text-muted-foreground">Pay ranges are typical for freshers in India and change over time. <Link to="/roles" className="text-ember">See all roles</Link></p>
      </motion.div>
    </CareerScreen>
  );
}
