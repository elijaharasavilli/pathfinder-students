import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Gauge } from "lucide-react";
import { useEffect } from "react";
import { AnimatedNumber } from "@/components/pf/AnimatedNumber";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { MAX_DAYS, MIN_DAYS, paceFor, planDays } from "@/lib/plan";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/days")({
  head: () => ({
    meta: [
      { title: "Choose your days — PathFinder" },
      { name: "description", content: "Pick how many days your plan runs, with a live reality check." },
      { property: "og:title", content: "Choose your days — PathFinder" },
      { property: "og:description", content: "Pick how many days your plan runs, with a live reality check." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Days,
});

const CHIPS = [30, 60, 90, 120];
const PACE = {
  great: { title: "Great pace", body: "Enough room for revision days and projects.", tone: "border-success/50 text-success", dot: "bg-success" },
  tight: { title: "Tight but possible", body: "Doable if you rarely miss a day.", tone: "border-xp/50 text-xp", dot: "bg-xp" },
  fast: { title: "Too fast", body: "", tone: "border-ember/60 text-ember", dot: "bg-ember" },
} as const;

function Days() {
  const { roleIds, preferences, setPref, answers } = useApp();
  const navigate = useNavigate();
  const plan = planDays({ roleIds, mode: preferences.roleMode, split: preferences.blendSplit, known: preferences.knownSkills, hours: answers.hours });
  const days = preferences.days ?? plan.total;
  useEffect(() => {
    if (preferences.days === null && plan.total) setPref("days", plan.total);
  }, [preferences.days, plan.total, setPref]);
  if (!roleIds.length) return <Navigate to="/roles" />;

  const pace = paceFor(days, plan.total);
  const set = (n: number) => { setPref("days", Math.min(MAX_DAYS, Math.max(MIN_DAYS, n))); };
  const parts = [`Base ${plan.base}`];
  if (plan.known) parts.push(`Known skills -${plan.known}`);
  if (plan.blend) parts.push(`Blend +${plan.blend}`);
  if (plan.hoursFactor !== 1) parts.push(`${answers.hours} hrs/day ×${plan.hoursFactor.toFixed(2).replace(/0$/, "")}`);

  return (
    <AppFrame>
      <ScreenTop label="— Your timeline" />
      <div className="flex flex-1 flex-col px-6 pb-8 pt-8">
        <RevealText lines={["How many", "days?"]} className="display-hero text-[48px]" />
        <div className="mt-8 flex items-end gap-3">
          <AnimatedNumber value={days} className="font-display text-[132px] font-semibold leading-[0.8] tracking-[-0.05em] tabular-nums text-ember-gradient" />
          <span className="mono-label pb-3 text-muted-foreground">days</span>
        </div>

        <SliderPrimitive.Root value={[days]} min={MIN_DAYS} max={MAX_DAYS} step={1} onValueChange={(v) => set(v[0] ?? days)} onValueCommit={() => vibrate(6)}
          className="relative mt-8 flex h-12 w-full touch-none select-none items-center" aria-label="Number of days">
          <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-foreground/10">
            <SliderPrimitive.Range className="absolute h-full bg-ember-gradient" />
          </SliderPrimitive.Track>
          <SliderPrimitive.Thumb className="block size-7 rounded-full border-4 border-background bg-foreground shadow-ember outline-hidden focus-visible:ring-3 focus-visible:ring-ring" />
        </SliderPrimitive.Root>
        <div className="flex justify-between font-mono text-[11px] text-muted-foreground"><span>{MIN_DAYS}</span><span>{MAX_DAYS}</span></div>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {CHIPS.map((c) => (
            <button key={c} type="button" onClick={() => { vibrate(6); set(c); }} aria-pressed={days === c}
              className={cn("relative min-h-[48px] rounded-full font-mono text-[14px] font-semibold", days === c ? "text-cta-foreground" : "border border-border text-muted-foreground")}>
              {days === c && <motion.span layoutId="days-chip" className="absolute inset-0 rounded-full bg-ember-gradient" transition={spring.smooth} />}
              <span className="relative">{c}</span>
            </button>
          ))}
        </div>

        <motion.div layout className={cn("mt-8 rounded-[20px] border bg-surface p-5 edge-highlight", PACE[pace].tone)} transition={spring.smooth}>
          <div className="flex items-center gap-3">
            <Gauge className="size-5" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={pace} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: dur.small, ease: ease.enter }} className="font-body text-[17px] font-semibold">
                {pace === "fast" ? `Too fast, we suggest ${plan.total} days` : PACE[pace].title}
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="mt-2 text-[14px] text-muted-foreground">{pace === "fast" ? "Rushing skips revision. A steadier plan sticks." : PACE[pace].body}</p>
          {pace !== "great" && (
            <button type="button" onClick={() => { vibrate(10); set(plan.total); }} className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-raised px-4 text-[14px] font-semibold text-foreground">
              Apply {plan.total} days
            </button>
          )}
          <MonoLabel className="mt-4 block text-[10px] leading-relaxed">{parts.join(" · ")} = {plan.total} days</MonoLabel>
        </motion.div>

        <div className="mt-auto pt-10">
          <Button className="w-full" icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: "/generating" })}>Build my plan</Button>
        </div>
      </div>
    </AppFrame>
  );
}
