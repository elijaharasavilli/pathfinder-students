import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { StatNumber } from "@/components/pf/StatNumber";
import { Button } from "@/components/pf/Button";
import { ThemeToggle } from "@/components/pf/Bits";
import { FoldedWeek, GrowingTree, LandingHeadline, LandingTitle, LanguageRow, Mountain, PaperEdge, RoleSignpost } from "@/components/pf/LandingBits";
import { OWNER_NAME } from "@/lib/brand";
import { startDemo } from "@/lib/demo";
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
    links: ["caslon", "overpass"].map((f) => ({ rel: "preload", href: `/fonts/${f}.woff2`, as: "font", type: "font/woff2", crossOrigin: "anonymous" as const })),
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
  const start = () => void navigate({ to: "/signup" });
  const signIn = () => void navigate({ to: "/signup", search: { mode: "signin" } });
  return (
    <main className="landing relative overflow-hidden bg-background">
      {/* 1. The mountain: your plan is the trail to the top. */}
      <section className="relative flex min-h-[min(100dvh,960px)] flex-col landing-lines pb-28 md:min-h-[min(100dvh,1060px)] md:pb-40">
        <div className="pointer-events-none absolute inset-x-0 top-[18%] h-[60%] bg-ember-halo md:left-[35%] md:top-0 md:h-full" />
        <header className="relative z-10 flex items-center justify-between px-6 pt-6 md:px-[5%] md:pt-10">
          <motion.div {...fadeUp(0.1)} className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="size-9 rounded-[11px] md:size-11 md:rounded-[13px]" />
            <span className="text-[20px] font-bold md:text-[24px]">PathFinder</span>
          </motion.div>
          <motion.div {...fadeUp(0.2)}><ThemeToggle /></motion.div>
        </header>

        <LandingHeadline lines={["Find your path.", "Grow it daily."]} delay={0.25}
          className="relative z-10 mt-7 whitespace-nowrap px-6 text-[clamp(38px,12vw,144px)] md:mt-10 md:px-[5%] md:text-[clamp(72px,10vw,144px)]"
          accent="daily." />

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: ease.enter, delay: 0.35 }}
          className="relative -mx-[6%] mt-1 md:absolute md:bottom-24 md:right-[-2%] md:mx-0 md:mt-0 md:w-[60%] md:max-w-[880px]">
          <Mountain priority className="h-auto w-full" />
        </motion.div>

        <div className="relative z-10 mt-2 flex flex-col gap-7 px-6 md:mt-10 md:max-w-[40%] md:gap-8 md:px-[5%] md:pr-0">
          <motion.p {...fadeUp(0.6)} className="order-first text-[17px] text-muted-foreground md:text-[21px]">Career &amp; learning paths for everyone</motion.p>
          <motion.div {...fadeUp(0.7)} className="grid grid-cols-3 gap-4 md:gap-8">
            <StatNumber value={ROLES.length} caption="Roles" delay={0.7} numberClassName="text-[38px] font-medium md:text-[64px]" />
            <StatNumber value={VIDEO_LANGUAGES.length} caption="Languages" delay={0.8} numberClassName="text-[38px] font-medium md:text-[64px]" />
            <StatNumber value={SKILLS.length} caption="Skills" delay={0.9} numberClassName="text-[38px] font-medium md:text-[64px]" />
          </motion.div>
          <motion.div {...fadeUp(0.8)} className="flex flex-col gap-3 md:items-start">
            <Button className="min-h-[60px] w-full text-[17px] md:w-auto md:text-[19px] md:px-10" icon={<ArrowRight className="size-5" />} onClick={start}>Get started</Button>
            <button type="button" onClick={() => startDemo()} className="min-h-[52px] rounded-full border border-foreground/30 px-8 text-[16px] font-semibold transition-colors hover:border-foreground">Try it without an account</button>
            <button type="button" onClick={signIn} className="min-h-12 text-[16px] font-semibold underline underline-offset-[6px]">I already have an account</button>
          </motion.div>
        </div>
      </section>

      {/* 2. Roles on a signpost. */}
      <section className="relative z-10 bg-surface px-6 md:px-[5%]">
        <PaperEdge fill="var(--color-surface)" id="edge-roles" />
        <div className="mx-auto grid max-w-[1320px] items-center gap-4 pt-6 md:grid-cols-2 md:gap-10 md:pt-10">
          <LandingTitle accent="want." className="md:text-[clamp(90px,12vw,168px)]">Pick the role you</LandingTitle>
          <RoleSignpost />
        </div>
      </section>

      {/* 3. One plan a day, on a folded map. Always dark, so the map stands out in both themes. */}
      <section className="relative z-20 bg-[#08090B] pb-28 text-[#F4F2EE] light:bg-[#121316] md:pb-44" style={{ "--ember-a": "#FF4D6D", "--ember-b": "#FF8A5B" } as React.CSSProperties}>
        <PaperEdge fill="var(--edge-fill)" flip id="edge-plan" />
        <LandingTitle accent="language." className="mx-auto max-w-[1400px] px-6 pt-8 md:px-[5%]">Get one focused plan a day, in your</LandingTitle>
        <FoldedWeek />
        <LanguageRow />
      </section>

      {/* 4. The growth tree. */}
      <section className="relative z-30 bg-surface px-6 pb-20 md:px-[5%] md:pb-28">
        <PaperEdge fill="var(--color-surface)" id="edge-tree" />
        <div className="mx-auto max-w-[1320px] pt-8 md:relative">
          <LandingTitle accent="learn." className="relative z-10 md:absolute md:left-0 md:top-10 md:max-w-[56%]">Your tree grows every day you</LandingTitle>
          <GrowingTree />
        </div>
      </section>

      {/* 5. Start. */}
      <section className="relative z-40 landing-ember px-6 pb-12 text-[#08090B] md:px-[5%] md:pb-16">
        <PaperEdge fill="url(#edge-start)" flip id="edge-start" />
        <img src="/bunny/jump.webp" alt="" width={192} height={192} loading="lazy" className="absolute right-4 top-0 w-[112px] md:right-[3%] md:w-[clamp(110px,13vw,210px)]" />
        <p className="landing-hero relative max-w-[4.4em] pt-2 text-[60px] leading-[0.98] md:max-w-none md:whitespace-nowrap md:text-[clamp(84px,11.4vw,170px)]">Find your path.</p>
        <div className="relative mt-9 flex flex-col gap-3 md:mt-12 md:items-start lg:flex-row lg:items-center lg:gap-9">
          <button type="button" onClick={start} className="min-h-[60px] rounded-full bg-[#08090B] px-10 text-[17px] font-bold md:text-[19px] text-[#F4F2EE] transition-transform active:scale-[0.97]">Get started</button>
          <button type="button" onClick={signIn} className="min-h-12 text-[16px] font-bold underline underline-offset-[6px]">I already have an account</button>
          <p className="mt-2 text-center text-[15px] font-semibold md:text-left md:text-[18px] lg:ml-auto lg:mt-0">PathFinder by {OWNER_NAME}</p>
        </div>
      </section>
    </main>
  );
}
