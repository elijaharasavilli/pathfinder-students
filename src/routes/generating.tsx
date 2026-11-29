import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { RevealText } from "@/components/pf/RevealText";
import { useApp } from "@/context/app-store";
import { videoLanguageById } from "@/data/languages";
import { dur, ease, spring, vibrate } from "@/lib/motion";

export const Route = createFileRoute("/generating")({
  head: () => ({
    meta: [
      { title: "Building your plan — PathFinder" },
      { name: "description", content: "Your daily learning plan is being built." },
      { property: "og:title", content: "Building your plan — PathFinder" },
      { property: "og:description", content: "Your daily learning plan is being built." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Generating,
});

const STEP_MS = 750;

function Generating() {
  const { preferences, roleIds } = useApp();
  const navigate = useNavigate();
  const [shown, setShown] = useState(0);
  const langs = preferences.videoLanguages.slice(0, 2).map((id) => videoLanguageById(id)?.label ?? id);
  const lines = useMemo(() => [
    "Skipping what you already know…",
    "Picking topics for your roles…",
    `Matching videos in ${langs.length ? langs.join(" and ") : "English"}…`,
    "Adding revision days…",
    "Planting your Growth Tree…",
  ], [langs.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = shown > lines.length;

  useEffect(() => {
    if (done) {
      vibrate([10, 30, 10, 30, 20]);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        void import("canvas-confetti").then(({ default: confetti }) => confetti({ particleCount: 120, spread: 80, startVelocity: 42, origin: { y: 0.5 }, colors: ["#FF4D6D", "#FF8A5B", "#FFC23C", "#F4F2EE"], scalar: 0.8, ticks: 180 }));
      const t = window.setTimeout(() => void navigate({ to: "/progress" }), 2200);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? 1400 : STEP_MS);
    return () => window.clearTimeout(t);
  }, [shown, done, navigate]);

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background grain">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <ParticleScene spec={{ kind: "fork", split: roleIds.length > 1 && preferences.roleMode === "blend" }} className="md:left-[35%]" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-background via-background/80 to-transparent" />
      <section className="relative z-10 mx-auto mt-auto flex w-full max-w-[480px] flex-col px-6 pb-12 md:mx-0 md:ml-16" aria-live="polite">
        <MonoLabel>— Building your plan</MonoLabel>
        <ul className="mt-6 flex flex-col gap-3">
          {lines.map((l, i) => i < shown && (
            <motion.li key={l} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.large, ease: ease.enter }} className="flex items-center gap-3 text-[16px]">
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring.bouncy, delay: 0.35 }} className="grid size-6 place-items-center rounded-full bg-success text-background">
                <Check className="size-3.5" strokeWidth={3} />
              </motion.span>
              {l}
            </motion.li>
          ))}
        </ul>
        <AnimatePresence>
          {done && <RevealText lines={["Your plan", "is ready."]} className="display-hero mt-10 text-[64px]" lineClassName={(i) => (i === 1 ? "text-ember-gradient" : "")} />}
        </AnimatePresence>
      </section>
    </main>
  );
}
