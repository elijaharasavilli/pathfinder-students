import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Download, ExternalLink, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { copyText, CopyButton } from "@/components/pf/CareerBits";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { useLenis } from "@/hooks/use-lenis";
import { useMasterInput } from "@/hooks/use-master-input";
import { useCareer } from "@/hooks/use-career";
import { atsPrompt, prefillResume } from "@/lib/resume";
import { resumeReviewPrompt } from "@/lib/prompts";
import { analyzeResume, redactContact } from "@/lib/resumeAnalysis";
import { useLearner } from "@/hooks/use-learner";
import { PromptGate } from "@/components/pf/PromptGate";
import { buildMasterPrompt, buildQuickPrompt, QUICK_PROMPTS, type QuickId } from "@/lib/masterPrompt";
import { dur, ease, listContainer, listItem, spring } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/master-prompt")({
  head: () => pageHead("Master Prompt", "One detailed prompt with everything about your learning, ready for ChatGPT, Claude or Gemini."),
  component: MasterPromptPage,
});

const AIS = [
  { name: "ChatGPT", url: "https://chatgpt.com" },
  { name: "Claude", url: "https://claude.ai" },
  { name: "Gemini", url: "https://gemini.google.com" },
];

function MasterPromptPage() {
  useLenis();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { career, updateCareer, hydrated } = useApp();
  const input = useMasterInput();
  const [contact, setContact] = useState(false);
  const [quick, setQuick] = useState<QuickId | "tailor" | null>(null);
  const cc = useCareer();
  const [closed, setClosed] = useState<string[]>([]);
  const [intro, setIntro] = useState<boolean | null>(null);
  const mp = useMemo(() => buildMasterPrompt(input, { includeContact: contact }), [input, contact]);
  const learner = useLearner();
  const tailor = () => {
    // Prefer the resume the student uploaded (their real one) when they haven't used the builder.
    const up = career.uploads.resume;
    if (!career.resume && up) {
      const analysis = analyzeResume(up.text, cc.keywords);
      return resumeReviewPrompt({ learner, resumeText: contact ? up.text : redactContact(up.text), analysis, jobDescription: "[Paste the job description here]" });
    }
    const base = career.resume ?? prefillResume({ name: "", email: "", phone: "", year: null, skills: [], projects: [], roleName: "" });
    const resume = contact ? base : { ...base, email: "", phone: "" };
    return atsPrompt({ resume, roleName: cc.role1?.name ?? "", matched: cc.ats?.matched ?? [], missing: cc.ats?.missing ?? cc.keywords, jobDescription: "[Paste the job description here]" });
  };
  const text = quick === "tailor" ? tailor() : quick ? buildQuickPrompt(quick, input, { includeContact: contact }) : mp.text;
  const words = quick ? text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length : mp.words;

  // Peak moment only on the first open.
  useEffect(() => {
    if (!hydrated || intro !== null) return;
    setIntro(!career.promptSeen && !reduced);
    if (!career.promptSeen) updateCareer((s) => ({ ...s, promptSeen: true }));
  }, [hydrated, intro, career.promptSeen, reduced, updateCareer]);
  useEffect(() => {
    if (!intro) return undefined;
    const t = window.setTimeout(() => setIntro(false), 2200);
    return () => window.clearTimeout(t);
  }, [intro]);

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "pathfinder-master-prompt.txt"; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "My PathFinder Master Prompt", text }); return; } catch { /* cancelled */ } }
    await copyText(text); toast("Prompt copied. Paste it in the chat.");
  };
  const open = async (url: string) => {
    await copyText(text);
    toast("Prompt copied. Paste it in the chat.");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="relative min-h-dvh overflow-hidden bg-background grain">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px]">
        <ParticleScene spec={{ kind: "document" }} className={cn("transition-opacity duration-1000", intro ? "opacity-100" : "opacity-40")} />
      </div>
      <div className="relative mx-auto flex w-full max-w-[560px] flex-col pb-nav lg:max-w-[860px] pt-[env(safe-area-inset-top)]">
        <ScreenTop label="— Pro" onBack={() => navigate({ to: "/career" })} />
        <div className="px-5 pt-[180px]">
          <MonoLabel className="text-xp">— Master Prompt</MonoLabel>
          <RevealText lines={["Your AI mentor,", "fully briefed."]} delay={intro ? 1.4 : 0} className="display-hero mt-3 text-[44px] leading-[0.98]" lineClassName={(i) => (i === 1 ? "text-muted-foreground" : "")} />
          <p className="mt-3 text-[15px] text-muted-foreground">Everything about your learning in one prompt. It updates live as you learn.</p>
        </div>

        <PromptGate className="mx-5 mt-6">
        <AnimatePresence>
          {intro === false && (
            <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring.smooth, delay: 0.1 }} className="px-5">
              <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Prompt type">
                <Chip active={!quick} onClick={() => setQuick(null)}>Full prompt</Chip>
                {QUICK_PROMPTS.map((q) => <Chip key={q.id} active={quick === q.id} onClick={() => setQuick(q.id)}>{q.label}</Chip>)}
                <Chip active={quick === "tailor"} onClick={() => setQuick("tailor")}>Tailor my resume to a job</Chip>
              </div>

              <label className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[18px] border border-border bg-surface px-4 py-3 edge-highlight">
                <span className="min-w-0"><span className="block text-[14px] font-semibold">Include contact details</span><span className="block text-[12px] text-muted-foreground">Phone and email stay out unless you turn this on.</span></span>
                <button type="button" role="switch" aria-checked={contact} onClick={() => setContact((v) => !v)} className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", contact ? "bg-success" : "bg-foreground/15")}>
                  <motion.span layout transition={spring.snappy} className={cn("absolute top-1 size-5 rounded-full bg-foreground", contact ? "right-1" : "left-1")} />
                </button>
              </label>

              <article className="mt-4 rounded-[24px] border border-xp/40 bg-raised shadow-[0_20px_60px_-24px_var(--xp)] edge-highlight">
                <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                  <MonoLabel>— Updated today · {words.toLocaleString("en-US")} words</MonoLabel>
                </div>
                {quick ? (
                  <pre className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap break-words px-5 py-4 font-body text-[14px] leading-relaxed">{text}</pre>
                ) : (
                  <motion.ul variants={listContainer} initial="hidden" animate="show" className="max-h-[60vh] divide-y divide-border overflow-y-auto">
                    {mp.sections.map((s) => {
                      const isClosed = closed.includes(s.id);
                      return (
                        <motion.li key={s.id} variants={listItem}>
                          <button type="button" onClick={() => setClosed((c) => (isClosed ? c.filter((x) => x !== s.id) : [...c, s.id]))} aria-expanded={!isClosed} className="flex min-h-12 w-full items-center justify-between gap-3 px-5 py-3 text-left">
                            <span className="font-mono text-[12px] tracking-[0.1em] text-ember">{s.title}</span>
                            <motion.span animate={{ rotate: isClosed ? -90 : 0 }} transition={spring.snappy}><ChevronDown className="size-4 text-muted-foreground" /></motion.span>
                          </button>
                          <AnimatePresence initial={false}>
                            {!isClosed && (
                              <motion.pre initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: dur.medium, ease: ease.enter }}
                                className="overflow-hidden whitespace-pre-wrap break-words px-5 pb-4 font-body text-[14px] leading-relaxed text-foreground/90">{s.body}</motion.pre>
                            )}
                          </AnimatePresence>
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                )}
              </article>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <CopyButton text={text} className="w-full bg-cta text-cta-foreground" />
                <ActionBtn onClick={download} icon={<Download className="size-4" />}>.txt</ActionBtn>
                <ActionBtn onClick={() => void share()} icon={<Share2 className="size-4" />}>Share</ActionBtn>
              </div>
              <MonoLabel className="mb-2 mt-6 block">— Open in</MonoLabel>
              <div className="grid grid-cols-3 gap-2">
                {AIS.map((a) => <ActionBtn key={a.name} onClick={() => void open(a.url)} icon={<ExternalLink className="size-4" />}>{a.name}</ActionBtn>)}
              </div>
              <p className="mt-6 text-center text-[13px] text-muted-foreground">Copies the prompt first — just paste it in the chat.</p>
            </motion.div>
          )}
        </AnimatePresence>
        </PromptGate>
      </div>
    </main>
  );
}

function Chip({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <motion.button type="button" role="tab" aria-selected={active} onClick={onClick} whileTap={{ scale: 0.95 }} transition={spring.snappy}
      className={cn("min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-medium", active ? "border-xp/60 bg-xp/15 text-foreground" : "border-border bg-surface text-muted-foreground")}>{children}</motion.button>
  );
}
function ActionBtn({ children, onClick, icon }: { children: React.ReactNode; onClick: () => void; icon: React.ReactNode }) {
  return (
    <motion.button type="button" onClick={onClick} whileTap={{ scaleX: 1.03, scaleY: 0.94 }} transition={spring.snappy}
      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-raised px-3 text-[13px] font-semibold edge-highlight">{icon}{children}</motion.button>
  );
}
