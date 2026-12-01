import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { deleteError, listErrors, type ErrorRow } from "@/lib/errorReports";

/** Admin: recent crash reports from students' phones, grouped by message. */
export function ErrorsAdmin() {
  const [rows, setRows] = useState<ErrorRow[] | null>(null);
  const load = () => { setRows(null); listErrors().then(setRows).catch(() => { setRows([]); toast.error("Couldn't load error reports."); }); };
  useEffect(load, []);
  const groups = new Map<string, ErrorRow[]>();
  for (const r of rows ?? []) groups.set(r.msg, [...(groups.get(r.msg) ?? []), r]);
  const clear = async (list: ErrorRow[]) => {
    try { await Promise.all(list.map((r) => deleteError(r.id))); toast.success("Cleared"); load(); } catch { toast.error("Couldn't clear."); }
  };
  if (rows === null) return <p className="flex items-center gap-2 text-[14px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>;
  if (!rows.length) return <p className="text-[14px] text-muted-foreground">No errors reported. 🎉 Reports appear here when something breaks on a student's phone.</p>;
  return (
    <ul className="grid gap-3">
      {[...groups.entries()].map(([msg, list]) => (
        <li key={msg} className="rounded-[16px] border border-border bg-surface p-4">
          <p className="font-mono text-[13px] font-semibold text-ember">{msg}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">{list.length}× · last on {list[0]!.path} · {list[0]!.at?.toLocaleString("en-IN") ?? "just now"} · {new Set(list.map((r) => r.uid)).size} student(s)</p>
          {list[0]!.stack && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-[10px] border border-border bg-background/60 p-2 font-mono text-[11px]">{list[0]!.stack}</pre>}
          <button type="button" onClick={() => void clear(list)} className="mt-2 inline-flex min-h-10 items-center gap-1 rounded-full border border-border px-3 text-[13px]"><Trash2 className="size-3.5" />Mark fixed (clear)</button>
        </li>
      ))}
    </ul>
  );
}
