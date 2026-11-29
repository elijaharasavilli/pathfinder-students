import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { TYPES, type TypeId } from "@/data/thinkingTypes";
import type { Feedback } from "@/lib/roleFinder";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { AnalystTaster } from "./Analyst";
import { ArchitectTaster } from "./Architect";
import { BuilderTaster } from "./Builder";
import { DesignerTaster } from "./Designer";
import { GuardianTaster } from "./Guardian";
import { LeaderTaster } from "./Leader";

const BODY: Record<TypeId, (p: { onDone: () => void }) => React.ReactElement> = {
  BUILD: BuilderTaster, DESIGN: DesignerTaster, DATA: AnalystTaster, SECURE: GuardianTaster, SYSTEMS: ArchitectTaster, PEOPLE: LeaderTaster,
};

/** Full-screen 2-minute taster, then "Did you enjoy this?". */
export function TasterOverlay({ type, onClose, onFeedback }: { type: TypeId | null; onClose: () => void; onFeedback: (t: TypeId, f: Feedback) => void }) {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(false), [type]);
  const t = type ? TYPES[type] : null;
  const Body = type ? BODY[type] : null;
  return (
    <AnimatePresence>
      {t && Body && type && (
        <motion.div role="dialog" aria-label={`Try it: ${t.name}`} className="fixed inset-0 z-[60] overflow-y-auto bg-background"
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: dur.large, ease: ease.enter }}>
          <div className="mx-auto w-full max-w-[480px] px-6 pb-10 pt-[max(env(safe-area-inset-top),20px)]">
            <div className="flex items-center justify-between">
              <span className="mono-label" style={{ color: t.color }}>— Try it · 2 min · {t.name}</span>
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-12 place-items-center rounded-full border border-border"><X className="size-[18px]" /></button>
            </div>
            <div className="mt-6"><Body onDone={() => { setDone(true); vibrate([10, 30, 14]); }} /></div>
            <AnimatePresence>
              {done && (
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring.smooth} className="mt-6 rounded-[20px] border p-5" style={{ borderColor: t.color }}>
                  <p className="text-[15px]"><span className="font-semibold">This is what {/^[AEIOU]/.test(t.name) ? "an" : "a"} {t.name} does at work. </span>{t.atWork}</p>
                  <p className="mt-4 font-display text-[22px] font-semibold">Did you enjoy this?</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {([["Loved it", 10], ["It was okay", 0], ["Not for me", -10]] as const).map(([label, f]) => (
                      <button key={label} type="button" onClick={() => { onFeedback(type, f); onClose(); }}
                        className="min-h-[52px] rounded-full border border-border bg-raised px-2 text-[13px] font-semibold">{label}</button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
