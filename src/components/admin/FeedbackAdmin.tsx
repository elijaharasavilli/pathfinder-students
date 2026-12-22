import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { deleteFeedback, FEEDBACK_KINDS, listFeedback, type FeedbackKind, type FeedbackRow } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { useCanEdit } from "./AdminRole";

const TONE: Record<FeedbackKind, string> = { bug: "bg-ember/15 text-ember", confusing: "bg-xp/15 text-xp", idea: "bg-info/15 text-info", love: "bg-success/15 text-success" };

/** Admin: what students sent with "Send feedback", newest first, filterable by type. */
export function FeedbackAdmin() {
  const editable = useCanEdit();
  const [rows, setRows] = useState<FeedbackRow[] | null>(null);
  const [filter, setFilter] = useState<FeedbackKind | "all">("all");
  const load = () => { setRows(null); listFeedback().then(setRows).catch(() => { setRows([]); toast.error("Couldn't load feedback."); }); };
  useEffect(load, []);
  const remove = async (id: string) => { try { await deleteFeedback(id); setRows((r) => r?.filter((x) => x.id !== id) ?? null); toast.success("Marked done"); } catch { toast.error("Couldn't remove."); } };
  if (rows === null) return <p className="flex items-center gap-2 text-[14px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>;
  const shown = filter === "all" ? rows : rows.filter((r) => r.kind === filter);
  const count = (k: FeedbackKind) => rows.filter((r) => r.kind === k).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"} className={cn("min-h-10 rounded-full border px-3 text-[13px] font-semibold", filter === "all" ? "border-ember bg-ember/10" : "border-border")}>All · {rows.length}</button>
        {FEEDBACK_KINDS.map((k) => <button key={k.id} type="button" onClick={() => setFilter(k.id)} aria-pressed={filter === k.id} className={cn("min-h-10 rounded-full border px-3 text-[13px] font-semibold", filter === k.id ? "border-ember bg-ember/10" : "border-border")}>{k.label} · {count(k.id)}</button>)}
      </div>
      {!shown.length ? <p className="text-[14px] text-muted-foreground">No feedback yet. Students send it from Profile → Send feedback.</p> : (
        <ul className="grid gap-3">
          {shown.map((r) => (
            <li key={r.id} className="rounded-[16px] border border-border bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-full px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em]", TONE[r.kind])}>{FEEDBACK_KINDS.find((k) => k.id === r.kind)?.label}</span>
                <span className="text-[12px] text-muted-foreground">{r.name || "Student"} · {r.path} · {r.at?.toLocaleString("en-IN") ?? "just now"}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed">{r.text}</p>
              {editable && <button type="button" onClick={() => void remove(r.id)} className="mt-3 inline-flex min-h-10 items-center gap-1 rounded-full border border-border px-3 text-[13px]"><Trash2 className="size-3.5" />Done (remove)</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
