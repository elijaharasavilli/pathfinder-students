import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useMemo } from "react";
import { MonoLabel } from "@/components/pf/Bits";
import { SaveToggle, TopicVideos } from "@/components/pf/LearnBits";
import { TabScreen } from "@/components/pf/TabScreen";
import { useApp } from "@/context/app-store";
import { roleById } from "@/data/roles";
import { topicById, type Topic } from "@/data/topics";
import { listItem } from "@/lib/motion";
import { cn } from "@/lib/utils";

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
  const { plan, displayRoleIds, learn, markWatched } = useApp();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (p: { [K in keyof S]?: S[K] | undefined }) => void navigate({ to: ".", search: (prev) => {
    const n: Record<string, unknown> = { ...prev, ...p };
    for (const k of Object.keys(n)) if (n[k] === undefined || n[k] === false || n[k] === "") delete n[k];
    return n as S;
  }, replace: true });

  const today = Math.min(learn.doneCount + 1, Math.max(plan.length, 1));
  /** Your plan, day by day, in order. Only your topics, never random featured ones. */
  const days = useMemo(() => {
    const q = (search.q ?? "").toLowerCase();
    return plan.flatMap((d) => (d.kind === "learn" ? d.topicIds.map((id) => ({ topic: topicById(id), roleId: d.roleId, day: d.n })) : []))
      .filter((x): x is { topic: Topic; roleId: string; day: number } => !!x.topic)
      .filter((x) => (!search.role || x.roleId === search.role) && (!search.saved || learn.saved.includes(x.topic.id)) && (!q || x.topic.title.toLowerCase().includes(q)));
  }, [plan, search.role, search.saved, search.q, learn.saved]);
  const roleOptions = displayRoleIds.map((id) => roleById(id)).filter((r): r is NonNullable<ReturnType<typeof roleById>> => !!r);

  return (
    <TabScreen>
      <header className="px-6 pt-10">
        <MonoLabel>— Videos</MonoLabel>
        <h1 className="display-hero mt-3 text-[40px]">Your plan, <span className="text-ember-gradient">day by day.</span></h1>
        <p className="mt-3 text-[14px] text-muted-foreground">Each day shows its videos in your languages. Watch today's, then move on. No random picks.</p>
      </header>

      <div className="mt-6 px-6">
        <input value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} placeholder="Search your topics" aria-label="Search your topics"
          className="min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60" />
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <Chip on={!search.role} onClick={() => set({ role: undefined })}>All roles</Chip>
          {roleOptions.map((r) => <Chip key={r.id} on={search.role === r.id} onClick={() => set({ role: r.id })}>{r.name}</Chip>)}
          <Chip on={!!search.saved} onClick={() => set({ saved: !search.saved || undefined })}>Saved only</Chip>
        </div>
      </div>

      <section className="mt-6 px-6">
        <MonoLabel>— {days.length} topics · plan order</MonoLabel>
        <ol className="mt-3 flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {days.map(({ topic, roleId, day }) => {
              const watched = learn.watched.includes(topic.id);
              const isToday = day === today;
              const locked = day > today;
              return (
                <motion.li key={`${day}-${topic.id}`} layout variants={listItem} initial="hidden" animate="show" exit={{ opacity: 0 }}
                  className={cn("rounded-[20px] border bg-surface p-4 edge-highlight", isToday ? "border-ember/60" : "border-border", locked && "opacity-60")}>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <MonoLabel>Day {day} · {topic.minutes} min{isToday ? " · today" : ""}{watched ? " · watched" : ""}</MonoLabel>
                      <p className="mt-1 text-[15px] font-semibold leading-snug">{watched && <Check className="mr-1 inline size-4 text-success" />}{topic.title}</p>
                    </div>
                    <SaveToggle topicId={topic.id} />
                  </div>
                  {locked ? (
                    <p className="mt-3 text-[13px] text-muted-foreground">Opens on Day {day}. Finish the days before it first.</p>
                  ) : (
                    <div className="mt-3" onClickCapture={() => markWatched(topic.id)}>
                      <TopicVideos topicId={topic.id} title={topic.title} roleName={roleById(roleId)?.name} />
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
        {!days.length && <p className="mt-4 text-[14px] text-muted-foreground">No topics match.</p>}
      </section>
    </TabScreen>
  );
}
