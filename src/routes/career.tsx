import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Award, Briefcase, Code2, FileSearch, FileText, Kanban, ListChecks, Map as MapIcon, MessagesSquare, Sigma, Sparkles, UserRound, type LucideIcon, Globe, Trophy } from "lucide-react";
import { AnimatedNumber } from "@/components/pf/AnimatedNumber";
import { MonoLabel } from "@/components/pf/Bits";
import { LockChip, ScoreRing } from "@/components/pf/CareerBits";
import { RevealText } from "@/components/pf/RevealText";
import { TabScreen } from "@/components/pf/TabScreen";
import { useApp } from "@/context/app-store";
import { useCareer } from "@/hooks/use-career";
import { appsSent, uniqueSets } from "@/lib/career";
import { ease, listContainer, listItem } from "@/lib/motion";
import { setOrigin } from "@/lib/origin";
import { cn } from "@/lib/utils";
import { milestoneSetFor } from "@/data/milestones";
import { useTesting } from "@/hooks/use-testing";
import { careerUnlocked, tileLocked } from "@/lib/dayRules";
import { useAuth } from "@/context/auth";

export const Route = createFileRoute("/career")({
  head: () => ({
    meta: [
      { title: "Career — PathFinder" },
      { name: "description", content: "Your Job Ready hub: readiness score, checklist, resume, interview and aptitude prep, job tracker." },
      { property: "og:title", content: "Career — PathFinder" },
      { property: "og:description", content: "Your Job Ready hub: readiness score, checklist, resume, interview and aptitude prep, job tracker." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CareerPage,
});

type HubPath = "/career/analyze" | "/career/portfolio" | "/career/certificate" | "/career/milestones" | "/career/checklist" | "/career/resume" | "/career/interview" | "/career/aptitude" | "/career/coding" | "/career/builders" | "/career/tracker" | "/career/guide" | "/career/achievements" | "/master-prompt";
type Tile = { to: HubPath; title: string; meta: string; icon: LucideIcon; wide?: boolean; pro?: boolean; /** Open from day one (no lock). */ always?: boolean; /** Plan % when this tile unlocks (default 60). */ unlockAt?: number };

function CareerPage() {
  const { career, learn, plan, displayRoleIds } = useApp();
  const c = useCareer();
  const testing = useTesting();
  const { isAdmin } = useAuth();
  // Testing switch ON or admin: everything open. Otherwise each tile has its own unlock point.
  const isOpen = careerUnlocked(c.unlocked, testing) || !!isAdmin;
  const milestones = milestoneSetFor(displayRoleIds);
  const codes = [c.role1, c.role2].some((r) => r && r.codeLevel !== "none");
  const done = c.checklist.filter((x) => x.done).length;
  const tiles: Tile[] = [
    { to: "/career/analyze", title: "Analyze resume & projects", meta: career.uploads.resume || career.uploads.projects.length ? `${career.uploads.resume ? "Resume" : "No resume"} · ${career.uploads.projects.length} project${career.uploads.projects.length === 1 ? "" : "s"}` : "Upload · get a faster roadmap", icon: FileSearch, wide: true, always: true },
    { to: "/career/portfolio", title: "My portfolio", meta: career.portfolio.slug ? `Live · /u/${career.portfolio.slug}` : "Your public page", icon: Globe, always: true },
    { to: "/career/certificate", title: "Certificate", meta: career.certificateId ? "Earned 🎉" : `${learn.doneCount} / ${plan.length} days`, icon: Award, always: true },
    ...(milestones ? [{ to: "/career/milestones", title: milestones.title, meta: `${milestones.items.filter((m) => career.milestones[m.id]).length} / ${milestones.items.length} reached`, icon: Trophy, wide: true, always: true } as Tile] : []),
    { to: "/career/checklist", title: "Job checklist", unlockAt: 50, meta: `${done} / 9 done`, icon: ListChecks, wide: true },
    { to: "/career/resume", title: "Resume builder", unlockAt: 25, meta: c.ats ? `Score ${c.ats.score}` : "Start here", icon: FileText },
    { to: "/career/interview", title: "Interview prep", unlockAt: 50, meta: `${c.role1 ? c.practicedFor(c.role1.id) : 0} / 20 practiced`, icon: MessagesSquare },
    { to: "/career/aptitude", title: "Aptitude", always: true, meta: `${uniqueSets(career.aptitude)} / 15 sets`, icon: Sigma },
    ...(codes ? [{ to: "/career/coding", title: "Coding path", always: true, meta: "4 levels", icon: Code2 } as Tile] : []),
    { to: "/career/builders", title: "Profile builders", unlockAt: 25, meta: "LinkedIn · GitHub · Email", icon: UserRound },
    { to: "/career/tracker", title: "Job tracker", unlockAt: 50, meta: `${appsSent(career.apps)} applied`, icon: Kanban, wide: !codes },
    { to: "/career/guide", title: "Role guide", always: true, meta: c.role1?.name ?? "Before you apply", icon: MapIcon },
    { to: "/career/achievements", title: "Achievements", always: true, meta: `${c.earned.length} / 9 badges`, icon: Award },
    { to: "/master-prompt", title: "Master Prompt", meta: "Your AI mentor brief", icon: Sparkles, wide: true, pro: true },
  ];
  const pct = Math.round(c.planPct * 100);

  return (
    <TabScreen>
      <MonoLabel>— Career</MonoLabel>
      <RevealText lines={["Job ready,", isOpen ? "let's go." : "step by step."]} className="display-hero mt-3 text-[52px]" lineClassName={(i) => (i === 1 ? "text-ember-line" : "")} />
      {!isOpen && <p className="mt-3 text-[14px] text-muted-foreground">Everything is open to explore. Some tools are open now; others unlock at 25%, 50% or 60% of your plan. You're at {pct}%.</p>}

      {/* Readiness hero — the one standout */}
      <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.48, ease: ease.enter }}
        className="mt-7 rounded-[24px] border border-ember/50 bg-raised p-5 shadow-ember edge-highlight lg:p-8" aria-label="Job readiness">
        <MonoLabel>— Job readiness</MonoLabel>
        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5">
          <ScoreRing value={c.readiness.score} size={132} stroke={9}>
            <div className="text-center">
              <span className="font-display text-[38px] font-semibold leading-none tabular-nums"><AnimatedNumber value={c.readiness.score} from={0} />%</span>
              <MonoLabel className="mt-1 block text-[13px]">Ready</MonoLabel>
            </div>
          </ScoreRing>
          <ul className="min-w-0 space-y-2.5">
            {c.readiness.parts.map((p, i) => (
              <li key={p.id} className="min-w-0">
                <div className="flex items-baseline justify-between gap-2 text-[14px]"><span className="truncate text-muted-foreground">{p.label}</span><span className="shrink-0 text-[13px] text-muted-foreground">{p.weight}%</span></div>
                <div className="mt-1 h-[5px] overflow-hidden rounded-full bg-foreground/10">
                  <motion.div className="h-full origin-left rounded-full bg-ember-gradient" initial={{ scaleX: 0 }} animate={{ scaleX: p.value }} transition={{ duration: 0.9, delay: 0.3 + i * 0.06, ease: ease.enter }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Link to={c.readiness.next.to} onPointerDown={(e) => setOrigin(e.clientX, e.clientY)}
          className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[18px] border border-border bg-surface p-4 edge-highlight">
          <span className="min-w-0">
            <MonoLabel className="text-ember">Next best step · +{c.readiness.next.gain} pts</MonoLabel>
            <span className="mt-1 block font-display text-[23px] font-semibold leading-[1.1]">{c.readiness.next.title}</span>
            <span className="block text-[14px] text-muted-foreground">{c.readiness.next.body}</span>
          </span>
          <ArrowRight className="size-5 shrink-0" />
        </Link>
      </motion.section>

      <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <motion.li key={t.to} variants={listItem} className={cn(t.wide && "col-span-2")}>
            <Link to={t.to} onPointerDown={(e) => setOrigin(e.clientX, e.clientY)} className="group block h-full">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scaleX: 1.02, scaleY: 0.96 }}
                className={cn("flex h-full min-h-[128px] flex-col justify-between rounded-[20px] border bg-surface p-4 edge-highlight transition-colors group-hover:border-foreground/20", t.pro ? "border-xp/40" : "border-border")}>
                <div className="flex items-start justify-between gap-2">
                  <span className={cn("grid size-11 place-items-center rounded-[14px] transition-transform group-hover:rotate-6", t.pro ? "bg-xp/15 text-xp" : "bg-ember/15 text-ember")}><t.icon className="size-5" /></span>
                  {t.pro ? <span className="rounded-full bg-xp/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-xp">Pro</span> : tileLocked({ open: isOpen, always: t.always, pct, unlockAt: t.unlockAt }) && <LockChip compact={!t.wide} at={t.unlockAt ?? 60} />}
                </div>
                <span className="mt-3 block min-w-0">
                  <span className="block font-display text-[21px] font-semibold leading-[1.06]">{t.title}</span>
                  <span className="mt-1 block truncate text-[14px] text-muted-foreground">{t.meta}</span>
                </span>
              </motion.div>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
      <p className="mt-6 flex items-center gap-2 text-[13px] text-muted-foreground"><Briefcase className="size-4" /> Your progress here is saved on this device.</p>
    </TabScreen>
  );
}
