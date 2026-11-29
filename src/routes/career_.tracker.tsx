import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRightLeft, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { BottomSheet } from "@/components/pf/BottomSheet";
import { Button } from "@/components/pf/Button";
import { CareerScreen, fireConfetti, Pill } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { useCareer } from "@/hooks/use-career";
import { interviewRate, STAGES, weekStart, type Application, type Stage } from "@/lib/career";
import { DRAG_ELASTIC, listItem, spring, vibrate } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { isoDate } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/tracker")({
  head: () => pageHead("Job application tracker", "Track every application from wishlist to offer."),
  component: TrackerPage,
});

const ORDER: Stage[] = ["wishlist", "applied", "interview", "offer"];
const TONE: Record<Stage, string> = { wishlist: "bg-foreground/30", applied: "bg-info", interview: "bg-xp", offer: "bg-success", rejected: "bg-ember" };

function TrackerPage() {
  const { career, updateCareer } = useApp();
  const { role1 } = useCareer();
  const [stage, setStage] = useState<Stage>("wishlist");
  const [adding, setAdding] = useState(false);
  const [moving, setMoving] = useState<Application | null>(null);
  const apps = career.apps;
  const wk = weekStart(new Date());
  const thisWeek = apps.filter((a) => a.appliedOn && a.appliedOn >= wk).length;

  const move = (id: string, to: Stage) => {
    const a = apps.find((x) => x.id === id);
    if (!a || a.stage === to) return;
    updateCareer((s) => ({ ...s, apps: s.apps.map((x) => (x.id === id ? { ...x, stage: to, appliedOn: x.appliedOn ?? (to !== "wishlist" ? isoDate(new Date()) : null) } : x)) }));
    vibrate(12);
    if (to === "offer") fireConfetti();
  };
  const remove = (id: string) => updateCareer((s) => ({ ...s, apps: s.apps.filter((x) => x.id !== id) }));

  return (
    <CareerScreen wide label="— Job tracker" title={["Every application,", "in one place."]}>
      <div className="grid grid-cols-3 gap-3">
        <Stat value={apps.length} caption="Tracked" />
        <Stat value={thisWeek} caption="Applied this week" />
        <Stat value={interviewRate(apps)} suffix="%" caption="Interview rate" />
      </div>
      <Button className="mt-5 w-full md:w-auto" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>Add a job</Button>

      {/* Phone: one stage at a time; swipe a card to move it. */}
      <div className="mt-6 md:hidden">
        <div className="flex gap-2 overflow-x-auto pb-2">{STAGES.map((s) => <Pill key={s.id} active={stage === s.id} onClick={() => setStage(s.id)}>{s.label} · {apps.filter((a) => a.stage === s.id).length}</Pill>)}</div>
        <MonoLabel className="mt-3 block">— Swipe right to move forward, left to move back</MonoLabel>
        <ul className="mt-3 space-y-3">
          <AnimatePresence initial={false}>
            {apps.filter((a) => a.stage === stage).map((a) => (
              <motion.li key={a.id} layout variants={listItem} initial="hidden" animate="show" exit={{ opacity: 0, x: 60 }}
                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={DRAG_ELASTIC * 3} dragSnapToOrigin className="touch-pan-y"
                onDragEnd={(_e, info) => {
                  const i = ORDER.indexOf(a.stage);
                  if (info.offset.x > 90) move(a.id, a.stage === "rejected" ? "applied" : ORDER[Math.min(ORDER.length - 1, i + 1)]!);
                  else if (info.offset.x < -90) move(a.id, i > 0 ? ORDER[i - 1]! : "wishlist");
                }}>
                <JobCard a={a} onMove={() => setMoving(a)} onRemove={() => remove(a.id)} />
              </motion.li>
            ))}
          </AnimatePresence>
          {!apps.some((a) => a.stage === stage) && <li className="rounded-[20px] border border-dashed border-border p-6 text-center text-[14px] text-muted-foreground">Nothing in {STAGES.find((s) => s.id === stage)?.label} yet.</li>}
        </ul>
      </div>

      {/* Laptop: kanban with drag between columns. */}
      <div className="mt-6 hidden grid-cols-5 gap-3 md:grid">
        {STAGES.map((s) => (
          <section key={s.id} data-stage={s.id} className="min-h-[320px] rounded-[20px] border border-border bg-surface/60 p-3">
            <div className="mb-3 flex items-center gap-2"><span className={cn("size-2 rounded-full", TONE[s.id])} /><MonoLabel>{s.label} · {apps.filter((a) => a.stage === s.id).length}</MonoLabel></div>
            <ul className="space-y-2">
              {apps.filter((a) => a.stage === s.id).map((a) => (
                <motion.li key={a.id} layout layoutId={`job-${a.id}`} drag dragSnapToOrigin dragElastic={DRAG_ELASTIC} whileDrag={{ scale: 1.04, rotate: -2, zIndex: 20 }} transition={spring.smooth}
                  onDragEnd={(e) => {
                    const p = "clientX" in e ? e : (e as TouchEvent).changedTouches[0];
                    if (!p) return;
                    const col = document.elementsFromPoint(p.clientX, p.clientY).find((el) => el instanceof HTMLElement && el.dataset["stage"]) as HTMLElement | undefined;
                    const to = col?.dataset["stage"] as Stage | undefined;
                    if (to) move(a.id, to);
                  }} className="cursor-grab active:cursor-grabbing">
                  <JobCard a={a} compact onMove={() => setMoving(a)} onRemove={() => remove(a.id)} />
                </motion.li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <AddSheet open={adding} onClose={() => setAdding(false)} defaultRole={role1?.name ?? ""} onAdd={(a) => { updateCareer((s) => ({ ...s, apps: [a, ...s.apps] })); setStage(a.stage); setAdding(false); }} />
      <BottomSheet open={!!moving} onClose={() => setMoving(null)} title="Move to">
        <div className="mt-2 grid gap-2">
          {STAGES.map((s) => (
            <button key={s.id} type="button" onClick={() => { if (moving) { move(moving.id, s.id); setStage(s.id); } setMoving(null); }}
              className={cn("flex min-h-12 items-center gap-3 rounded-[16px] border px-4 text-left text-[15px] text-foreground", moving?.stage === s.id ? "border-ember/50 bg-ember/10" : "border-border bg-surface")}>
              <span className={cn("size-2.5 rounded-full", TONE[s.id])} />{s.label}
            </button>
          ))}
        </div>
      </BottomSheet>
    </CareerScreen>
  );
}

function Stat({ value, caption, suffix = "" }: { value: number; caption: string; suffix?: string }) {
  return <div className="rounded-[18px] border border-border bg-surface p-3 edge-highlight"><p className="font-display text-[28px] font-semibold leading-none tabular-nums">{value}{suffix}</p><MonoLabel className="mt-2 block text-[9px] leading-tight">{caption}</MonoLabel></div>;
}

function JobCard({ a, onMove, onRemove, compact }: { a: Application; onMove: () => void; onRemove: () => void; compact?: boolean }) {
  return (
    <div className={cn("rounded-[18px] border bg-raised p-4 edge-highlight", a.stage === "offer" ? "border-success/50" : "border-border")}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="min-w-0"><p className="truncate text-[15px] font-semibold">{a.company}</p><p className="truncate text-[13px] text-muted-foreground">{a.role}</p></div>
        {a.link && <a href={a.link} target="_blank" rel="noreferrer" aria-label="Open job link" className="grid size-9 place-items-center rounded-full text-muted-foreground" onPointerDown={(e) => e.stopPropagation()}><ExternalLink className="size-4" /></a>}
      </div>
      {!compact && a.notes && <p className="mt-2 line-clamp-2 text-[13px] text-muted-foreground">{a.notes}</p>}
      <div className="mt-3 flex items-center justify-between gap-2">
        <MonoLabel className="text-[10px]">{a.date || "No date"}</MonoLabel>
        <div className="flex gap-1" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" onClick={onMove} className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border px-3 text-[12px]"><ArrowRightLeft className="size-3.5" />Move to</button>
          <button type="button" onClick={onRemove} aria-label={`Remove ${a.company}`} className="grid size-9 place-items-center rounded-full text-muted-foreground"><Trash2 className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}

function AddSheet({ open, onClose, onAdd, defaultRole }: { open: boolean; onClose: () => void; onAdd: (a: Application) => void; defaultRole: string }) {
  const [f, setF] = useState({ company: "", role: "", date: "", link: "", notes: "", stage: "wishlist" as Stage });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.company.trim()) return;
    const today = isoDate(new Date());
    onAdd({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, company: f.company.trim(), role: f.role.trim() || defaultRole, date: f.date || today, link: /^https?:\/\//.test(f.link.trim()) ? f.link.trim() : "", notes: f.notes.trim(), stage: f.stage, appliedOn: f.stage === "wishlist" ? null : today });
    setF({ company: "", role: "", date: "", link: "", notes: "", stage: "wishlist" });
  };
  const field = "mt-1 min-h-12 w-full rounded-[14px] border border-border bg-surface px-4 text-[15px] text-foreground outline-hidden focus:border-ember/60";
  return (
    <BottomSheet open={open} onClose={onClose} title="Add a job">
      <form onSubmit={submit} className="mt-2 space-y-3 text-foreground">
        <label className="block text-[13px]">Company<input className={field} value={f.company} onChange={set("company")} required /></label>
        <label className="block text-[13px]">Role<input className={field} value={f.role} onChange={set("role")} placeholder={defaultRole} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-[13px]">Date<input type="date" className={field} value={f.date} onChange={set("date")} /></label>
          <label className="block text-[13px]">Stage
            <select className={field} value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value as Stage })}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          </label>
        </div>
        <label className="block text-[13px]">Job link<input type="url" className={field} value={f.link} onChange={set("link")} placeholder="https://" /></label>
        <label className="block text-[13px]">Notes<textarea className={cn(field, "min-h-20 py-3")} value={f.notes} onChange={set("notes")} /></label>
        <Button type="submit" className="w-full">Save job</Button>
      </form>
    </BottomSheet>
  );
}
