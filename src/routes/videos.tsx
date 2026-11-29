import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Check, Search } from "lucide-react";
import { useMemo } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { SaveToggle, SearchButton } from "@/components/pf/LearnBits";
import { RevealText } from "@/components/pf/RevealText";
import { TabScreen } from "@/components/pf/TabScreen";
import { useApp } from "@/context/app-store";
import { VIDEO_LANGUAGES, videoLanguageById } from "@/data/languages";
import { roleById } from "@/data/roles";
import { topicById, type Topic } from "@/data/topics";
import { useVideoSlots } from "@/lib/videoStore";
import { listItem, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { youtubeSearchUrl, youtubeThumb, youtubeWatch } from "@/lib/youtube";

type S = { lang?: string; role?: string; q?: string; saved?: boolean };
export const Route = createFileRoute("/videos")({
  validateSearch: (s: Record<string, unknown>): S => {
    const o: S = {};
    if (typeof s["lang"] === "string") o.lang = s["lang"];
    if (typeof s["role"] === "string") o.role = s["role"];
    if (typeof s["q"] === "string" && s["q"]) o.q = s["q"];
    if (s["saved"] === true || s["saved"] === "true") o.saved = true;
    return o;
  },
  head: () => ({
    meta: [
      { title: "Videos — PathFinder" },
      { name: "description", content: "Videos for every topic in your plan, in your languages." },
      { property: "og:title", content: "Videos — PathFinder" },
      { property: "og:description", content: "Videos for every topic in your plan, in your languages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VideosPage,
});

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("relative min-h-[40px] shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold", on ? "border-transparent text-cta-foreground" : "border-border text-muted-foreground")}>
      {on && <span className="absolute inset-0 rounded-full bg-ember-gradient" />}
      <span className="relative">{children}</span>
    </button>
  );
}

function VideosPage() {
  const { plan, preferences, displayRoleIds, learn, markWatched } = useApp();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (p: { [K in keyof S]?: S[K] | undefined }) => void navigate({ to: ".", search: (prev) => {
    const n: Record<string, unknown> = { ...prev, ...p };
    for (const k of Object.keys(n)) if (n[k] === undefined || n[k] === false || n[k] === "") delete n[k];
    return n as S;
  }, replace: true });

  const ranked = preferences.videoLanguages.length ? preferences.videoLanguages : ["en"];
  const langs = [...ranked, ...VIDEO_LANGUAGES.map((l) => l.id).filter((id) => !ranked.includes(id))];
  const lang = search.lang && langs.includes(search.lang) ? search.lang : langs[0]!;
  const langLabel = videoLanguageById(lang)?.label;

  const items = useMemo(() => {
    const seen = new Set<string>();
    const out: { topic: Topic; roleId: string; day: number }[] = [];
    for (const d of plan) for (const id of d.kind === "learn" ? d.topicIds : []) {
      const t = topicById(id);
      if (t && !seen.has(id)) { seen.add(id); out.push({ topic: t, roleId: d.roleId, day: d.n }); }
    }
    const q = (search.q ?? "").toLowerCase();
    return out.filter((x) => (!search.role || x.roleId === search.role) && (!search.saved || learn.saved.includes(x.topic.id)) && (!q || x.topic.title.toLowerCase().includes(q)));
  }, [plan, search.role, search.saved, search.q, learn.saved]);
  const videoSlots = useVideoSlots();
  const curated = items.filter((x) => { const s = videoSlots(x.topic.id, lang); return s.main || s.backup; });

  return (
    <TabScreen>
      <MonoLabel>— Videos · {langLabel}</MonoLabel>
      <RevealText lines={["Learn in", "your language."]} className="display-hero mt-3 text-[46px]" lineClassName={(i) => (i === 1 ? "text-ember-gradient" : "")} />

      <label className="mt-6 flex min-h-[52px] items-center gap-3 rounded-full border border-border bg-surface px-5 edge-highlight focus-within:border-ember">
        <Search className="size-4 text-muted-foreground" />
        <input value={search.q ?? ""} onChange={(e) => set({ q: e.target.value })} placeholder="Search topics" aria-label="Search topics" className="min-w-0 flex-1 bg-transparent text-[15px] outline-hidden placeholder:text-muted-foreground" />
      </label>

      <LayoutGroup id="vid-lang">
        <div className="-mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none]" role="group" aria-label="Language">
          {langs.map((id, i) => (
            <button key={id} type="button" aria-pressed={lang === id} onClick={() => set({ lang: id })}
              className={cn("relative min-h-[40px] shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold", lang === id ? "border-transparent text-cta-foreground" : "border-border text-muted-foreground")}>
              {lang === id && <motion.span layoutId="vid-lang-pill" className="absolute inset-0 rounded-full bg-ember-gradient" transition={spring.smooth} />}
              <span className="relative">{i < ranked.length ? `${i + 1} · ` : ""}{videoLanguageById(id)?.label}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>
      <div className="-mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none]" role="group" aria-label="Role">
        <Chip on={!search.role} onClick={() => set({ role: undefined })}>All roles</Chip>
        {displayRoleIds.slice(0, 2).map((id) => <Chip key={id} on={search.role === id} onClick={() => set({ role: id })}>{roleById(id)?.name}</Chip>)}
        <Chip on={!!search.saved} onClick={() => set({ saved: !search.saved })}>Saved</Chip>
      </div>

      {curated.length ? (
        <section className="mt-6 flex flex-col gap-3">
          {curated.map(({ topic }) => {
            const s = videoSlots(topic.id, lang);
            const v = (s.main ?? s.backup)!;
            return (
              <a key={topic.id} href={youtubeWatch(v.youtubeId)} target="_blank" rel="noreferrer" onClick={() => markWatched(topic.id)} className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 rounded-[20px] border border-border bg-surface p-2 edge-highlight">
                <img src={youtubeThumb(v.youtubeId)} alt="" loading="lazy" className="aspect-video w-full rounded-[14px] object-cover" />
                <span className="min-w-0 py-1"><span className="line-clamp-2 text-[14px] font-semibold">{v.title}</span><span className="text-[12px] text-muted-foreground">{v.channel}</span></span>
              </a>
            );
          })}
        </section>
      ) : (
        <section className="mt-6 rounded-[24px] border border-dashed border-border bg-surface/60 p-5">
          <MonoLabel>— Curating</MonoLabel>
          <p className="mt-2 font-display text-[22px] font-semibold leading-[1.05] tracking-[-0.02em]">Hand-picked {langLabel} videos are on the way.</p>
          <p className="mt-2 text-[14px] text-muted-foreground">Meanwhile, every topic below opens YouTube's most-watched results.</p>
        </section>
      )}

      <section className="mt-6">
        <MonoLabel>— {items.length} topics in your plan</MonoLabel>
        <ul className="mt-3 flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {items.map(({ topic, roleId, day }) => {
              const watched = learn.watched.includes(topic.id);
              return (
                <motion.li key={topic.id} layout variants={listItem} initial="hidden" animate="show" exit={{ opacity: 0 }}
                  className="rounded-[20px] border border-border bg-surface p-4 edge-highlight">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <MonoLabel>Day {day} · {topic.minutes} min{watched ? " · watched" : ""}</MonoLabel>
                      <p className="mt-1 text-[15px] font-semibold leading-snug">{watched && <Check className="mr-1 inline size-4 text-success" />}{topic.title}</p>
                    </div>
                    <SaveToggle topicId={topic.id} />
                  </div>
                  <div className="mt-3 flex flex-col" onClickCapture={() => markWatched(topic.id)}>
                    <SearchButton href={youtubeSearchUrl(topic.title, roleById(roleId)?.name, langLabel)} secondary>Search on YouTube · {langLabel}</SearchButton>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {!items.length && <p className="mt-4 text-[14px] text-muted-foreground">No topics match.</p>}
      </section>
    </TabScreen>
  );
}
