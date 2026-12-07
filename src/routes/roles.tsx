import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { RankHeader, SwapPill, useRanked } from "@/components/pf/RankedSelect";
import { RevealText } from "@/components/pf/RevealText";
import { OverlapRing, RoleCard, RoleIcon } from "@/components/pf/RoleBits";
import { RoleDetailSheet } from "@/components/pf/RoleDetailSheet";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { OPEN_CATEGORIES, ROLE_CATEGORIES, ROLE_LEVELS, ROLES, roleById } from "@/data/roles";
import { afterRoles, trackOf } from "@/lib/flow";
import { myMatches } from "@/lib/matches";
import { listContainer, spring } from "@/lib/motion";
import { skillOverlap } from "@/lib/plan";
import { placeAt } from "@/lib/ranked";
import { cn } from "@/lib/utils";

type Search = { q?: string; cat?: string; match?: boolean };

export const Route = createFileRoute("/roles")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["cat"] === "string" && s["cat"] ? { cat: s["cat"] } : {}),
    ...(s["match"] === true || s["match"] === "true" ? { match: true } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Choose your roles — PathFinder" },
      { name: "description", content: "Browse 28 CSE career roles and rank your 1st and 2nd choice." },
      { property: "og:title", content: "Choose your roles — PathFinder" },
      { property: "og:description", content: "Browse 28 CSE career roles and rank your 1st and 2nd choice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RolesPage,
});

