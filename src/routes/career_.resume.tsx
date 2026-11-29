import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Download, ExternalLink, Loader2, Plus, Printer, Sparkles, TriangleAlert, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import { AutoText } from "@/components/pf/AutoText";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { Card, CareerScreen, CopyButton, Pill, ScoreRing, copyText } from "@/components/pf/CareerBits";
import { ResumePaper } from "@/components/pf/ResumePaper";
import { useApp } from "@/context/app-store";
import { ACTION_VERBS } from "@/data/career";
import { skillById } from "@/data/skills";
import { useCareer } from "@/hooks/use-career";
import { dur, ease, spring } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { atsCheck, atsPrompt, prefillResume, writeBullet, writeSummary, type Resume, type ResumeProject } from "@/lib/resume";
import { downloadResumePdf } from "@/lib/resumePdf";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/resume")({
  head: () => pageHead("Resume builder", "Build a one-page ATS-friendly resume with a live ATS check and score."),
  component: ResumePage,
});

const field = "mt-1 min-h-12 break-words w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] text-foreground outline-hidden focus:border-ember/60";

function ResumePage() {
  const { career, updateCareer, profile, preferences, learn, answers, hydrated } = useApp();
  const c = useCareer();
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [hl, setHl] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated || career.resume) return;
    const ids = [...new Set([...preferences.knownSkills.map((k) => k.id), ...Object.entries(learn.bySkill).filter(([, v]) => v >= 1).map(([k]) => k)])];
    updateCareer((s) => (s.resume ? s : { ...s, resume: prefillResume({ name: profile.name, email: profile.email, phone: profile.phone, year: answers.year, skills: ids.map((id) => skillById(id)?.name.replace(/ basics$/i, "").replace(/ concepts$/i, "") ?? id), projects: c.projectNames, roleName: c.role1?.name ?? "", tools: c.role1?.tools ?? [] }) }));
  }, [hydrated, career.resume, preferences.knownSkills, learn.bySkill, profile, answers.year, c.projectNames, c.role1, updateCareer]);

  const r = career.resume;
  if (!r) return <main className="min-h-dvh bg-background" />;
  const ats = atsCheck(r, c.keywords);
  const set = (patch: Partial<Resume>) => updateCareer((s) => (s.resume ? { ...s, resume: { ...s.resume, ...patch } } : s));
  const jump = (id: string) => { setHl(id); setView("edit"); window.setTimeout(() => document.getElementById(`rs-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60); window.setTimeout(() => setHl(null), 2400); };

  return (
    <CareerScreen wide label="— Resume builder" title={["One page.", "Zero guesswork."]} intro="Saved automatically. Both templates are single column and ATS-safe.">
      {/* Print-only copy */}
      <div className="hidden print:block print-resume"><ResumePaper r={r} template={career.template} /></div>

      <div className="print:hidden">
        <Card className="border-ember/40 shadow-ember">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
            <ScoreRing value={ats.score} size={96} stroke={8} tone={ats.score >= 80 ? "success" : ats.score >= 50 ? "xp" : "ember"} caption="Score" />
            <div className="min-w-0">
              <MonoLabel>— ATS check · {ats.checks.filter((x) => x.pass).length} / {ats.checks.length} pass</MonoLabel>
              <p className="mt-1 text-[14px] text-muted-foreground">{ats.score >= 80 ? "Ready to send." : "Fix the warnings below to reach 80."}</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {ats.checks.map((ch) => (
              <li key={ch.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 text-[13px]">
                {ch.pass ? <Check className="mt-0.5 size-4 text-success" /> : <TriangleAlert className="mt-0.5 size-4 text-xp" />}
                <span className="min-w-0"><span className="font-medium">{ch.label}</span><span className="text-muted-foreground"> · {ch.detail}</span></span>
              </li>
            ))}
          </ul>
          {c.keywords.length > 0 && (
            <div className="mt-4">
              <MonoLabel>— Keywords for {c.role1?.name}</MonoLabel>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ats.matched.map((k) => <span key={k} className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-[12px] text-success"><Check className="size-3" />{k}</span>)}
                {ats.missing.map((k) => (
                  <button key={k} type="button" onClick={() => jump("skills")} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-xp/60 px-2.5 text-[12px] text-xp" title="Add to Skills or a project bullet">
                    <Plus className="size-3" />{k}
                  </button>
                ))}
              </div>
              {ats.missing.length > 0 && <p className="mt-2 text-[12px] text-muted-foreground">Tap a missing keyword: add it to Skills (only if you really know it) or mention it in a project bullet.</p>}
            </div>
          )}
        </Card>

        <AiPolish r={r} roleName={c.role1?.name ?? ""} matched={ats.matched} missing={ats.missing} />

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="flex gap-2">{(["classic", "modern"] as const).map((t) => <Pill key={t} active={career.template === t} onClick={() => updateCareer((s) => ({ ...s, template: t }))}>{t === "classic" ? "Classic" : "Modern"}</Pill>)}</div>
          <PdfButton r={r} template={career.template} />
        </div>

        <div className="mt-2 flex justify-end"><button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-1.5 px-2 text-[13px] text-muted-foreground"><Printer className="size-4" />Print instead</button></div>

        <div className="mt-2 grid grid-cols-2 gap-2 rounded-full border border-border p-1 md:hidden" role="tablist" aria-label="Resume view">
          {(["edit", "preview"] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn("relative min-h-11 rounded-full text-[14px] font-semibold", view === v ? "text-foreground" : "text-muted-foreground")}>
              {view === v && <motion.span layoutId="rs-tab" className="absolute inset-0 rounded-full bg-raised edge-highlight" transition={spring.snappy} />}
              <span className="relative">{v === "edit" ? "Edit" : "Preview"}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div className={cn("min-w-0", view === "preview" && "hidden md:block")}><Editor r={r} set={set} hl={hl} roleName={c.role1?.name ?? ""} year={answers.year} suggestions={c.keywords} tools={c.role1?.tools ?? []} /></div>
          <div className={cn("min-w-0", view === "edit" && "hidden md:block")}><Preview r={r} template={career.template} /></div>
        </div>
      </div>
    </CareerScreen>
  );
}

function Preview({ r, template }: { r: Resume; template: "classic" | "modern" }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 794));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="md:sticky md:top-6">
      <div ref={box} className="overflow-hidden rounded-[12px] shadow-[0_20px_60px_-20px_var(--ember-a)]" style={{ height: 1123 * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: 794 }}><ResumePaper r={r} template={template} /></div>
      </div>
    </div>
  );
}

function Section({ id, title, hl, children }: { id: string; title: string; hl: string | null; children: React.ReactNode }) {
  return (
    <section id={`rs-${id}`} className={cn("rounded-[20px] border bg-surface p-4 transition-colors edge-highlight", hl === id ? "border-xp" : "border-border")}>
      <MonoLabel>— {title}</MonoLabel>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Editor({ r, set, hl, roleName, year, suggestions, tools }: { r: Resume; set: (p: Partial<Resume>) => void; hl: string | null; roleName: string; year: string | null; suggestions: string[]; tools: string[] }) {
  const [skill, setSkill] = useState("");
  const addSkill = (s: string) => { const v = s.trim(); if (v && !r.skills.some((x) => x.toLowerCase() === v.toLowerCase())) set({ skills: [...r.skills, v] }); setSkill(""); };
  const setProject = (i: number, p: Partial<ResumeProject>) => set({ projects: r.projects.map((x, k) => (k === i ? { ...x, ...p } : x)) });
  return (
    <div className="space-y-4">
      <Section id="contact" title="Contact" hl={hl}>
        <label className="block text-[13px]">Full name<AutoText singleLine className={field} value={r.name} onChange={(v) => set({ name: v })} /></label>
        <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
          <label className="mt-2 block text-[13px]">Email<input type="email" className={field} value={r.email} onChange={(e) => set({ email: e.target.value })} /></label>
          <label className="mt-2 block text-[13px]">Phone<input type="tel" className={field} value={r.phone} onChange={(e) => set({ phone: e.target.value })} /></label>
          <label className="mt-2 block text-[13px]">City<AutoText singleLine className={field} value={r.location} onChange={(v) => set({ location: v })} /></label>
          <label className="mt-2 block text-[13px]">GitHub / LinkedIn<AutoText singleLine className={field} value={r.links} onChange={(v) => set({ links: v })} placeholder="github.com/you" /></label>
        </div>
      </Section>
      <Section id="summary" title="Summary" hl={hl}>
        <AutoText className={cn(field, "min-h-24")} value={r.summary} onChange={(v) => set({ summary: v })} aria-label="Summary" placeholder="2–3 lines about who you are and the role you want." />
        <button type="button" onClick={() => set({ summary: writeSummary({ roleName, skills: r.skills, projects: r.projects.map((p) => p.title).filter(Boolean), year }) })}
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-ember/50 bg-ember/10 px-4 text-[13px] font-semibold"><Sparkles className="size-4" />Write it for me</button>
      </Section>
      <Section id="skills" title="Skills" hl={hl}>
        <div className="flex flex-wrap gap-1.5">
          {r.skills.map((s) => <button key={s} type="button" onClick={() => set({ skills: r.skills.filter((x) => x !== s) })} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-foreground/5 px-3 text-[13px]" aria-label={`Remove ${s}`}>{s}<X className="size-3 text-muted-foreground" /></button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); addSkill(skill); }} className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <input className={field} value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Add a skill" aria-label="Add a skill" />
          <button type="submit" className="mt-1 grid size-12 place-items-center rounded-full bg-raised edge-highlight" aria-label="Add skill"><Plus className="size-5" /></button>
        </form>
        {suggestions.some((k) => !r.skills.some((x) => x.toLowerCase() === k.toLowerCase())) && (
          <div className="mt-3">
            <MonoLabel>— Suggested for {roleName || "your role"}</MonoLabel>
            <p className="mt-1 text-[12px] text-muted-foreground">Add only skills you really know.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestions.filter((k) => !r.skills.some((x) => x.toLowerCase() === k.toLowerCase())).map((k) => (
                <button key={k} type="button" onClick={() => addSkill(k)} className="inline-flex min-h-9 items-center gap-1 rounded-full border border-dashed border-border px-3 text-[12.5px] text-muted-foreground"><Plus className="size-3" />{k}</button>
              ))}
            </div>
          </div>
        )}
      </Section>
      <Section id="projects" title="Projects" hl={hl}>
        <div className="space-y-4">
          {r.projects.map((p, i) => <ProjectEditor key={i} p={p} onChange={(x) => setProject(i, x)} onRemove={() => set({ projects: r.projects.filter((_, k) => k !== i) })} />)}
        </div>
        {r.projects.length < 4 && <button type="button" onClick={() => set({ projects: [...r.projects, { title: "", tech: tools.slice(0, 3).join(", "), link: "", bullets: [] }] })} className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14px] text-ember"><Plus className="size-4" />Add project</button>}
      </Section>
      <Section id="education" title="Education" hl={hl}>
        <label className="block text-[13px]">Degree<AutoText singleLine className={field} value={r.degree} onChange={(v) => set({ degree: v })} /></label>
        <label className="mt-2 block text-[13px]">College<AutoText singleLine className={field} value={r.college} onChange={(v) => set({ college: v })} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="mt-2 block text-[13px]">Year<input className={field} value={r.year} onChange={(e) => set({ year: e.target.value })} /></label>
          <label className="mt-2 block text-[13px]">CGPA / %<input className={field} value={r.score} onChange={(e) => set({ score: e.target.value })} /></label>
        </div>
      </Section>
      <Section id="certificates" title="Certificates (one per line)" hl={hl}>
        <AutoText className={cn(field, "min-h-20")} value={r.certificates.join("\n")} onChange={(v) => set({ certificates: v.split("\n") })} aria-label="Certificates" placeholder="Responsive Web Design — freeCodeCamp" />
      </Section>
      <Section id="achievements" title="Achievements (one per line)" hl={hl}>
        <AutoText className={cn(field, "min-h-20")} value={r.achievements.join("\n")} onChange={(v) => set({ achievements: v.split("\n") })} aria-label="Achievements" placeholder="Won 2nd place in college hackathon (120 teams)" />
      </Section>
    </div>
  );
}

function ProjectEditor({ p, onChange, onRemove }: { p: ResumeProject; onChange: (x: Partial<ResumeProject>) => void; onRemove: () => void }) {
  const [helper, setHelper] = useState(false);
  const [b, setB] = useState({ verb: "Developed", what: "", tech: p.tech, result: "" });
  useEffect(() => { setB((x) => (x.tech ? x : { ...x, tech: p.tech })); }, [p.tech]);
  return (
    <div className="rounded-[16px] border border-border bg-background/40 p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <AutoText singleLine className={field} value={p.title} onChange={(v) => onChange({ title: v })} placeholder="Project name" aria-label="Project name" />
        <button type="button" onClick={onRemove} className="mt-1 grid size-12 place-items-center rounded-full text-muted-foreground" aria-label="Remove project"><X className="size-4" /></button>
      </div>
      <div className="grid grid-cols-1 gap-x-2 sm:grid-cols-2">
        <AutoText singleLine className={field} value={p.tech} onChange={(v) => onChange({ tech: v })} placeholder="Tech used" aria-label="Tech used" />
        <AutoText singleLine className={field} value={p.link} onChange={(v) => onChange({ link: v })} placeholder="Live link" aria-label="Live link" />
      </div>
      <MonoLabel className="mt-3 block">Bullets</MonoLabel>
      {p.bullets.map((x, k) => (
        <div key={k} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <AutoText className={cn(field, "text-[14px]")} value={x} onChange={(v) => onChange({ bullets: p.bullets.map((y, j) => (j === k ? v : y)) })} aria-label={`Bullet ${k + 1}`} />
          <button type="button" onClick={() => onChange({ bullets: p.bullets.filter((_, j) => j !== k) })} className="mt-1 grid size-11 place-items-center text-muted-foreground" aria-label="Remove bullet"><X className="size-4" /></button>
        </div>
      ))}
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange({ bullets: [...p.bullets, ""] })} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border px-3 text-[13px]"><Plus className="size-4" />Bullet</button>
        <button type="button" onClick={() => setHelper((h) => !h)} aria-expanded={helper} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-ember/50 bg-ember/10 px-3 text-[13px] font-semibold"><Wand2 className="size-4" />Write it for me<motion.span animate={{ rotate: helper ? 180 : 0 }}><ChevronDown className="size-4" /></motion.span></button>
      </div>
      <AnimatePresence initial={false}>
        {helper && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: dur.medium, ease: ease.enter }} className="overflow-hidden">
            <div className="mt-3 rounded-[14px] border border-border p-3">
              <MonoLabel>Action verb + what + tech + result</MonoLabel>
              <p className="mt-1 text-[12px] text-muted-foreground">Write only what you really did. A number makes it stronger.</p>
              <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                {ACTION_VERBS.map((v) => <button key={v} type="button" onClick={() => setB({ ...b, verb: v })} className={cn("min-h-9 shrink-0 rounded-full px-3 text-[12px]", b.verb === v ? "bg-ember/20 text-foreground" : "bg-foreground/5 text-muted-foreground")}>{v}</button>)}
              </div>
              <input className={field} value={b.what} onChange={(e) => setB({ ...b, what: e.target.value })} placeholder="What: a 2D platformer with three levels" aria-label="What you did" />
              <input className={field} value={b.tech} onChange={(e) => setB({ ...b, tech: e.target.value })} placeholder="Tech: Unity and C#" aria-label="Tech" />
              <input className={field} value={b.result} onChange={(e) => setB({ ...b, result: e.target.value })} placeholder="Result: implementing player physics and collectibles" aria-label="Result" />
              {b.what.trim() && <p className="mt-2 text-[13px] text-muted-foreground">{writeBullet(b)}</p>}
              <Button className="mt-3 w-full" disabled={!b.what.trim()} onClick={() => { onChange({ bullets: [...p.bullets.filter((x) => x.trim()), writeBullet(b)] }); setB({ ...b, what: "", result: "" }); }} magnetic={false}>Add bullet</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PdfButton({ r, template }: { r: Resume; template: "classic" | "modern" }) {
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try { const name = await downloadResumePdf(r, template); toast.success(`Downloaded ${name}`); }
    catch { toast.error("Couldn't create the PDF. Try Print instead."); }
    finally { setBusy(false); }
  };
  return <Button variant="secondary" icon={busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} onClick={go} disabled={busy} className="px-4">Download PDF</Button>;
}

const AI_LINKS = [{ name: "ChatGPT", href: "https://chatgpt.com" }, { name: "Claude", href: "https://claude.ai" }, { name: "Gemini", href: "https://gemini.google.com" }];

function AiPolish({ r, roleName, matched, missing }: { r: Resume; roleName: string; matched: string[]; missing: string[] }) {
  const [jd, setJd] = useState("");
  const prompt = atsPrompt({ resume: r, roleName, matched, missing, jobDescription: jd });
  const open = (href: string) => {
    void copyText(prompt).then(() => toast.success("Prompt copied. Paste it in the chat."));
    window.open(href, "_blank", "noopener");
  };
  return (
    <Card className="mt-4">
      <MonoLabel>— AI polish</MonoLabel>
      <p className="mt-1 text-[14px] text-muted-foreground">Let an AI chat sharpen your bullets and tailor your resume. It is told never to invent experience.</p>
      <label className="mt-3 block text-[13px]">Paste a job description (optional)
        <AutoText className={cn(field, "min-h-24")} value={jd} onChange={setJd} placeholder="Paste the job post here to tailor your resume to it." />
      </label>
      <CopyButton text={prompt} label="Copy ATS prompt" className="mt-3 w-full" />
      <div className="mt-2 grid grid-cols-3 gap-2">
        {AI_LINKS.map((l) => (
          <button key={l.name} type="button" onClick={() => open(l.href)} className="inline-flex min-h-12 items-center justify-center gap-1 rounded-full border border-border text-[13px] font-semibold">
            {l.name}<ExternalLink className="size-3.5 text-muted-foreground" />
          </button>
        ))}
      </div>
    </Card>
  );
}
