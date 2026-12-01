import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { DEFAULT_TESTING, type Testing } from "@/lib/dayRules";
import { setTestingSwitch, watchTesting } from "@/lib/testingSwitches";
import { cn } from "@/lib/utils";

const ROWS: { key: keyof Testing; title: string; hint: string }[] = [
  { key: "careerOpen", title: "Career Hub", hint: "Resume, interview, aptitude, coding, checklist, tracker, profile builders, role guide, achievements" },
  { key: "promptsOpen", title: "Prompts", hint: "Master Prompt, quick prompts, resume and project review prompts" },
];

/** Admin: two separate switches. ON = open for every student (testing). OFF = normal locks apply. */
export function TestingSwitches() {
  const [t, setT] = useState<Testing | null>(null);
  useEffect(() => watchTesting(setT), []);
  const flip = async (key: keyof Testing) => {
    if (!t) return;
    const next = !t[key];
    try { await setTestingSwitch(key, next); toast.success(`${ROWS.find((r) => r.key === key)?.title}: ${next ? "open for all students" : "locks apply"}`); }
    catch { toast.error("Couldn't change it. Check your internet and admin rights."); }
  };
  return (
    <section className="mt-6 rounded-[20px] border border-border bg-surface p-4">
      <MonoLabel>— Testing switches</MonoLabel>
      <p className="mt-1 text-[13px] text-muted-foreground">ON = open for every student while we test. OFF = the normal locks come back. Each switch works on its own.</p>
      <ul className="mt-3 grid gap-2">
        {ROWS.map((r) => {
          const on = (t ?? DEFAULT_TESTING)[r.key];
          return (
            <li key={r.key}>
              <button type="button" role="switch" aria-checked={on} disabled={!t} onClick={() => void flip(r.key)}
                className="grid min-h-[60px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-border px-4 py-3 text-left disabled:opacity-50">
                <span className="min-w-0"><span className="block text-[15px] font-semibold">{r.title}</span><span className="block text-[12px] text-muted-foreground">{r.hint}</span></span>
                <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-success" : "bg-foreground/15")}>
                  <span className={cn("absolute top-0.5 size-5 rounded-full bg-foreground transition-all", on ? "right-0.5" : "left-0.5")} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
