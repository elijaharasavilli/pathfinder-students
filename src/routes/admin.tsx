import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, Lock, LogOut, Menu, PlayCircle, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Overview } from "@/components/admin/Overview";
import { Students } from "@/components/admin/Students";
import { VideoManager } from "@/components/admin/VideoManager";
import { MonoLabel } from "@/components/pf/Bits";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { Button } from "@/components/pf/Button";
import { RevealText } from "@/components/pf/RevealText";
import { adminUnlocked, lockAdmin, mockStudents, unlockAdmin, type MockStudent } from "@/lib/admin";
import { dur, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Tab = "overview" | "students" | "videos";
const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: Users },
  { id: "videos", label: "Videos", icon: PlayCircle },
];

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => {
    const t = s["tab"];
    return t === "students" || t === "videos" || t === "overview" ? { tab: t } : {};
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
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => setOk(adminUnlocked()), []);
  if (ok === null) return <main className="min-h-dvh bg-background" />;
  return ok ? <AdminApp onLock={() => { lockAdmin(); setOk(false); }} /> : <Gate onUnlock={() => setOk(true)} />;
}

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState(0);
  return (
    <main className="relative grid min-h-dvh place-items-center bg-background px-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,color-mix(in_oklab,var(--ember-a)_18%,transparent),transparent_60%)]" />
      <form className="relative w-full max-w-[400px]" onSubmit={(e) => { e.preventDefault(); if (unlockAdmin(code)) onUnlock(); else setErr((n) => n + 1); }}>
        <span className="grid size-12 place-items-center rounded-[16px] bg-ember/15 text-ember"><Lock className="size-5" /></span>
        <MonoLabel className="mt-6 block">— PathFinder admin</MonoLabel>
        <RevealText lines={["Admin", "access."]} className="mt-3 font-display text-[56px] font-semibold leading-[0.95] tracking-[-0.03em]" />
        <p className="mt-4 rounded-[14px] border border-xp/40 bg-xp/10 px-4 py-3 text-[13px] text-xp">Temporary. Firebase admin login comes later.</p>
        <motion.label key={err} animate={err ? { x: [0, -8, 8, -5, 0] } : {}} transition={{ duration: 0.36, ease: ease.move }} className="mt-5 block text-[13px]">Passcode
          <input type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} className={cn("mt-1 min-h-12 w-full rounded-[14px] border bg-surface px-4 text-[15px] outline-hidden focus:border-ember/60", err ? "border-destructive/60" : "border-border")} />
        </motion.label>
        {err > 0 && <p className="mt-2 text-[13px] text-destructive">That passcode isn't right.</p>}
        <Button type="submit" className="mt-5 w-full" disabled={!code.trim()}>Enter</Button>
      </form>
    </main>
  );
}

function AdminApp({ onLock }: { onLock: () => void }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab: Tab = search.tab ?? "overview";
  const setTab = (t: Tab) => void navigate({ to: ".", search: t === "overview" ? {} : { tab: t }, replace: true });
  const [now] = useState(() => new Date());
  const students = useMemo(() => mockStudents(now), [now]);
  const [open, setOpen] = useState<MockStudent | null>(null);
  const [menu, setMenu] = useState(false);
  const current = TABS.find((t) => t.id === tab)!;
  const openStudent = (s: MockStudent) => { setTab("students"); setOpen(s); };

  const Nav = ({ onPick }: { onPick?: () => void }) => (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {TABS.map((t) => (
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
        <MonoLabel className="mt-1 block px-2">— Admin · mock data</MonoLabel>
        <div className="mt-8"><Nav /></div>
        <button type="button" onClick={onLock} className="mt-auto flex min-h-12 items-center gap-3 px-4 text-[14px] text-muted-foreground"><LogOut className="size-4" />Lock admin</button>
      </aside>

      <main className="min-w-0 px-4 pb-[max(env(safe-area-inset-bottom),32px)] pt-[max(env(safe-area-inset-top),20px)] sm:px-8 lg:pt-10">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <div className="min-w-0">
            <MonoLabel>— Admin / {current.label}</MonoLabel>
            <h1 className="mt-2 font-display text-[40px] font-semibold leading-[0.95] tracking-[-0.03em] lg:text-[64px]">{current.label}</h1>
          </div>
          <button type="button" onClick={() => setMenu(true)} className="grid size-12 place-items-center rounded-full border border-border bg-surface lg:hidden" aria-label="Open admin menu"><Menu className="size-5" /></button>
        </header>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-6">
            {tab === "overview" && <Overview students={students} onOpen={openStudent} />}
            {tab === "students" && <Students students={students} open={open} onOpen={setOpen} onClose={() => setOpen(null)} />}
            {tab === "videos" && <VideoManager />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomSheet open={menu} onClose={() => setMenu(false)} title="Admin">
        <Nav onPick={() => setMenu(false)} />
        <button type="button" onClick={onLock} className="mt-3 flex min-h-12 items-center gap-3 px-4 text-[14px]"><LogOut className="size-4" />Lock admin</button>
      </BottomSheet>
    </div>
  );
}
