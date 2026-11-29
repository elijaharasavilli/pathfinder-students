import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Blend, Focus } from "lucide-react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { OptionCard } from "@/components/pf/OptionCard";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { roleById } from "@/data/roles";
import { dur, ease, listContainer, spring, vibrate } from "@/lib/motion";
import { BLEND_SPLITS, sharedSkills } from "@/lib/plan";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mode")({
  head: () => ({
    meta: [
      { title: "How do you want to learn? — PathFinder" },
      { name: "description", content: "Focus on one role or blend both into one plan." },
      { property: "og:title", content: "How do you want to learn? — PathFinder" },
      { property: "og:description", content: "Focus on one role or blend both into one plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Mode,
});

function Mode() {
  const { roleIds, preferences, setPref } = useApp();
  const navigate = useNavigate();
  const a = roleIds[0] ? roleById(roleIds[0]) : undefined;
  const b = roleIds[1] ? roleById(roleIds[1]) : undefined;
  if (!a || !b) return <Navigate to="/roles" />;
  const blend = preferences.roleMode === "blend";
  const split = preferences.blendSplit;

  return (
    <AppFrame>
      <ScreenTop label="— Learning mode" />
      <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
        <RevealText lines={["Focus, or", "blend both?"]} className="display-hero text-[48px]" />
        <p className="mt-3 text-[15px] text-muted-foreground">You can change this later from your plan.</p>
        <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label="Learning mode">
          <OptionCard label="Focus" hint={`${a.name} only. ${b.name} saved for later.`} selected={!blend}
            leading={<span className="grid size-12 place-items-center rounded-[14px] bg-ember/15 text-ember"><Focus className="size-5" /></span>}
            onSelect={() => { vibrate(6); setPref("roleMode", "focus"); }} />
          <OptionCard label="Blend" hint={`Both in one plan. ${sharedSkills(a, b).length} shared skills count for both.`} selected={blend}
            leading={<span className="grid size-12 place-items-center rounded-[14px] bg-xp/15 text-xp"><Blend className="size-5" /></span>}
            onSelect={() => { vibrate(6); setPref("roleMode", "blend"); }} />
        </motion.div>

        <AnimatePresence initial={false}>
          {blend && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: dur.medium, ease: ease.enter }} className="overflow-hidden">
              <div className="mt-6 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
                <MonoLabel>— Split your time</MonoLabel>
                <div className="mt-4 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Blend split">
                  {BLEND_SPLITS.map((s) => (
                    <button key={s} type="button" role="radio" aria-checked={split === s} onClick={() => { vibrate(6); setPref("blendSplit", s); }}
                      className={cn("relative min-h-[48px] rounded-full font-mono text-[13px] font-semibold", split === s ? "text-cta-foreground" : "border border-border text-muted-foreground")}>
                      {split === s && <motion.span layoutId="split-pill" className="absolute inset-0 rounded-full bg-ember-gradient" transition={spring.smooth} />}
                      <span className="relative">{s}/{100 - s}</span>
                    </button>
                  ))}
                </div>
                {[{ r: a, v: split, tone: "bg-ember-gradient" }, { r: b, v: 100 - split, tone: "bg-xp" }].map((x) => (
                  <div key={x.r.id} className="mt-5">
                    <div className="flex items-center justify-between text-[14px]"><span className="font-semibold">{x.r.name}</span><span className="font-mono tabular-nums">{x.v}%</span></div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-foreground/8">
                      <motion.div className={cn("h-full rounded-full", x.tone)} animate={{ width: `${x.v}%` }} transition={spring.smooth} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto pt-10">
          <Button className="w-full" icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: "/chosen" })}>Lock it in</Button>
        </div>
      </div>
    </AppFrame>
  );
}
