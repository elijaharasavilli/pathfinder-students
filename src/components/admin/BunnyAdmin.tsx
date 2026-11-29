import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { bunnyUsage, setBunnyLimit } from "@/lib/bunny";

/** Admin card: today's Bunny use and the per-student daily message limit. */
export function BunnyAdmin() {
  const [usage, setUsage] = useState<{ limit: number; students: number; messages: number } | null | "off">(null);
  const [limit, setLimit] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let live = true;
    void bunnyUsage().then((u) => { if (!live) return; setUsage(u ?? "off"); if (u) setLimit(String(u.limit)); });
    return () => { live = false; };
  }, []);
  const saveLimit = async () => {
    const n = Number(limit);
    if (!Number.isFinite(n) || n < 1) { toast.error("Enter a number from 1 to 200."); return; }
    setSaving(true);
    const v = await setBunnyLimit(n);
    setSaving(false);
    if (v === null) toast.error("Couldn't save. Is Bunny deployed?"); else { setLimit(String(v)); toast.success(`Each student can send ${v} messages a day`); }
  };
  return (
    <section className="mt-6 flex items-center gap-4 rounded-[20px] border border-border bg-surface p-4">
      <img src="/bunny/idle.webp" alt="" width={56} height={56} className="size-14" />
      <div className="min-w-0 flex-1">
        <MonoLabel>— Bunny today</MonoLabel>
        {usage === null && <p className="mt-1 flex items-center gap-2 text-[14px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Checking…</p>}
        {usage === "off" && <p className="mt-1 text-[14px] text-muted-foreground">Bunny isn't reachable yet — deploy the worker (see the install guide).</p>}
        {usage && usage !== "off" && (
          <>
            <p className="mt-1 text-[15px]"><b>{usage.messages}</b> messages · <b>{usage.students}</b> students <span className="text-muted-foreground">(free pool ≈ 550–880 a day)</span></p>
            <div className="mt-2 flex items-center gap-2 text-[13px]">
              <label htmlFor="bunny-limit">Messages per student per day</label>
              <input id="bunny-limit" inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, "").slice(0, 3))} className="h-10 w-16 rounded-[10px] border border-border bg-background/60 text-center font-mono" />
              <button type="button" onClick={() => void saveLimit()} disabled={saving} className="h-10 rounded-full bg-ember px-4 font-semibold text-background disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
