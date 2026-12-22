import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { RevealText } from "@/components/pf/RevealText";
import { useApp } from "@/context/app-store";
import { roleById } from "@/data/roles";
import { afterChosen } from "@/lib/flow";
import { dur, ease, vibrate } from "@/lib/motion";
import type { ShapeSpec } from "@/lib/particles/shapes";

export const Route = createFileRoute("/chosen")({
  head: () => ({
    meta: [
      { title: "Your path is set — PathFinder" },
      { name: "description", content: "Your chosen roles, formed in light." },
      { property: "og:title", content: "Your path is set — PathFinder" },
      { property: "og:description", content: "Your chosen roles, formed in light." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Chosen,
});

function Chosen() {
  const { roleIds, preferences } = useApp();
  const navigate = useNavigate();
  const a = roleIds[0] ? roleById(roleIds[0]) : undefined;
  const b = roleIds[1] && preferences.roleMode === "blend" ? roleById(roleIds[1]) : roleIds[1] ? roleById(roleIds[1]) : undefined;
  const iconsRef = useRef<HTMLDivElement>(null);
  const [spec, setSpec] = useState<ShapeSpec>({ kind: "scatter" });

  useEffect(() => {
    const svgs = iconsRef.current?.querySelectorAll("svg");
    const main = svgs?.[0]?.outerHTML;
    const side = svgs?.[1]?.outerHTML;
    if (main) setSpec(side ? { kind: "dualIcon", main, side } : { kind: "dualIcon", main });
    vibrate([12, 40, 20]);
  }, [a?.id, b?.id]);

  if (!a) return <Navigate to="/roles" />;
  const A = a.icon;
  const B = b?.icon;
  const lines = b ? [`${a.name},`, `with ${b.name}`, "on the side."] : [a.name, "it is."];

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background grain">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div ref={iconsRef} className="hidden" aria-hidden>
        <A />{B && <B />}
      </div>
      <ParticleScene spec={spec} className="bottom-[30%] md:bottom-0 md:left-[35%]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background via-background/80 to-transparent" />
      <section className="relative z-10 mx-auto mt-auto flex w-full max-w-[480px] flex-col px-6 pb-8 md:mx-0 md:ml-16 md:max-w-[640px] md:pb-16">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: dur.large }}><MonoLabel>— Your path is set</MonoLabel></motion.div>
        <RevealText lines={lines} delay={1.8} className="display-hero mt-4 text-[clamp(40px,11vw,84px)]" lineClassName={(i) => (i === 0 ? "text-ember-gradient" : "text-foreground")} />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6, duration: dur.large, ease: ease.enter }} className="mt-10">
          <Button className="w-full md:w-auto md:px-10" icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: afterChosen(roleIds) })}>Keep going</Button>
          {roleIds[0] && <Link to="/role/$id" params={{ id: roleIds[0] }} className="mt-4 block text-center text-[14px] font-semibold text-ember md:text-left">First, see what your role involves →</Link>}
        </motion.div>
      </section>
    </main>
  );
}
