import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { RevealText } from "@/components/pf/RevealText";
import { StatNumber } from "@/components/pf/StatNumber";
import { Button } from "@/components/pf/Button";
import { MonoLabel, ThemeToggle } from "@/components/pf/Bits";
import { OWNER_NAME } from "@/lib/brand";
import { dur, ease } from "@/lib/motion";
import { ROLES } from "@/data/roles";
import { VIDEO_LANGUAGES } from "@/data/languages";
import { SKILLS } from "@/data/skills";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PathFinder — Find your path. Grow it daily." },
      { name: "description", content: "Career and learning paths for CSE students: pick a role, get a daily plan, watch your growth tree bloom." },
      { property: "og:title", content: "PathFinder — Find your path. Grow it daily." },
      { property: "og:description", content: "Career and learning paths for CSE students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: dur.large, ease: ease.enter, delay },
});

function Welcome() {
  const navigate = useNavigate();
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background grain">
      <div className="absolute inset-0 bg-grid opacity-70" />
      <ParticleScene spec={{ kind: "path" }} className="md:left-[30%]" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-background via-background/70 to-transparent md:h-full md:bg-linear-to-r md:via-background/40" />

      <header className="relative z-10 flex items-center justify-between px-6 pt-6 md:px-12 md:pt-10">
        <motion.div {...fadeUp(0.1)} className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-8 rounded-[10px]" />
          <span className="font-display text-lg font-semibold tracking-[-0.02em]">PathFinder</span>
        </motion.div>
        <motion.div {...fadeUp(0.2)}>
          <ThemeToggle />
        </motion.div>
      </header>

      <section className="relative z-10 mt-auto flex flex-col px-6 pb-8 md:max-w-[960px] md:px-12 md:pb-16">
        <motion.div {...fadeUp(0.4)}>
          <MonoLabel>— Career &amp; learning paths for everyone</MonoLabel>
        </motion.div>
        <RevealText
          lines={["Find your path.", "Grow it daily."]}
          delay={0.55}
          className="display-hero mt-5 text-[clamp(52px,14vw,120px)] text-foreground"
          lineClassName={(i) => (i === 1 ? "text-muted-foreground" : "")}
        />
        <motion.p {...fadeUp(1.0)} className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-muted-foreground md:text-[17px]">
          Pick the role you want. Get one focused plan a day, in your language. Your tree grows every day you learn.
        </motion.p>
        <motion.p {...fadeUp(1.15)} className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          PathFinder by <span className="text-ember-gradient">{OWNER_NAME}</span>
        </motion.p>

        <motion.div {...fadeUp(1.15)} className="mt-10 grid grid-cols-3 gap-4 border-t border-border pt-6 md:max-w-[560px]">
          <StatNumber value={ROLES.length} caption="Roles" delay={1.2} numberClassName="text-[40px] md:text-[56px]" />
          <StatNumber value={VIDEO_LANGUAGES.length} caption="Languages" delay={1.3} numberClassName="text-[40px] md:text-[56px]" />
          <StatNumber value={SKILLS.length} caption="Skills" delay={1.4} numberClassName="text-[40px] md:text-[56px]" />
        </motion.div>

        <motion.div {...fadeUp(1.35)} className="mt-10 flex flex-col gap-2 md:flex-row md:gap-3">
          <Button className="w-full md:w-auto md:px-9" icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: "/signup" })}>
            Get started
          </Button>
          <Button variant="ghost" className="w-full md:w-auto" onClick={() => void navigate({ to: "/signup", search: { mode: "signin" } })}>
            I already have an account
          </Button>
        </motion.div>
      </section>
    </main>
  );
}
