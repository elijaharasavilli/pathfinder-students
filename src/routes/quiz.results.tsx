import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, RotateCcw, Share2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AnimatedNumber } from "@/components/pf/AnimatedNumber";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ParticleScene } from "@/components/pf/ParticleScene";
import { RadarHex } from "@/components/pf/RadarHex";
import { RankedSelect } from "@/components/pf/RankedSelect";
import { RevealText } from "@/components/pf/RevealText";
import { RoleIcon, salaryText } from "@/components/pf/RoleBits";
import { ShareCard } from "@/components/pf/ShareCard";
import { TasterOverlay } from "@/components/pf/tasters/TasterOverlay";
import { useApp } from "@/context/app-store";
import { roleById, type Role } from "@/data/roles";
import { article, TYPE_IDS, TYPES, type TypeId } from "@/data/thinkingTypes";
import { useLenis } from "@/hooks/use-lenis";
import { afterRoles } from "@/lib/flow";
import { ease, listContainer, listItem, spring } from "@/lib/motion";
import type { ShapeSpec } from "@/lib/particles/shapes";
import { applyTasters, confidence, diffProfiles, notSureCount, rankRoles, scoreProfile, suggestRoles, topTypes, whyLines } from "@/lib/roleFinder";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quiz/results")({
  head: () => ({
    meta: [
      { title: "Your thinking type — PathFinder" },
      { name: "description", content: "Your thinking type, your top roles, and quick tasks to try before you choose." },
      { property: "og:title", content: "Your thinking type — PathFinder" },
      { property: "og:description", content: "Your thinking type, your top roles, and quick tasks to try before you choose." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Results,
});

function Ring({ value, delay, color }: { value: number; delay: number; color: string }) {
  const size = 64, stroke = 5, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" className="stroke-foreground/10" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" stroke={color}
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1.2, ease: ease.enter, delay }} />
      </svg>
      <span className="absolute font-mono text-[13px] font-bold tabular-nums">{value}%</span>
    </div>
  );
}

const strongest = (r: Role): TypeId => (TYPE_IDS.slice().sort((a, b) => (r.traits[b] ?? 0) - (r.traits[a] ?? 0))[0] ?? "BUILD");

