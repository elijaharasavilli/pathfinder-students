import { motion } from "framer-motion";
import { useState } from "react";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DAYS = [["Mon", 42], ["Tue", 48], ["Wed", 45], ["Thu", 51], ["Fri", 18], ["Sat", 74], ["Sun", 63]] as const;

/** Tea shop sales: tap the best day, then the sudden drop. */
export function AnalystTaster({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<"best" | "drop" | "done">("best");
  const [msg, setMsg] = useState("");
  const tap = (d: string) => {
    if (step === "best") {
      if (d === "Sat") { setStep("drop"); setMsg("Right! Saturday sold the most cups. Now tap the day with a sudden drop."); }
      else setMsg("Not quite. Look for the tallest bar.");
    } else if (step === "drop") {
      if (d === "Fri") { setStep("done"); setMsg("Spot on! Friday fell from 51 to 18. Maybe it rained, or the shop closed early. Analysts ask why."); window.setTimeout(onDone, 1800); }
      else setMsg("Look for a bar much shorter than the day before.");
    }
  };
  return (
    <div>
      <p className="text-[15px]">Chai cups sold at a tea shop last week. {step === "best" ? "Tap the best day." : step === "drop" ? "Tap the sudden drop." : ""}</p>
      <div className="mt-4 flex h-[180px] items-end gap-2">
        {DAYS.map(([d, v], i) => (
          <button key={d} type="button" onClick={() => tap(d)} aria-label={`${d}: ${v} cups`} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="font-mono text-[10px] text-muted-foreground">{v}</span>
            <motion.span className={cn("w-full rounded-t-[6px]", (step !== "best" && d === "Sat") || (step === "done" && d === "Fri") ? "bg-xp" : "bg-ember-gradient")}
              initial={{ height: 0 }} animate={{ height: `${(v / 80) * 100}%` }} transition={{ duration: 0.6, ease: ease.enter, delay: i * 0.045 }} />
            <span className="font-mono text-[10px]">{d}</span>
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-[14px] text-muted-foreground">{msg}</p>}
    </div>
  );
}
