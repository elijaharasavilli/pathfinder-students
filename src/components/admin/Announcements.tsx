import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Pencil, Pin, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ROLES } from "@/data/roles";
import { deleteAnnouncement, newAnnouncementId, saveAnnouncement, watchAnnouncements, type Announcement, type Audience } from "@/lib/announcements";
import { cn } from "@/lib/utils";
import { useCanEdit, ViewOnlyNote } from "./AdminRole";

const field = "mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60";
const blank = (): Announcement => ({ id: newAnnouncementId(), title: "", body: "", link: null, linkLabel: null, eventAt: null, audience: "all", important: true, pinned: false, expiresAt: null, createdAt: Date.now() });
/** datetime-local <-> ISO (the browser shows local time). */
const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);
const audienceLabel = (a: Audience) => a === "all" ? "Everyone" : a === "btech" ? "B.Tech students" : a === "open" ? "Non-B.Tech students" : ROLES.find((r) => `role:${r.id}` === a)?.name ?? a;

/** Admin: write workshop invites and updates that appear in every student's Info box. */
export function Announcements() {
  const editable = useCanEdit();
  const [list, setList] = useState<Announcement[] | null>(null);
  const [edit, setEdit] = useState<Announcement | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => watchAnnouncements(setList), []);

  const save = async () => {
    if (!edit) return;
    if (edit.title.trim().length < 3 || edit.body.trim().length < 3) { toast.error("Add a title and a message."); return; }
    setBusy(true);
    try { await saveAnnouncement(edit); toast.success("Sent to students' Info box"); setEdit(null); }
    catch { toast.error("Couldn't save. Check your internet and admin rights."); }
    finally { setBusy(false); }
  };
  const remove = async (a: Announcement) => {
    if (!window.confirm(`Delete "${a.title}"? Students will no longer see it.`)) return;
    try { await deleteAnnouncement(a.id); toast.success("Deleted"); } catch { toast.error("Couldn't delete."); }
  };
  const set = <K extends keyof Announcement>(k: K, v: Announcement[K]) => setEdit((e) => (e ? { ...e, [k]: v } : e));

  return (
    <div>
      <p className="max-w-[60ch] text-[14px] text-muted-foreground">Messages appear in students' <b className="text-foreground">Info box</b>. "Important" ones pop up once when they open the app. Share workshops on WhatsApp too — students see messages when they open PathFinder.</p>
      {!editable && <ViewOnlyNote>View only: the admin sends announcements</ViewOnlyNote>}
      {editable && !edit && <Button className="mt-4" icon={<Plus className="size-4" />} onClick={() => setEdit(blank())}>New announcement</Button>}

      <AnimatePresence>
        {editable && edit && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mt-4 max-w-[640px] rounded-[20px] border border-ember/40 bg-surface p-5">
            <label className="block text-[13px]">Title<input className={field} value={edit.title} maxLength={120} onChange={(e) => set("title", e.target.value)} placeholder="Free workshop: Resume building" /></label>
            <label className="mt-3 block text-[13px]">Message<textarea className={cn(field, "min-h-28 py-3")} value={edit.body} maxLength={2000} onChange={(e) => set("body", e.target.value)} placeholder="Join us this Saturday to build your ATS resume live…" /></label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-[13px]">Link (optional)<input className={field} value={edit.link ?? ""} inputMode="url" onChange={(e) => set("link", e.target.value || null)} placeholder="https://meet.google.com/…" /></label>
              <label className="block text-[13px]">Button text<input className={field} value={edit.linkLabel ?? ""} maxLength={30} onChange={(e) => set("linkLabel", e.target.value || null)} placeholder="Join workshop" /></label>
              <label className="block text-[13px]">Workshop date & time (optional)<input type="datetime-local" className={field} value={toLocal(edit.eventAt)} onChange={(e) => set("eventAt", fromLocal(e.target.value))} /></label>
              <label className="block text-[13px]">Hide after (optional)<input type="datetime-local" className={field} value={toLocal(edit.expiresAt)} onChange={(e) => set("expiresAt", fromLocal(e.target.value))} /></label>
            </div>
            <label className="mt-3 block text-[13px]">Who sees it
              <select className={field} value={edit.audience} onChange={(e) => set("audience", e.target.value as Audience)}>
                <option value="all">Everyone</option><option value="btech">B.Tech students</option><option value="open">Non-B.Tech students</option>
                {ROLES.map((r) => <option key={r.id} value={`role:${r.id}`}>Role: {r.name}</option>)}
              </select>
            </label>
            <div className="mt-3 flex flex-wrap gap-4 text-[14px]">
              <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={edit.important} onChange={(e) => set("important", e.target.checked)} className="size-5 accent-[var(--color-ember)]" />Important (pop-up)</label>
              <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={edit.pinned} onChange={(e) => set("pinned", e.target.checked)} className="size-5 accent-[var(--color-ember)]" />Pin to top</label>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setEdit(null)} disabled={busy}>Cancel</Button>
              <Button onClick={() => void save()} disabled={busy} icon={busy ? <Loader2 className="size-4 animate-spin" /> : undefined}>Send</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <MonoLabel className="mt-8 block">— Sent · {list?.length ?? 0}</MonoLabel>
      {list === null ? <p className="mt-3 flex items-center gap-2 text-[14px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p> : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {list.map((a) => {
            const expired = !!a.expiresAt && new Date(a.expiresAt).getTime() < Date.now();
            return (
              <li key={a.id} className={cn("rounded-[18px] border border-border bg-surface p-4", expired && "opacity-50")}>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                  {a.pinned && <span className="inline-flex items-center gap-1 text-xp"><Pin className="size-3" />Pinned</span>}
                  {a.important && <span className="text-ember">Pop-up</span>}
                  <span>{audienceLabel(a.audience)}</span>{expired && <span>Expired</span>}
                </div>
                <p className="mt-1 text-[16px] font-semibold">{a.title}</p>
                <p className="mt-1 line-clamp-3 text-[13.5px] text-muted-foreground">{a.body}</p>
                {editable && <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => setEdit(a)} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-border px-3 text-[13px]"><Pencil className="size-3.5" />Edit</button>
                  <button type="button" onClick={() => void remove(a)} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-border px-3 text-[13px] text-ember"><Trash2 className="size-3.5" />Delete</button>
                </div>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