function Results() {
  useLenis();
  const { finder, preferences, roleIds, setRoleIds, setTaster, retakeFinder, hydrated } = useApp();
  const navigate = useNavigate();
  const base = useMemo(() => scoreProfile(finder.answers), [finder.answers]);
  const profile = useMemo(() => applyTasters(base, finder.tasters), [base, finder.tasters]);
  const { primary, secondary, balanced } = topTypes(profile);
  const conf = confidence(notSureCount(finder.answers));
  const top = useMemo(() => rankRoles(profile, preferences.codeComfort).slice(0, 3), [profile, preferences.codeComfort]);
  const suggested = useMemo(() => suggestRoles(profile, preferences.codeComfort), [profile, preferences.codeComfort]);
  const why = whyLines(finder.answers, primary, secondary);
  const hist = finder.history;
  const changes = hist.length >= 2 ? diffProfiles(hist[hist.length - 2]!.profile, hist[hist.length - 1]!.profile).slice(0, 3) : [];
  const [taster, setTasterOpen] = useState<TypeId | null>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  const [spec, setSpec] = useState<ShapeSpec>({ kind: "scatter" });
  const P = TYPES[primary], S = TYPES[secondary];

  useEffect(() => {
    const svg = iconRef.current?.querySelector("svg")?.outerHTML;
    if (svg) setSpec({ kind: "dualIcon", main: svg });
  }, [primary]);
  // Pre-suggest 1st/2nd roles once, if the student hasn't picked yet.
  useEffect(() => { if (hydrated && !roleIds.length && suggested.length) setRoleIds(suggested); }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  if (hydrated && !Object.keys(finder.answers).length) return <Navigate to="/quiz/$q" params={{ q: "intro" }} />;

  const choices = [...new Set([...roleIds, ...suggested, ...top.map((t) => t.id)])].map((id) => roleById(id)).filter((r): r is Role => !!r);
  const headline = balanced ? ["You're balanced", `between ${P.name}`, `and ${S.name}.`] : [`You're ${article(P.name)} ${P.name},`, `with ${article(S.name)} ${S.name}`, "side."];

  const share = async () => {
    const node = shareRef.current;
    if (!node) return;
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(node, { pixelRatio: 2, cacheBust: true });
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], "pathfinder-result.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My PathFinder result", text: `I'm ${article(P.name)} ${P.name} with ${article(S.name)} ${S.name} side.` });
      } else {
        const a = document.createElement("a");
        a.href = url; a.download = "pathfinder-result.png"; a.click();
        toast("Saved your result card");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("Couldn't create the image. Try again.");
    }
  };

  return (
    <AppFrame>
      <div ref={iconRef} className="hidden" aria-hidden><P.icon /></div>
      <section className="relative h-[46dvh] min-h-[320px]">
        <ParticleScene spec={spec} />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background to-transparent" />
        <span className="mono-label absolute left-6 top-6" style={{ color: P.color }}>— Your thinking type</span>
      </section>

      <div className="relative z-10 -mt-12 flex flex-1 flex-col px-6 pb-12">
        <RevealText lines={headline} className="display-hero text-[44px]" lineClassName={(i) => (i === (balanced ? 2 : 1) ? "text-ember-gradient" : "")} />

        <section className="mt-8 rounded-[24px] border border-border bg-surface p-4 edge-highlight">
          <RadarHex profile={profile} delay={0.8} className="mx-auto max-w-[340px]" />
          <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-2 flex flex-col gap-3">
            {[...TYPE_IDS].sort((a, b) => profile[b] - profile[a]).map((t) => {
              const T = TYPES[t];
              return (
                <motion.li key={t} variants={listItem} layout className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-[12px]" style={{ background: `color-mix(in oklab, ${T.color} 16%, transparent)`, color: T.color }}><T.icon className="size-5" /></span>
                  <span className="min-w-0"><span className="block text-[15px] font-semibold">{T.title}</span><span className="block text-[13px] text-muted-foreground">{T.description}</span></span>
                  <span className="font-mono text-[15px] font-bold tabular-nums" style={{ color: T.color }}><AnimatedNumber value={profile[t]} />%</span>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>

        {changes.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <MonoLabel>What changed</MonoLabel>
            {changes.map((c) => (
              <span key={c.type} className={cn("rounded-full border px-3 py-1 font-mono text-[12px]", c.delta > 0 ? "border-success/50 text-success" : "border-border text-muted-foreground")}>
                {TYPES[c.type].name} {c.delta > 0 ? "+" : ""}{c.delta}%
              </span>
            ))}
          </div>
        )}

        {why.length > 0 && (
          <section className="mt-6">
            <MonoLabel>— Why we think so</MonoLabel>
            <p className="mt-2 text-[16px] leading-relaxed">{why.join(" ")}</p>
          </section>
        )}
        <p className="mt-4 text-[14px] text-muted-foreground">This shows your interests, not your ability. Every skill here can be learned.</p>

        {conf === "low" && (
          <section className="mt-6 rounded-[20px] border border-info/40 bg-info/10 p-5">
            <p className="text-[15px]">You weren't sure about several questions, and that's okay. Try the 2-minute tasks below to discover what you enjoy.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {TYPE_IDS.map((t) => { const T = TYPES[t]; return (
                <button key={t} type="button" onClick={() => setTasterOpen(t)} className="flex min-h-[52px] items-center gap-2 rounded-full border border-border bg-raised px-3 text-[13px] font-semibold">
                  <T.icon className="size-4 shrink-0" style={{ color: T.color }} /> {T.name}{finder.tasters[t] !== undefined ? " ✓" : ""}
                </button>
              ); })}
            </div>
          </section>
        )}

        <section className="mt-8">
          <MonoLabel>— Your top 3 roles</MonoLabel>
          <LayoutGroup>
            <ul className="mt-3 flex flex-col gap-3">
              {top.map((m, i) => {
                const role = roleById(m.id);
                if (!role) return null;
                const st = strongest(role);
                const fits = [primary, secondary].filter((t) => (role.traits[t] ?? 0) >= 0.4).map((t) => TYPES[t].name);
                return (
                  <motion.li key={role.id} layout initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring.smooth, delay: 1.2 + i * 0.5, layout: spring.smooth }}
                    className={cn("rounded-[20px] border bg-surface p-4 edge-highlight", i === 0 ? "border-ember shadow-ember" : "border-border")}>
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                      <Ring value={m.match} delay={1.4 + i * 0.5} color={i === 0 ? "var(--ember-a)" : "var(--success)"} />
                      <div className="min-w-0">
                        <MonoLabel className="text-[10px]">#{i + 1} · {role.level} · {salaryText(role)}</MonoLabel>
                        <p className="mt-1 text-[16px] font-semibold leading-tight">{role.name}</p>
                        <p className="mt-1 text-[13px] text-muted-foreground">{role.plain}</p>
                        <p className="mt-2 text-[12px]" style={{ color: TYPES[st].color }}>{fits.length ? `Fits your ${fits.join(" and ")} side${fits.length > 1 ? "s" : ""}` : `A ${TYPES[st].name} role`}</p>
                      </div>
                      <RoleIcon role={role} size={36} />
                    </div>
                    <button type="button" onClick={() => setTasterOpen(st)} className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-raised px-4 text-[13px] font-semibold">
                      <Sparkles className="size-4" style={{ color: TYPES[st].color }} /> Try it · 2 min{finder.tasters[st] !== undefined ? " · done" : ""}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </LayoutGroup>
        </section>

        <section className="mt-8">
          <MonoLabel>— Choose your roles</MonoLabel>
          <p className="mt-2 text-[14px] text-muted-foreground">We picked a 1st and 2nd for you. Change them if you like.</p>
          <div className="mt-4">
            <RankedSelect items={choices.map((r) => ({ id: r.id, label: r.name, hint: r.plain, leading: <RoleIcon role={r} size={40} /> }))}
              value={roleIds} onChange={setRoleIds} maxSelections={2} minSelections={1} ariaLabel="Your roles" noun="roles"
              rankNote={(r) => (r === 1 ? "Main branch" : r === 2 ? "Side branch" : null)} />
          </div>
          <button type="button" onClick={() => void navigate({ to: "/roles" })} className="mt-3 min-h-[44px] w-full text-[14px] text-muted-foreground underline-offset-4 hover:underline">Browse all roles instead</button>
        </section>

        <div className="mt-8 flex flex-col gap-2">
          <Button className="w-full" disabled={!roleIds.length} icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: afterRoles(roleIds) })}>Continue</Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => void share()} icon={<Share2 className="size-4" />}>Share my result</Button>
            <Button variant="secondary" onClick={() => { retakeFinder(); void navigate({ to: "/quiz/$q", params: { q: "intro" } }); }} icon={<RotateCcw className="size-4" />}>Retake quiz</Button>
          </div>
        </div>
      </div>

      <div className="pointer-events-none fixed -left-[10000px] top-0" aria-hidden>
        <ShareCard ref={shareRef} primary={primary} secondary={secondary} balanced={balanced} topRole={roleById(roleIds[0] ?? top[0]?.id ?? "")?.name ?? ""} />
      </div>
      <TasterOverlay type={taster} onClose={() => setTasterOpen(null)} onFeedback={(t, f) => { setTaster(t, f); toast(f > 0 ? "Noted! We moved it up." : f < 0 ? "Got it. We moved it down." : "Thanks! Nothing changed."); }} />
    </AppFrame>
  );
}