function RolesPage() {
  const search = Route.useSearch();
  const nav = Route.useNavigate();
  const navigate = useNavigate();
  const { roleIds, setRoleIds, preferences, answers, finder } = useApp();
  // Students outside B.Tech see the new, open-to-everyone paths first.
  const openTrack = trackOf(answers.year) === "open";
  const cats = openTrack ? [...OPEN_CATEGORIES, ...ROLE_CATEGORIES.filter((c) => !OPEN_CATEGORIES.includes(c))] : ROLE_CATEGORIES;
  const [detail, setDetail] = useState<string | null>(null);
  const r = useRanked({ value: roleIds, onChange: setRoleIds, max: 2, noun: "roles", labelOf: (id) => roleById(id)?.name ?? id });
  const q = (search.q ?? "").toLowerCase();
  const cat = search.cat ?? "All";
  const setSearch = (patch: Partial<Search>) =>
    void nav({ to: ".", replace: true, search: (prev) => {
      const next: Search = { ...prev, ...patch };
      if (!next.q) delete next.q;
      if (!next.cat || next.cat === "All") delete next.cat;
      if (!next.match) delete next.match;
      return next;
    } });

  const matches = useMemo(() => myMatches({ finder: finder.history.at(-1) ?? null, comfort: preferences.codeComfort, openTrack }), [finder.history, preferences.codeComfort, openTrack]);
  const filtered = useMemo(
    () => ROLES.filter((x) =>
      (cat === "All" || x.category === cat) &&
      (!search.match || !matches || matches.ids.has(x.id)) &&
      (!q || `${x.name} ${x.description} ${x.category}`.toLowerCase().includes(q)))
      .sort((a, b) => (openTrack ? Number(OPEN_CATEGORIES.includes(b.category)) - Number(OPEN_CATEGORIES.includes(a.category)) : 0)),
    [cat, q, search.match, matches, openTrack],
  );
  const chosen = roleIds.map((id) => roleById(id)).filter((x) => !!x);
  const overlap = chosen[0] && chosen[1] ? skillOverlap(chosen[0], chosen[1]) : 0;
  const detailRole = detail ? roleById(detail) ?? null : null;

  return (
    <AppFrame>
      <ScreenTop label="— Step 07 · Roles" />
      <div className="flex flex-1 flex-col px-6 pb-40 pt-8">
        <RevealText lines={["Choose your", "roles."]} className="display-hero text-[56px]" lineClassName={(i) => (i === 1 ? "text-ember-gradient" : "")} />
        <p className="mt-3 text-[15px] text-muted-foreground">Pick your 1st choice. Add a 2nd if you're curious. You can switch anytime.</p>

        <label className="mt-7 flex min-h-[52px] items-center gap-3 rounded-full border border-border bg-surface px-5 edge-highlight focus-within:border-ember">
          <Search className="size-4 text-muted-foreground" />
          <input value={search.q ?? ""} onChange={(e) => setSearch({ q: e.target.value })} placeholder="Search roles" aria-label="Search roles"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-hidden placeholder:text-muted-foreground" />
        </label>

        {roleIds.length === 0 && finder.history.length === 0 && (
          <div className="mb-4 rounded-[18px] border border-ember/40 bg-surface p-4">
            <p className="text-[15px] font-semibold">New here? Not sure which role fits you?</p>
            <p className="mt-1 text-[13.5px] text-muted-foreground">Take the 2-minute role finder, or tap the ⓘ on any role to see what it really involves before choosing.</p>
            <Link to="/quiz/$q" params={{ q: "1" }} className="mt-3 inline-flex min-h-11 items-center rounded-full bg-ember px-4 text-[14px] font-semibold text-background">Take the role finder →</Link>
          </div>
        )}
        <CategoryChips value={cat} onChange={(c) => setSearch({ cat: c })} cats={cats} />

        <div className="mt-4 flex flex-col items-start gap-3">
          <button type="button" role="switch" aria-checked={!!search.match} onClick={() => setSearch({ match: !search.match })}
            className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full border border-border px-4 text-[13px] font-semibold">
            <SlidersHorizontal className="size-4" /> My matches
            <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", search.match ? "bg-success" : "bg-foreground/15")}>
              <motion.span layout transition={spring.snappy} className={cn("absolute top-0.5 size-4 rounded-full bg-foreground", search.match ? "right-0.5" : "left-0.5")} />
            </span>
          </button>
          <RankHeader count={roleIds.length} max={2} />
        </div>
        {search.match && (matches ? (
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-success">— {matches.ids.size} roles match you · {matches.reason}</p>
        ) : (
          <p className="mt-2 text-[13px] text-muted-foreground">
            We don't know enough about you yet to pick matches. <Link to="/quiz/$q" params={{ q: "1" }} className="font-semibold text-ember">Take the 2-minute role finder →</Link>
          </p>
        ))}

        <motion.div animate={r.controls}>
          {ROLE_LEVELS.map((lv) => {
            const list = filtered.filter((x) => x.level === lv);
            if (!list.length) return null;
            return (
              <section key={lv} className="mt-8">
                <MonoLabel>— {lv}</MonoLabel>
                <motion.div layout variants={listContainer} initial="hidden" animate="show" className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                  <AnimatePresence mode="popLayout">
                    {list.map((role) => (
                      <RoleCard key={role.id} role={role} rank={r.rank(role.id)} dim={r.atMax && !r.rank(role.id)} hidden={detail === role.id}
                        onToggle={() => r.toggle(role.id)} onInfo={() => setDetail(role.id)} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            );
          })}
          {!filtered.length && <p className="mt-12 text-center text-muted-foreground">No roles match. Try another search.</p>}
        </motion.div>
        <span className="sr-only" aria-live="polite">{r.announce}</span>
      </div>

      <AnimatePresence>
        {chosen.length > 0 && (
          <motion.div initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "110%" }} transition={spring.smooth}
            className="pf-fixed fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] px-4 pb-4">
            <div className="rounded-[24px] border border-border bg-raised p-3 edge-highlight shadow-ember">
              <div className="flex items-center gap-3 px-1 pb-3">
                <LayoutGroup id="bar">
                  <div className="flex -space-x-2">
                    {chosen.map((c, i) => (
                      <motion.div key={c.id} layout transition={spring.bouncy} className={cn("rounded-[16px] border-2", i === 0 ? "border-ember" : "border-xp")}>
                        <RoleIcon role={c} size={40} />
                      </motion.div>
                    ))}
                  </div>
                </LayoutGroup>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold">{chosen[0]?.name}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{chosen[1] ? `+ ${chosen[1].name}` : "Add a 2nd if you're curious"}</p>
                </div>
                {chosen.length === 2 && (
                  <div className="flex items-center gap-2">
                    <SwapPill show onSwap={r.swap} />
                    <div className="flex flex-col items-center" title={`${overlap}% skills overlap`}>
                      <OverlapRing value={overlap} />
                    </div>
                  </div>
                )}
              </div>
              {chosen.length === 2 && <p className="mono-label px-1 pb-2 text-[10px] text-xp">{overlap}% skills overlap</p>}
              <Button className="w-full" icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: afterRoles(roleIds) })}>Continue</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <RoleDetailSheet
        role={detailRole} rank={detail ? r.rank(detail) : 0}
        knownSkillIds={preferences.knownSkills.map((k) => k.id)}
        onClose={() => setDetail(null)}
        onSetRank={(rank) => { if (detail) setRoleIds(placeAt(roleIds, detail, rank, 2)); setDetail(null); }}
      />
    </AppFrame>
  );
}

function CategoryChips({ value, onChange, cats = ROLE_CATEGORIES }: { value: string; onChange: (c: string) => void; cats?: readonly string[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [value]);
  return (
    <div className="relative -mx-6 mt-4">
      <div ref={scroller} className="snap-x snap-mandatory overflow-x-auto scroll-px-6 px-6 pr-14 [scrollbar-width:none]">
        <LayoutGroup id="cats">
          <div className="flex w-max gap-1.5" role="tablist" aria-label="Category">
            {["All", ...cats].map((c) => (
              <button key={c} type="button" role="tab" aria-selected={value === c} onClick={() => onChange(c)}
                className={cn("relative min-h-[40px] snap-start whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition-colors", value === c ? "text-cta-foreground" : "text-muted-foreground hover:text-foreground")}>
                {value === c && <motion.span layoutId="cat-indicator" className="absolute inset-0 rounded-full bg-ember-gradient" transition={spring.smooth} />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-linear-to-l from-background to-transparent" aria-hidden />
    </div>
  );
}
