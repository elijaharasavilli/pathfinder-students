import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Eye, FlaskConical, GraduationCap, LayoutDashboard, Loader2, Lock, LogOut, Megaphone, Menu, MessageSquareHeart, PlayCircle, RefreshCw, UserCog, Users, Bug } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";
import { Overview } from "@/components/admin/Overview";
import { Students } from "@/components/admin/Students";
import { Announcements } from "@/components/admin/Announcements";
import { BunnyAdmin } from "@/components/admin/BunnyAdmin";
import { ResearchImport } from "@/components/admin/ResearchImport";
import { TestingSwitches } from "@/components/admin/TestingSwitches";
import { VideoManager } from "@/components/admin/VideoManager";
import { MonoLabel } from "@/components/pf/Bits";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { Button } from "@/components/pf/Button";
import { RevealText } from "@/components/pf/RevealText";
import { useAuth } from "@/context/auth";
import { mockStudents, type MockStudent } from "@/lib/admin";
import { listStudents } from "@/lib/adminCloud";
import { friendlyAuthError, signInWithGoogle, signOut } from "@/lib/auth";
import { dur, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ErrorsAdmin } from "@/components/admin/ErrorsAdmin";
import { AdminExport } from "@/components/admin/AdminExport";
import { FeedbackAdmin } from "@/components/admin/FeedbackAdmin";
import { AdminRoleProvider } from "@/components/admin/AdminRole";
import { TeachersAdmin } from "@/components/admin/TeachersAdmin";
import { tabsFor, type AdminRole, type AdminTab } from "@/lib/teachers";

