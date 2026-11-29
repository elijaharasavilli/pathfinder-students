import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Card, CareerScreen, CopyButton } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { skillById } from "@/data/skills";
import { useCareer } from "@/hooks/use-career";
import { githubReadme, linkedinAbout, linkedinHeadlines, outreach, type BuilderCtx } from "@/lib/builders";
import { dur, ease, spring } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/builders")({
  head: () => pageHead("Profile builders", "LinkedIn headline and About, a GitHub README and referral emails, filled in for you."),
  component: BuildersPage,
});

type Tab = "linkedin" | "github" | "email";

function BuildersPage() {
  const { profile, preferences, answers, learn, career } = useApp();
  const c = useCareer();
  const [tab, setTab] = useState<Tab>("linkedin");
  const ctx = useMemo<BuilderCtx>(() => {
    const ids = [...new Set([...preferences.knownSkills.map((k) => k.id), ...Object.entries(learn.bySkill).filter(([, v]) => v >= 0.5).map(([k]) => k)])];
    return {
      name: career.resume?.name || profile.name, role: c.role1?.name ?? "Software Developer", role2: c.role2?.name,
      skills: career.resume?.skills.length ? career.resume.skills : ids.map((id) => skillById(id)?.name.replace(/ basics$/i, "") ?? id),
      projects: career.resume?.projects.map((p) => p.title).filter(Boolean).length ? career.resume.projects.map((p) => p.title).filter(Boolean) : c.projectNames,
      year: answers.year, tools: c.role1?.tools ?? [],
    };
  }, [profile, preferences, answers, learn, career.resume, c]);

  return (
    <CareerScreen label="— Profile builders" title={["Your profile,", "written in seconds."]} intro="Filled from your roles, skills and projects. Edit the [brackets] before you send.">
      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Builder">
        {([["linkedin", "LinkedIn"], ["github", "GitHub"], ["email", "Emails"]] as const).map(([id, l]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("relative min-h-12 rounded-full text-[14px] font-semibold", tab === id ? "text-foreground" : "text-muted-foreground")}>
            {tab === id && <motion.span layoutId="bld-tab" className="absolute inset-0 rounded-full border border-ember/50 bg-ember/10" transition={spring.snappy} />}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-6 space-y-4">
          {tab === "linkedin" && (
            <>
              <MonoLabel className="block">— 3 headline options</MonoLabel>
              {linkedinHeadlines(ctx).map((h, i) => <Block key={i} text={h} />)}
              <MonoLabel className="block pt-3">— About section</MonoLabel>
              <Block text={linkedinAbout(ctx)} />
            </>
          )}
          {tab === "github" && (<><MonoLabel className="block">— Profile README.md</MonoLabel><Block text={githubReadme(ctx)} mono /></>)}
          {tab === "email" && outreach(ctx).map((m) => (<div key={m.id}><MonoLabel className="mb-2 block">— {m.title}</MonoLabel><Block text={m.body} /></div>))}
        </motion.div>
      </AnimatePresence>
    </CareerScreen>
  );
}

function Block({ text, mono }: { text: string; mono?: boolean }) {
  return (
    <Card className="p-4">
      <pre className={cn("whitespace-pre-wrap break-words text-[14px] leading-relaxed", mono ? "font-mono text-[12px]" : "font-body")}>{text}</pre>
      <CopyButton text={text} className="mt-3 w-full" />
    </Card>
  );
}
