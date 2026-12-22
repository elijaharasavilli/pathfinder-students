import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check, FileUp, Github, Loader2, Plus, ShieldCheck, Sparkles, Trash2, TriangleAlert, X, Zap } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AiHandoff } from "@/components/pf/AiHandoff";
import { AutoText } from "@/components/pf/AutoText";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { Card, CareerScreen, Pill, ScoreRing } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { keywordsFor } from "@/data/career";
import { roleById } from "@/data/roles";
import { skillById } from "@/data/skills";
import { useLearner } from "@/hooks/use-learner";
import { MAX_PROJECTS, type ProjectUpload } from "@/lib/career";
import { ACCEPT, extractText, FileReadError } from "@/lib/docText";
import { dur, ease, listContainer, listItem, vibrate } from "@/lib/motion";
import { daysSaved, type KnownSkill } from "@/lib/plan";
import { analyzeProject, fetchGitHubProject, parseGitHubUrl, ProjectFetchError, type ProjectSource } from "@/lib/projectAnalysis";
import { projectReviewPrompt, resumeReviewPrompt, skillCheckPrompt } from "@/lib/prompts";
import { analyzeResume, redactContact, SECTION_LABELS, type Severity } from "@/lib/resumeAnalysis";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/analyze")({
  head: () => pageHead("Analyze my resume & projects", "Upload your resume and projects: get honest checks, a faster roadmap and expert AI prompts."),
  component: AnalyzePage,
});

const field = "mt-1 min-h-12 w-full break-words rounded-[14px] border border-border bg-background/60 px-4 text-[15px] text-foreground outline-hidden focus:border-ember/60";
const SEV: Record<Severity, string> = { high: "text-ember", medium: "text-xp", low: "text-muted-foreground" };

function AnalyzePage() {
  return (
    <CareerScreen
      label="— Analyze"
      title={["Your resume,", "your projects."]}
      intro={<>Upload them and get honest checks, a <b className="text-foreground">faster roadmap</b> and expert AI prompts made just for you.</>}
    >
      <p className="flex items-start gap-2 rounded-[14px] border border-success/30 bg-success/10 px-4 py-3 text-[13px] text-foreground/90">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
        <span>Files are read <b>on this device</b> — they're never uploaded to a server. Only the text is saved privately to your account. Phone and email are hidden from AI prompts unless you allow them.</span>
      </p>
      <ResumeSection />
      <ProjectsSection />
      <FastTrack />
    </CareerScreen>
  );
}

/* ---------------- Resume ---------------- */