type Tab = AdminTab;
const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: Users },
  { id: "feedback", label: "Feedback", icon: MessageSquareHeart },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "videos", label: "Videos", icon: PlayCircle },
  { id: "errors", label: "Errors", icon: Bug },
  { id: "teachers", label: "Teachers", icon: UserCog },
];

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => {
    const t = s["tab"];
    return TABS.some((x) => x.id === t) ? { tab: t as Tab } : {};
  },
  head: () => ({
    meta: [
      { title: "PathFinder Admin" },
      { name: "description", content: "PathFinder admin: students, progress and curated videos." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "PathFinder Admin" },
      { property: "og:description", content: "PathFinder admin dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { ready, user, isAdmin, isTeacher } = useAuth();
  if (!ready || (user && (isAdmin === null || isTeacher === null))) return <main className="grid min-h-dvh place-items-center bg-background"><Loader2 className="size-6 animate-spin text-muted-foreground" /></main>;
  if (user && isAdmin) return <AdminApp role="admin" onLock={() => void signOut()} />;
  if (user && isTeacher) return <AdminApp role="teacher" onLock={() => void signOut()} />;
  return <Gate uid={user?.uid ?? null} email={user?.email ?? null} />;
}

/** Sign in with Google. Only accounts listed in Firestore's "admins" collection get in. */
function Gate({ uid, email }: { uid: string | null; email: string | null }) {
  const [busy, setBusy] = useState(false);
  const signIn = async () => {
    setBusy(true);
    try { await signInWithGoogle(); } catch (err) { toast.error(friendlyAuthError(err)); } finally { setBusy(false); }
  };
  const copy = async () => {
    if (!uid) return;
    try { await navigator.clipboard.writeText(uid); toast.success("User ID copied"); } catch { toast("Select the ID and copy it manually."); }
  };
  return (
    <main className="relative grid min-h-dvh place-items-center bg-background px-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,color-mix(in_oklab,var(--ember-a)_18%,transparent),transparent_60%)]" />
      <div className="relative w-full max-w-[420px]">
        <span className="grid size-12 place-items-center rounded-[16px] bg-ember/15 text-ember"><Lock className="size-5" /></span>
        <MonoLabel className="mt-6 block">— PathFinder admin</MonoLabel>
        <RevealText lines={["Admin", "access."]} className="mt-3 font-display text-[56px] font-semibold leading-[1.06] tracking-[-0.03em]" />
        {!uid ? (
          <>
            <p className="mt-4 text-[15px] text-muted-foreground">Sign in with your admin Google account.</p>
            <Button className="mt-6 w-full" onClick={() => void signIn()} disabled={busy} icon={busy ? <Loader2 className="size-4 animate-spin" /> : undefined}>Sign in with Google</Button>
          </>
        ) : (
          <>
            <p className="mt-4 rounded-[14px] border border-xp/40 bg-xp/10 px-4 py-3 text-[13px] text-xp">
              {email ?? "This account"} isn't an admin or teacher yet.
            </p>
            <p className="mt-4 text-[14px] text-muted-foreground"><b className="text-foreground">Teacher?</b> Copy your user ID below and send it to the PathFinder admin. Once they add you, reload this page.</p>
            <p className="mt-4 text-[14px] text-muted-foreground"><b className="text-foreground">Owner?</b> To make it an admin, open Firebase → Firestore → Data → collection <b className="text-foreground">admins</b> → add a document whose ID is this user ID (field <b className="text-foreground">role</b> = <b className="text-foreground">owner</b>). Then reload this page.</p>
            <button type="button" onClick={() => void copy()} className="mt-4 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-border bg-surface px-4 py-3 text-left">
              <span className="truncate font-mono text-[13px]">{uid}</span><Copy className="size-4 text-muted-foreground" />
            </button>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => window.location.reload()} icon={<RefreshCw className="size-4" />}>Reload</Button>
              <Button variant="ghost" onClick={() => void signOut()}>Use another account</Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function AdminApp({ role, onLock }: { role: AdminRole; onLock: () => void }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const allowed = tabsFor(role);
  // A teacher who opens an admin-only link (for example ?tab=videos) lands on Overview instead.
  const tab: Tab = search.tab && allowed.includes(search.tab) ? search.tab : "overview";
  const tabs = TABS.filter((t) => allowed.includes(t.id));
  const admin = role === "admin";
  const setTab = (t: Tab) => void navigate({ to: ".", search: t === "overview" ? {} : { tab: t }, replace: true });
  const [now] = useState(() => new Date());
  const [demo, setDemo] = useState(false);
  const [real, setReal] = useState<MockStudent[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const refresh = () => {
    setLoadError(false);
    listStudents().then(setReal).catch((err) => { console.warn("[admin] list failed", err); setLoadError(true); setReal([]); });
  };
  useEffect(() => { refresh(); }, []);
  const demoStudents = useMemo(() => mockStudents(now), [now]);
  const students = demo ? demoStudents : (real ?? []);
  const [open, setOpen] = useState<MockStudent | null>(null);
  const [menu, setMenu] = useState(false);
  const current = TABS.find((t) => t.id === tab)!;
  const openStudent = (s: MockStudent) => { setTab("students"); setOpen(s); };

  const Nav = ({ onPick }: { onPick?: () => void }) => (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {tabs.map((t) => (
        <button key={t.id} type="button" onClick={() => { setTab(t.id); onPick?.(); }} aria-current={tab === t.id ? "page" : undefined}
          className={cn("relative flex min-h-12 items-center gap-3 rounded-[14px] px-4 text-left text-[15px] font-semibold", tab === t.id ? "text-foreground" : "text-muted-foreground")}>
          {tab === t.id && <motion.span layoutId={onPick ? "adm-m" : "adm-d"} className="absolute inset-0 rounded-[14px] bg-raised edge-highlight" transition={spring.snappy} />}
          <t.icon className={cn("relative size-5", tab === t.id && "text-ember")} /><span className="relative">{t.label}</span>
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border p-5 lg:flex">
        <div className="flex items-center gap-2.5 px-2">
          <img src="/icon.svg" alt="" className="size-8 rounded-[10px]" />
          <span className="font-display text-[18px] font-semibold tracking-[-0.02em]">PathFinder</span>
        </div>
        <MonoLabel className="mt-1 block px-2">— {admin ? "Admin" : "Teacher"} · {demo ? "demo data" : "live data"}</MonoLabel>
        <div className="mt-8"><Nav /></div>
        <Link to="/" className="mt-auto flex min-h-12 items-center gap-3 rounded-[14px] px-4 text-[14px] font-semibold text-ember"><GraduationCap className="size-4" />My student view</Link>
        <button type="button" onClick={() => setDemo((d) => !d)} aria-pressed={demo} className="flex min-h-12 items-center gap-3 px-4 text-[14px] text-muted-foreground"><FlaskConical className="size-4" />{demo ? "Show live data" : "Show demo data"}</button>
        <button type="button" onClick={onLock} className="flex min-h-12 items-center gap-3 px-4 text-[14px] text-muted-foreground"><LogOut className="size-4" />Sign out</button>
      </aside>

      <main className="min-w-0 px-4 pb-[max(env(safe-area-inset-bottom),32px)] pt-[max(env(safe-area-inset-top),20px)] sm:px-8 lg:pt-10">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <div className="min-w-0">
            <MonoLabel>— {admin ? "Admin" : "Teacher"} / {current.label}</MonoLabel>
            <h1 className="mt-2 font-display text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] lg:text-[64px]">{current.label}</h1>
          </div>
          <button type="button" onClick={() => setMenu(true)} className="grid size-12 place-items-center rounded-full border border-border bg-surface lg:hidden" aria-label="Open admin menu"><Menu className="size-5" /></button>
        </header>
        {!admin && <p className="mt-4 flex items-start gap-2 rounded-[14px] border border-border bg-surface px-4 py-3 text-[13px] text-muted-foreground"><Eye className="mt-0.5 size-4 shrink-0 text-ember" /><span><b className="text-foreground">Teacher view.</b> You can see everything here, but only the admin can change it.</span></p>}
        {!demo && real === null && <p className="mt-6 flex items-center gap-2 text-[14px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading students…</p>}
        {!demo && loadError && <p className="mt-6 text-[14px] text-destructive">Couldn't load students. Check your internet and that this account has admin or teacher access. <button type="button" className="underline" onClick={refresh}>Try again</button></p>}
        {!demo && real !== null && !loadError && real.length === 0 && (tab === "overview" || tab === "students") && <p className="mt-6 rounded-[14px] border border-border bg-surface px-4 py-3 text-[14px] text-muted-foreground">No students yet. Share your app link — students appear here after they sign up.</p>}
        <AdminRoleProvider value={role}>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-6">
            {tab === "overview" && !demo && admin && <><BunnyAdmin /><TestingSwitches /><AdminExport /></>}
            {tab === "overview" && <Overview students={students} onOpen={openStudent} />}
            {tab === "students" && <Students students={students} open={open} onOpen={setOpen} onClose={() => setOpen(null)} live={!demo} />}
            {tab === "videos" && <><ResearchImport /><VideoManager /></>}
            {tab === "announcements" && <Announcements />}
            {tab === "errors" && <ErrorsAdmin />}
            {tab === "feedback" && <FeedbackAdmin />}
            {tab === "teachers" && admin && <TeachersAdmin students={real ?? []} />}
          </motion.div>
        </AnimatePresence>
        </AdminRoleProvider>
      </main>

      <BottomSheet open={menu} onClose={() => setMenu(false)} title="Admin">
        <Nav onPick={() => setMenu(false)} />
        <Link to="/" className="mt-3 flex min-h-12 items-center gap-3 px-4 text-[14px] font-semibold text-ember"><GraduationCap className="size-4" />My student view</Link>
        <button type="button" onClick={() => { setDemo((d) => !d); setMenu(false); }} className="flex min-h-12 items-center gap-3 px-4 text-[14px]"><FlaskConical className="size-4" />{demo ? "Show live data" : "Show demo data"}</button>
        <button type="button" onClick={onLock} className="flex min-h-12 items-center gap-3 px-4 text-[14px]"><LogOut className="size-4" />Sign out</button>
      </BottomSheet>
    </div>
  );
}
