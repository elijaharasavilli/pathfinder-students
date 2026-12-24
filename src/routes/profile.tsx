import { DEMO_USER } from "@/lib/demo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeftRight, Briefcase, Check, ChevronRight, Download, Compass, Feather, FileText, LogOut, ShieldCheck, Sparkles, Trash2, UserX, Volume2 } from "lucide-react";
import { DeleteAccountSheet } from "@/components/pf/DeleteAccount";
import { useLite } from "@/components/pf/LiteMotion";
import { setLite } from "@/lib/device";
import { useState } from "react";
import { toast } from "sonner";
import { MonoLabel, ThemeToggle } from "@/components/pf/Bits";
import { BadgeShelf } from "@/components/pf/BadgeShelf";
import { Button } from "@/components/pf/Button";
import { RankBadge, RankedSelect } from "@/components/pf/RankedSelect";
import { RoleIcon } from "@/components/pf/RoleBits";
import { TabScreen } from "@/components/pf/TabScreen";
import { InstallGuide, useInstallAction } from "@/components/pf/PwaBits";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useSignOut } from "@/components/pf/CloudSync";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { VIDEO_LANGUAGES } from "@/data/languages";
import { PROGRAMMING_LANGUAGES } from "@/data/programmingLanguages";
import { roleById } from "@/data/roles";
import { useCareer } from "@/hooks/use-career";
import { setOrigin } from "@/lib/origin";
import { spring, vibrate } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MyUploads } from "@/components/pf/MyUploads";
import { FeedbackButton } from "@/components/pf/FeedbackSheet";
import { ReplayGuideButton } from "@/components/pf/AppGuide";
import { dateStamp, downloadJson, myExport } from "@/lib/exportData";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — PathFinder" },
      { name: "description", content: "Your roles, languages, plan length and settings." },
      { property: "og:title", content: "Profile — PathFinder" },
      { property: "og:description", content: "Your roles, languages, plan length and settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

const DAY_CHIPS = [30, 60, 90, 120];
const HOUR_CHIPS = ["1", "2", "3", "4+"];

function Section({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("mt-6 rounded-[20px] border border-border bg-surface p-5 edge-highlight", className)}>
      <MonoLabel>{label}</MonoLabel>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ProfilePage() {
  const { profile, displayRoleIds, swapRoles, preferences, setPref, answers, setAnswer, plan, sounds, setSounds, resetProgress, learn, finder, retakeFinder, snapshot } = useApp();
  const initials = (profile.name.trim() || "Path Finder").split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  const roles = displayRoleIds.slice(0, 2).map((id) => roleById(id)).filter((r) => !!r);
  const [pending, setPending] = useState<null | { days?: number; hours?: string }>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const { user, isAdmin, isTeacher } = useAuth();
  const signOutNow = useSignOut();
  const lite = useLite();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const career = useCareer();

  const applyPending = () => {
    if (!pending) return;
    if (pending.days !== undefined) setPref("days", pending.days);
    if (pending.hours !== undefined) setAnswer("hours", pending.hours);
    setPending(null);
    toast("Plan re-generated", { description: "Your progress is kept per skill." });
  };

  return (
    <TabScreen>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
        <motion.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.bouncy}
          className="grid size-16 place-items-center rounded-full bg-ember-gradient font-display text-[22px] font-semibold text-cta-foreground shadow-ember">{initials}</motion.span>
        <div className="min-w-0">
          <p className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]">{profile.name || "Your profile"}</p>
          <MonoLabel>{profile.email || "Not signed in yet"}</MonoLabel>
        </div>
        <ThemeToggle />
      </div>

      <Section label="— Your roles">
        <ul className="flex flex-col gap-3">
          {roles.map((r, i) => (
            <motion.li layout transition={spring.bouncy} key={r.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3">
              <RankBadge rank={i + 1} />
              <RoleIcon role={r} size={36} />
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-tight">{r.name}</span>
                <MonoLabel className="mt-1 block">{i === 0 ? "Main branch" : preferences.roleMode === "focus" ? "Saved for later" : "Side branch"}</MonoLabel>
              </span>
            </motion.li>
          ))}
        </ul>
        {roles.length > 1 && (
          <Button variant="secondary" className="mt-4 w-full" icon={<ArrowLeftRight className="size-4" />}
            onClick={() => { swapRoles(); vibrate([8, 30, 8]); toast("Switched. Your progress is safe."); }}>Switch focus</Button>
        )}
        <Link to="/roles" className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center text-[14px] font-semibold text-muted-foreground">Change roles</Link>
      </Section>

      <Section label={`— Badges · ${career.earned.length} / ${career.badges.length}`}>
        <BadgeShelf badges={career.badges} compact />
        <Link to="/career/achievements" onPointerDown={(e) => setOrigin(e.clientX, e.clientY)} className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center text-[14px] font-semibold text-muted-foreground">See unlock conditions</Link>
      </Section>

      <Link to="/master-prompt" className="mt-6 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[20px] border border-xp/40 bg-raised p-5 edge-highlight">
        <span className="grid size-11 place-items-center rounded-[14px] bg-xp/15 text-xp"><FileText className="size-5" /></span>
        <span className="min-w-0"><span className="block text-[15px] font-semibold">Master Prompt <span className="ml-1 rounded-full bg-xp/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-xp">Pro</span></span><span className="block text-[13px] text-muted-foreground">Your whole journey, ready for any AI chat.</span></span>
        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>
      <InstallRow />
      <Link to="/career" className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
        <span className="grid size-11 place-items-center rounded-[14px] bg-foreground/5"><Briefcase className="size-5" /></span>
        <span className="min-w-0"><span className="block text-[15px] font-semibold">Job readiness · {career.readiness.score}%</span><span className="block text-[13px] text-muted-foreground">{career.readiness.next.title}</span></span>
        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>

      <Section label="— Video languages">
        <RankedSelect
          items={VIDEO_LANGUAGES.map((l) => ({ id: l.id, label: l.label, leading: <span className={`grid size-10 place-items-center rounded-[12px] font-display text-lg font-semibold ${l.tone}`}>{l.glyph}</span> }))}
          value={preferences.videoLanguages} onChange={(v) => setPref("videoLanguages", v)} maxSelections={4} minSelections={1}
          helper="1st for main videos, 2nd for backup." ariaLabel="Video languages" noun="languages"
          rankNote={(r) => (r === 1 ? <MonoLabel className="text-ember">Main videos</MonoLabel> : r === 2 ? <MonoLabel className="text-xp">Backup videos</MonoLabel> : null)}
        />
      </Section>

      <Section label="— Learning languages">
        <RankedSelect
          items={PROGRAMMING_LANGUAGES.map((l) => ({ id: l.id, label: l.label, leading: <span className="grid size-10 place-items-center rounded-[12px] bg-foreground/5 font-mono text-[12px] font-bold">{l.short}</span> }))}
          value={preferences.learnLanguages} onChange={(v) => setPref("learnLanguages", v)} maxSelections={2} ariaLabel="Learning languages" noun="languages" columns={2}
        />
      </Section>

      <Section label={`— Plan · ${plan.length} days`}>
        <p className="text-[13px] text-muted-foreground">Plan length</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {DAY_CHIPS.map((d) => (
            <button key={d} type="button" aria-pressed={preferences.days === d} onClick={() => preferences.days !== d && setPending({ days: d })}
              className={cn("min-h-[48px] rounded-full border font-mono text-[14px] font-semibold", preferences.days === d ? "border-ember bg-ember/10 text-foreground" : "border-border text-muted-foreground")}>{d}</button>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-muted-foreground">Hours per day</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {HOUR_CHIPS.map((h) => (
            <button key={h} type="button" aria-pressed={(answers.hours ?? "2") === h} onClick={() => (answers.hours ?? "2") !== h && setPending({ hours: h })}
              className={cn("min-h-[48px] rounded-full border font-mono text-[14px] font-semibold", (answers.hours ?? "2") === h ? "border-ember bg-ember/10 text-foreground" : "border-border text-muted-foreground")}>{h}h</button>
          ))}
        </div>
      </Section>

      <MyUploads />
      <section className="mt-6 rounded-[20px] border border-border bg-surface p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">— Your data</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => { downloadJson(`pathfinder-my-data-${dateStamp()}.json`, myExport(snapshot)); toast.success("Your data was downloaded"); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[14px] font-semibold"><Download className="size-4" />Export my data</button>
          <Link to="/privacy" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-[14px] font-semibold">Privacy</Link>
        </div>
      </section>
      <section className="mt-6 rounded-[20px] border border-border bg-surface p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">— Help</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <FeedbackButton />
          <ReplayGuideButton />
        </div>
      </section>
      <Section label="— Settings">
        <button type="button" role="switch" aria-checked={lite} onClick={() => setLite(!lite)} className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left">
          <Feather className="size-[18px] text-muted-foreground" />
          <span className="min-w-0"><span className="block text-[15px] font-semibold">Lite mode</span><span className="block text-[12px] text-muted-foreground">Calmer animations, no 3D background · saves battery</span></span>
          <span className={cn("relative h-6 w-11 rounded-full transition-colors", lite ? "bg-success" : "bg-foreground/15")}>
            <motion.span layout transition={spring.snappy} className={cn("absolute top-0.5 size-5 rounded-full bg-foreground", lite ? "right-0.5" : "left-0.5")} />
          </span>
        </button>
        <button type="button" role="switch" aria-checked={sounds} onClick={() => setSounds(!sounds)} className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left">
          <Volume2 className="size-[18px] text-muted-foreground" />
          <span className="text-[15px] font-semibold">Soft UI sounds</span>
          <span className={cn("relative h-6 w-11 rounded-full transition-colors", sounds ? "bg-success" : "bg-foreground/15")}>
            <motion.span layout transition={spring.snappy} className={cn("absolute top-0.5 size-5 rounded-full bg-foreground", sounds ? "right-0.5" : "left-0.5")} />
          </span>
        </button>
        <Link to="/recap" search={{}} className="grid min-h-[52px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border">
          <Sparkles className="size-[18px] text-xp" /><span className="text-[15px] font-semibold">Weekly recap</span><ChevronRight className="size-4 text-muted-foreground" />
        </Link>
        <Link to="/quiz/$q" params={{ q: "intro" }} onClick={retakeFinder} className="grid min-h-[52px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border">
          <Compass className="size-[18px] text-info" /><span className="text-[15px] font-semibold">Retake role quiz{finder.history.length ? ` · ${finder.history.length} past result${finder.history.length > 1 ? "s" : ""}` : ""}</span><ChevronRight className="size-4 text-muted-foreground" />
        </Link>
        {(isAdmin || isTeacher) && (
          <Link to="/admin" className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border text-left">
            <ShieldCheck className="size-[18px] text-ember" />
            <span className="text-[15px] font-semibold">{isAdmin ? "Admin dashboard" : "Teacher dashboard (view only)"}</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        )}
        <button type="button" onClick={() => void signOutNow()} className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t border-border text-left">
          <LogOut className="size-[18px] text-muted-foreground" />
          <span className="min-w-0"><span className="block text-[15px] font-semibold">{user === DEMO_USER ? "Leave the example" : "Sign out"}</span>{user?.email && <span className="block truncate text-[12px] text-muted-foreground">{user.email}</span>}</span>
        </button>
        <button type="button" onClick={() => setResetOpen(true)} className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t border-border text-left text-ember">
          <Trash2 className="size-[18px]" /><span className="text-[15px] font-semibold">Reset progress</span>
        </button>
        {user && user !== DEMO_USER && (
          <button type="button" onClick={() => setDeleteOpen(true)} className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t border-border text-left text-ember">
            <UserX className="size-[18px]" /><span className="text-[15px] font-semibold">Delete my account</span>
          </button>
        )}
      </Section>
      <DeleteAccountSheet open={deleteOpen} onClose={() => setDeleteOpen(false)} />
      <p className="mt-4 text-center"><MonoLabel>{learn.xp} XP · {learn.doneCount} days done</MonoLabel></p>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent className="rounded-[24px] border-border bg-raised">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Re-generate your plan?</AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.days !== undefined ? `Your plan will be spread over ${pending.days} days.` : `Your plan will be packed for ${pending?.hours} hours a day.`} Finished days and XP stay.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-cta text-cta-foreground hover:bg-cta/90" onClick={applyPending}>Re-generate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent className="rounded-[24px] border-border bg-raised">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Reset all progress?</AlertDialogTitle>
            <AlertDialogDescription>Days, XP, streak, notes and quiz scores go back to zero. Your roles and languages stay. This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep my progress</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { resetProgress(); toast("Progress reset. Day 1 starts now."); }}>Reset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TabScreen>
  );
}

function InstallRow() {
  const { s, run, guide, closeGuide } = useInstallAction();
  const sub = s.installed ? "Installed on this device." : s.canPrompt ? "Add PathFinder to your home screen." : s.ios ? "Add to your iPhone home screen." : "See the install steps for this device.";
  return (
    <>
      <button type="button" onClick={() => void run()} disabled={s.installed} className="mt-3 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[20px] border border-border bg-surface p-5 text-left edge-highlight">
        <span className="grid size-11 place-items-center rounded-[14px] bg-foreground/5">{s.installed ? <Check className="size-5 text-success" /> : <Download className="size-5" />}</span>
        <span className="min-w-0"><span className="block text-[15px] font-semibold">Install app</span><span className="block text-[13px] text-muted-foreground">{sub}</span></span>
        <ChevronRight className="size-4 text-muted-foreground" />
      </button>
      <InstallGuide open={guide} onClose={closeGuide} />
    </>
  );
}