function ResumeSection() {
  const { career, updateCareer, displayRoleIds } = useApp();
  const learner = useLearner();
  const upload = career.uploads.resume;
  const role = roleById(displayRoleIds[0] ?? "");
  const keywords = useMemo(() => (role ? keywordsFor(role) : []), [role]);
  const analysis = useMemo(() => (upload ? analyzeResume(upload.text, keywords) : null), [upload, keywords]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paste, setPaste] = useState(false);
  const [pasted, setPasted] = useState("");
  const [jd, setJd] = useState("");
  const [contact, setContact] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const save = (fileName: string, text: string) => {
    updateCareer((c) => ({ ...c, uploads: { ...c.uploads, resume: { fileName, text, at: new Date().toISOString() } } }));
    vibrate(12);
    toast.success("Resume analyzed", { description: "Scroll down to see what to fix." });
  };
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setError(null);
    try { save(file.name, await extractText(file)); }
    catch (err) { setError(err instanceof FileReadError ? err.message : "Couldn't read that file. Try another one or paste the text."); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  };
  const onPaste = () => {
    if (pasted.replace(/\s/g, "").length < 40) { setError("Paste the full text of your resume (it looks too short)."); return; }
    setError(null); save("Pasted text", pasted.slice(0, 20_000)); setPaste(false); setPasted("");
  };
  const remove = () => updateCareer((c) => ({ ...c, uploads: { ...c.uploads, resume: null } }));

  const prompt = upload && analysis
    ? resumeReviewPrompt({ learner, resumeText: contact ? upload.text : redactContact(upload.text), analysis, jobDescription: jd })
    : "";

  return (
    <section className="mt-6" aria-label="Resume">
      <MonoLabel>— 01 · Resume</MonoLabel>
      <AnimatePresence mode="wait" initial={false}>
        {!upload || !analysis ? (
          <motion.div key="empty" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.medium, ease: ease.enter }}>
            <Card className="mt-3">
              <button
                type="button"
                onClick={() => input.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); void onFile(e.dataTransfer.files[0]); }}
                disabled={busy}
                className="grid w-full place-items-center gap-2 rounded-[18px] border border-dashed border-ember/50 bg-ember/5 px-4 py-8 text-center"
              >
                {busy ? <Loader2 className="size-7 animate-spin text-ember" /> : <FileUp className="size-7 text-ember" />}
                <span className="text-[15px] font-semibold">{busy ? "Reading your resume…" : "Upload your resume"}</span>
                <span className="text-[12.5px] text-muted-foreground">PDF, Word (.docx) or text · up to 5 MB</span>
              </button>
              <input ref={input} type="file" accept={ACCEPT} className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} aria-label="Choose resume file" />
              {error && <p role="alert" className="mt-3 flex items-start gap-2 text-[13px] text-ember"><TriangleAlert className="mt-0.5 size-4 shrink-0" />{error}</p>}
              <button type="button" onClick={() => setPaste((p) => !p)} className="mt-3 min-h-11 text-[13px] font-semibold text-muted-foreground underline-offset-4 hover:underline">
                {paste ? "Hide text box" : "No file? Paste the text instead"}
              </button>
              <AnimatePresence initial={false}>
                {paste && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <AutoText className={cn(field, "min-h-32 py-3")} value={pasted} onChange={setPasted} placeholder="Paste your full resume text here" />
                    <Button className="mt-2 w-full" onClick={onPaste}>Analyze text</Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.medium, ease: ease.enter }}>
            <Card className="mt-3">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                <ScoreRing value={analysis.score} size={92} stroke={7} tone={analysis.score >= 75 ? "success" : analysis.score >= 50 ? "xp" : "ember"} caption="ATS" />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{upload.fileName}</p>
                  <p className="text-[13px] text-muted-foreground">{analysis.words} words · {analysis.bullets} bullets · {analysis.sections.length} sections</p>
                  <button type="button" onClick={remove} className="mt-1 inline-flex min-h-10 items-center gap-1 text-[13px] text-muted-foreground"><Trash2 className="size-3.5" />Remove</button>
                </div>
              </div>
              <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-4 flex flex-col gap-2">
                {analysis.issues.length ? analysis.issues.map((x) => (
                  <motion.li key={x.id} variants={listItem} className="rounded-[14px] border border-border bg-background/40 px-4 py-3">
                    <p className={cn("text-[14px] font-semibold", SEV[x.severity])}>{x.message}</p>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{x.fix}</p>
                  </motion.li>
                )) : <motion.li variants={listItem} className="flex items-center gap-2 text-[14px] text-success"><Check className="size-4" />No major problems found. Nice work.</motion.li>}
              </motion.ul>
              <MonoLabel className="mt-5 block">— Sections found</MonoLabel>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(Object.keys(SECTION_LABELS) as (keyof typeof SECTION_LABELS)[]).map((s) => (
                  <span key={s} className={cn("rounded-full border px-2.5 py-1 text-[12px]", analysis.sections.includes(s) ? "border-success/40 text-success" : "border-border text-muted-foreground line-through")}>{SECTION_LABELS[s]}</span>
                ))}
              </div>
              {keywords.length > 0 && <>
                <MonoLabel className="mt-5 block">— {role?.name} keywords · {analysis.keywords.matched.length}/{keywords.length}</MonoLabel>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {keywords.map((k) => <span key={k} className={cn("rounded-full px-2.5 py-1 text-[12px]", analysis.keywords.matched.includes(k) ? "bg-success/15 text-success" : "border border-dashed border-border text-muted-foreground")}>{k}</span>)}
                </div>
              </>}
            </Card>
            <Card className="mt-3">
              <MonoLabel>— Expert AI review</MonoLabel>
              <p className="mt-1 text-[14px] text-muted-foreground">A recruiter-style review: scores, the 5 biggest fixes, every bullet rewritten and a full improved resume. It's told never to invent anything.</p>
              <label className="mt-3 block text-[13px]">Job description (optional — makes it tailored)
                <AutoText className={cn(field, "min-h-20 py-3")} value={jd} onChange={setJd} placeholder="Paste a job post here" />
              </label>
              <button type="button" role="switch" aria-checked={contact} onClick={() => setContact((v) => !v)} className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 text-left text-[13px]">
                <span>Include my phone & email in the prompt</span>
                <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", contact ? "bg-success" : "bg-foreground/15")}><span className={cn("absolute top-0.5 size-5 rounded-full bg-foreground transition-all", contact ? "right-0.5" : "left-0.5")} /></span>
              </button>
              <div className="mt-3"><AiHandoff prompt={prompt} label="Copy resume review prompt" /></div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------------- Projects ---------------- */

