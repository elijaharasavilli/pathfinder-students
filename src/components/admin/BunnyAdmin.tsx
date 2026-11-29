import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { bunnyUsage, setBunnySettings, type BunnyUsage } from "@/lib/bunny";

/** Admin card: today's Bunny use and the per-student daily message limit. */
export function BunnyAdmin() {
  const [usage, setUsage] = useState<BunnyUsage | null | "off">(null);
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
    const v = await setBunnySettings({ limit: n });
    setSaving(false);
    if (v === null) toast.error("Couldn't save. Is Bunny deployed?"); else { setLimit(String(v.limit)); toast.success(`Each student can send ${v.limit} messages a day`); }
  };
  const chooseModel = async (model: string) => {
    if (!usage || usage === "off") return;
    const v = await setBunnySettings({ model });
    if (v === null) { toast.error("Couldn't change the model."); return; }
    setUsage({ ...usage, model: v.model });
    toast.success("Bunny's brain switched. Try a few questions!");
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
            {usage.models && (
              <label className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">AI model
                <select value={usage.model} onChange={(e) => void chooseModel(e.target.value)} className="h-10 max-w-full rounded-[10px] border border-border bg-background/60 px-2 text-[13px]">
                  {usage.models.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
            )}
          </>
        )}
      </div>
    </section>
  );
}
