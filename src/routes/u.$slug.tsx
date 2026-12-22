import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ExternalLink, Github, Globe, Instagram, Linkedin, Loader2, Youtube } from "lucide-react";
import { useEffect, useState } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { loadPortfolio, validSlug, type PortfolioDoc } from "@/lib/showcase";
import { listContainer, listItem } from "@/lib/motion";

export const Route = createFileRoute("/u/$slug")({
  head: ({ params }) => ({ meta: [{ title: `${params.slug} · PathFinder portfolio` }, { name: "description", content: "Projects, skills and progress — built with PathFinder." }] }),
  component: PortfolioView,
});

const LINK_ICONS = { github: Github, linkedin: Linkedin, youtube: Youtube, instagram: Instagram, website: Globe } as const;

/** Public portfolio page — anyone with the link can view it. */
function PortfolioView() {
  const { slug } = Route.useParams();
  const [p, setP] = useState<PortfolioDoc | null | "loading" | "missing">("loading");
  useEffect(() => {
    if (!validSlug(slug)) { setP("missing"); return; }
    let live = true;
    loadPortfolio(slug).then((d) => live && setP(d ?? "missing")).catch(() => live && setP("missing"));
    return () => { live = false; };
  }, [slug]);

  if (p === "loading") return <main className="grid min-h-dvh place-items-center"><Loader2 className="size-6 animate-spin text-muted-foreground" /></main>;
  if (p === "missing" || p === null) return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div><p className="font-display text-[28px] font-semibold">Portfolio not found</p><p className="mt-2 text-muted-foreground">This page doesn't exist or was made private.</p>
        <Link to="/" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-ember px-6 font-semibold text-background">Discover PathFinder</Link></div>
    </main>
  );
  return (
    <main className="mx-auto min-h-dvh max-w-[760px] px-6 pb-16 pt-14">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <MonoLabel>— Portfolio{p.stage ? ` · ${p.stage}` : ""}</MonoLabel>
        <h1 className="mt-3 font-display text-[clamp(40px,10vw,72px)] font-semibold leading-[0.95] tracking-[-0.03em]">{p.name}</h1>
        {p.headline && <p className="mt-3 text-[20px] text-ember-gradient font-semibold">Aspiring {p.headline}</p>}
        {p.bio && <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">{p.bio}</p>}
        {Object.keys(p.links).length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {(Object.entries(p.links) as [keyof typeof LINK_ICONS, string][]).map(([k, href]) => {
              const Icon = LINK_ICONS[k];
              return <a key={k} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[14px] capitalize"><Icon className="size-4" />{k}</a>;
            })}
          </div>
        )}
      </motion.div>

      {p.stats && (
        <div className="mt-10 grid grid-cols-3 gap-3">
          {[["Days learned", p.stats.days], ["XP", p.stats.xp], ["Badges", p.stats.badges]].map(([l, v]) => (
            <div key={l as string} className="rounded-[18px] border border-border bg-surface p-4"><p className="font-mono text-[28px] font-semibold tabular-nums">{v as number}</p><p className="text-[12px] text-muted-foreground">{l as string}</p></div>
          ))}
        </div>
      )}

      {p.projects.length > 0 && (
        <section className="mt-10"><MonoLabel>— Projects</MonoLabel>
          <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-3 grid gap-3">
            {p.projects.map((x) => (
              <motion.li key={x.name} variants={listItem} className="rounded-[18px] border border-border bg-surface p-5">
                <p className="text-[18px] font-semibold">{x.name}</p>
                {x.summary && <p className="mt-1 text-[14.5px] text-muted-foreground">{x.summary}</p>}
                {x.languages.length > 0 && <p className="mt-2 font-mono text-[12px] text-muted-foreground">{x.languages.join(" · ")}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {x.demo && <a href={x.demo} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ember px-4 text-[13px] font-semibold text-background">Live demo<ExternalLink className="size-3.5" /></a>}
                  {x.url && <a href={x.url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border px-4 text-[13px]"><Github className="size-3.5" />Code</a>}
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </section>
      )}

      {p.skills.length > 0 && (
        <section className="mt-10"><MonoLabel>— Skills</MonoLabel>
          <div className="mt-3 flex flex-wrap gap-2">{p.skills.map((s) => <span key={s} className="rounded-full border border-border bg-surface px-3 py-1.5 text-[13.5px]">{s}</span>)}</div>
        </section>
      )}
      {p.badges.length > 0 && (
        <section className="mt-10"><MonoLabel>— Badges</MonoLabel>
          <div className="mt-3 flex flex-wrap gap-2">{p.badges.map((b) => <span key={b} className="rounded-full bg-xp/15 px-3 py-1.5 text-[13px] text-xp">{b}</span>)}</div>
        </section>
      )}
      <p className="mt-14 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Built with <Link to="/" className="text-ember">PathFinder</Link></p>
    </main>
  );
}