function ProjectsSection() {
  const { career, updateCareer } = useApp();
  const learner = useLearner();
  const projects = career.uploads.projects;
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const full = projects.length >= MAX_PROJECTS;

  const add = (source: ProjectSource) => {
    const item: ProjectUpload = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, source: { ...source, readme: source.readme.slice(0, 6000) }, at: new Date().toISOString() };
    updateCareer((c) => ({ ...c, uploads: { ...c.uploads, projects: [item, ...c.uploads.projects].slice(0, MAX_PROJECTS) } }));
    vibrate(12);
    toast.success(`"${source.name}" analyzed`);
  };
  const fromGitHub = async () => {
    if (!parseGitHubUrl(url)) { setError("Paste a link like github.com/yourname/your-project"); return; }
    if (projects.some((p) => p.source.url && parseGitHubUrl(p.source.url)?.repo.toLowerCase() === parseGitHubUrl(url)?.repo.toLowerCase())) { setError("You've already added this project."); return; }
    setBusy(true); setError(null);
    try { add(await fetchGitHubProject(url)); setUrl(""); }
    catch (err) { setError(err instanceof ProjectFetchError ? err.message : "Couldn't reach GitHub. Check your internet and try again."); }
    finally { setBusy(false); }
  };
  const fromText = () => {
    if (name.trim().length < 2 || desc.trim().length < 30) { setError("Give the project a name and describe it in at least a couple of sentences."); return; }
    setError(null);
    add({ name: name.trim(), url: null, description: desc.trim(), readme: desc.trim(), languages: {}, homepage: null, topics: [], pushedAt: null, fork: false });
    setName(""); setDesc(""); setManual(false);
  };
  const remove = (id: string) => updateCareer((c) => ({ ...c, uploads: { ...c.uploads, projects: c.uploads.projects.filter((p) => p.id !== id) } }));

  return (
    <section className="mt-8" aria-label="Projects">
      <MonoLabel>— 02 · Projects · {projects.length}/{MAX_PROJECTS}</MonoLabel>
      {!full && (
        <Card className="mt-3">
          <label className="block text-[13px]">Public GitHub repository link
            <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void fromGitHub(); }} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="github.com/you/project" className={cn(field, "mt-0")} />
              <Button className="px-5" onClick={() => void fromGitHub()} disabled={busy || !url.trim()} icon={busy ? <Loader2 className="size-4 animate-spin" /> : <Github className="size-4" />}>Check</Button>
            </div>
          </label>
          {error && <p role="alert" className="mt-3 flex items-start gap-2 text-[13px] text-ember"><TriangleAlert className="mt-0.5 size-4 shrink-0" />{error}</p>}
          <button type="button" onClick={() => setManual((m) => !m)} className="mt-3 min-h-11 text-[13px] font-semibold text-muted-foreground underline-offset-4 hover:underline">
            {manual ? "Hide" : "Not on GitHub? Describe it instead"}
          </button>
          <AnimatePresence initial={false}>
            {manual && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" className={field} />
                <AutoText className={cn(field, "min-h-24 py-3")} value={desc} onChange={setDesc} placeholder="What does it do? Which tech did you use? What was hard?" />
                <Button className="mt-2 w-full" icon={<Plus className="size-4" />} onClick={fromText}>Add project</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}
      <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-3 flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {projects.map((p) => <ProjectCard key={p.id} p={p} learner={learner} onRemove={() => remove(p.id)} />)}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function ProjectCard({ p, learner, onRemove }: { p: ProjectUpload; learner: ReturnType<typeof useLearner>; onRemove: () => void }) {
  const a = useMemo(() => analyzeProject(p.source), [p.source]);
  const [open, setOpen] = useState(false);
  return (
    <motion.div layout variants={listItem} exit={{ opacity: 0, scale: 0.96 }}>
      <Card>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold">{p.source.name}</p>
            {p.source.url && <a href={p.source.url} target="_blank" rel="noreferrer" className="block truncate text-[12.5px] text-muted-foreground underline-offset-4 hover:underline">{p.source.url.replace(/^https?:\/\//, "")}</a>}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {a.languages.map((l) => <span key={l.name} className="rounded-full bg-raised px-2.5 py-1 font-mono text-[11px]">{l.name} {l.pct}%</span>)}
            </div>
          </div>
          <ScoreRing value={a.score} size={64} stroke={6} tone={a.score >= 75 ? "success" : a.score >= 50 ? "xp" : "ember"} />
        </div>
        <ul className="mt-3 flex flex-col gap-1.5">
          {a.checks.map((c) => (
            <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-[13px]">
              {c.ok ? <Check className="mt-0.5 size-4 text-success" /> : <X className="mt-0.5 size-4 text-ember" />}
              <span><span className={c.ok ? "text-foreground" : "font-semibold text-foreground"}>{c.label}</span>{!c.ok && <span className="block text-muted-foreground">{c.fix}</span>}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Button variant="secondary" icon={<Sparkles className="size-4" />} onClick={() => setOpen((o) => !o)}>{open ? "Hide AI review" : "Expert AI review"}</Button>
          <button type="button" onClick={onRemove} aria-label={`Remove ${p.source.name}`} className="grid size-[52px] place-items-center rounded-full border border-border text-muted-foreground"><Trash2 className="size-4" /></button>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <p className="mt-3 text-[13px] text-muted-foreground">A hiring-manager review: what it proves, scores, top 5 improvements, README outline, resume bullets and likely interview questions.</p>
              <div className="mt-2"><AiHandoff prompt={projectReviewPrompt({ learner, project: p.source, analysis: a })} label="Copy project review prompt" /></div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}

/* ---------------- Faster roadmap ---------------- */

function FastTrack() {
  const { career, preferences, setPref, displayRoleIds } = useApp();
  const learner = useLearner();
  const roleSkills = useMemo(() => [...new Set(displayRoleIds.flatMap((id) => roleById(id)?.skillIds ?? []))], [displayRoleIds]);
  const found = useMemo(() => {
    const ids = new Set<string>();
    if (career.uploads.resume) for (const h of analyzeResume(career.uploads.resume.text, []).skills) ids.add(h.id);
    for (const p of career.uploads.projects) for (const id of analyzeProject(p.source).skillIds) ids.add(id);
    const known = new Set(preferences.knownSkills.map((k) => k.id));
    return [...ids].filter((id) => !known.has(id) && roleSkills.includes(id) && skillById(id));
  }, [career.uploads, preferences.knownSkills, roleSkills]);
  const [picked, setPicked] = useState<string[] | null>(null);
  const chosen = picked ?? found;
  const saved = daysSaved(chosen.map((id): KnownSkill => ({ id, level: "basics" })), roleSkills);

  if (!found.length) return null;
  const apply = () => {
    if (!chosen.length) return;
    setPref("knownSkills", [...preferences.knownSkills, ...chosen.map((id): KnownSkill => ({ id, level: "basics" }))]);
    setPicked([]);
    vibrate([10, 30, 10]);
    toast.success("Roadmap updated", { description: `About ${saved} day${saved === 1 ? "" : "s"} saved. Finished days and XP stay.` });
  };
  return (
    <section className="mt-8" aria-label="Faster roadmap">
      <MonoLabel>— 03 · Faster roadmap</MonoLabel>
      <Card className="mt-3 border-ember/40">
        <p className="flex items-center gap-2 text-[16px] font-semibold"><Zap className="size-4 text-ember" />Skip what you already know</p>
        <p className="mt-1 text-[14px] text-muted-foreground">Your resume and projects show these skills from your roadmap. Keep only the ones you <b className="text-foreground">really</b> know — they'll be marked as Basics.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {found.map((id) => {
            const on = chosen.includes(id);
            return <Pill key={id} active={on} onClick={() => setPicked(on ? chosen.filter((x) => x !== id) : [...chosen, id])}>{on && <Check className="size-3.5" />}{skillById(id)?.name ?? id}</Pill>;
          })}
        </div>
        <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.12em] text-ember">— {chosen.length} skill{chosen.length === 1 ? "" : "s"} · saves ~{saved} day{saved === 1 ? "" : "s"}</p>
        <Button className="mt-3 w-full" onClick={apply} disabled={!chosen.length} icon={<Zap className="size-4" />}>Update my roadmap</Button>
        <p className="mt-4 text-[13px] text-muted-foreground">Not sure? Let an AI test you first — 3 questions per skill, then it tells you what to skip.</p>
        <div className="mt-2"><AiHandoff prompt={skillCheckPrompt(learner, found.map((id) => skillById(id)?.name ?? id))} label="Copy skill-check prompt" /></div>
      </Card>
    </section>
  );
}
