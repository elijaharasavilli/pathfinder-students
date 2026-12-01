import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { adminExport, dateStamp, downloadJson } from "@/lib/exportData";

/** Admin: a free backup of all students (download and keep it safe; it contains personal data). */
export function AdminExport() {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try { const data = await adminExport(); downloadJson(`pathfinder-all-students-${dateStamp()}.json`, data); toast.success(`Exported ${data.students.length} students`); }
    catch { toast.error("Couldn't export. Check your internet and admin rights."); }
    finally { setBusy(false); }
  };
  return (
    <section className="mt-6 rounded-[20px] border border-border bg-surface p-4">
      <MonoLabel>— Backup</MonoLabel>
      <p className="mt-1 text-[13px] text-muted-foreground">Download every student's progress as one file. Keep it private: it contains names and emails. Do this weekly for a free backup.</p>
      <button type="button" onClick={() => void run()} disabled={busy} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[14px] font-semibold disabled:opacity-50">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}Export all students
      </button>
    </section>
  );
}
