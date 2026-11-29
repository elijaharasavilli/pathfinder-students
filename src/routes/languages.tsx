import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useMemo } from "react";
import { AppFrame } from "@/components/pf/AppFrame";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { RankedSelect } from "@/components/pf/RankedSelect";
import { RevealText } from "@/components/pf/RevealText";
import { ScreenTop } from "@/components/pf/ScreenTop";
import { useApp } from "@/context/app-store";
import { PROGRAMMING_LANGUAGES } from "@/data/programmingLanguages";
import { roleById } from "@/data/roles";
import { listContainer, listItem, press, vibrate } from "@/lib/motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/languages")({
  head: () => ({
    meta: [
      { title: "Programming languages — PathFinder" },
      { name: "description", content: "Tell us what you know and what you want to learn with." },
      { property: "og:title", content: "Programming languages — PathFinder" },
      { property: "og:description", content: "Tell us what you know and what you want to learn with." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Languages,
});

function Languages() {
  const { roleIds, preferences, setPref } = useApp();
  const navigate = useNavigate();
  const recommended = useMemo(() => [...new Set(roleIds.flatMap((id) => roleById(id)?.languages ?? []))], [roleIds]);
  const known = preferences.knownLanguages;
  const ordered = useMemo(
    () => [...PROGRAMMING_LANGUAGES].sort((x, y) => (recommended.includes(y.id) ? 1 : 0) - (recommended.includes(x.id) ? 1 : 0) || recommended.indexOf(x.id) - recommended.indexOf(y.id)),
    [recommended],
  );

  return (
    <AppFrame>
      <ScreenTop label="— Languages" />
      <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
        <RevealText lines={["Your coding", "languages."]} className="display-hero text-[48px]" />
        <p className="mt-3 text-[15px] text-muted-foreground">What you know, and what you want your plan taught in.</p>

        <MonoLabel className="mt-9 block">— Languages I already know</MonoLabel>
        <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Languages I already know">
          {PROGRAMMING_LANGUAGES.map((l) => {
            const on = known.includes(l.id);
            return (
              <motion.button key={l.id} variants={listItem} type="button" role="checkbox" aria-checked={on} whileTap={press}
                onClick={() => { vibrate(6); setPref("knownLanguages", on ? known.filter((x) => x !== l.id) : [...known, l.id]); }}
                className={cn("inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors", on ? "border-success/60 bg-success/10" : "border-border bg-surface")}>
                <span className={cn("grid size-4 place-items-center rounded-[5px] border", on ? "border-success bg-success text-background" : "border-foreground/25")}>{on && <Check className="size-3" strokeWidth={3} />}</span>
                {l.label}
              </motion.button>
            );
          })}
        </motion.div>

        <MonoLabel className="mt-10 block">— Languages I want to learn with</MonoLabel>
        <div className="mt-3">
          <RankedSelect
            ariaLabel="Languages I want to learn with" noun="languages" maxSelections={2} columns={2} pinSelected={false}
            helper="Tap in order of preference"
            value={preferences.learnLanguages} onChange={(v) => setPref("learnLanguages", v)}
            items={ordered.map((l) => ({
              id: l.id, label: l.label,
              tags: (recommended.includes(l.id) || known.includes(l.id)) ? (
                <span className="mt-1 flex flex-wrap gap-1">
                  {recommended.includes(l.id) && <span className="rounded-full bg-ember/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ember">Recommended</span>}
                  {known.includes(l.id) && <span className="rounded-full bg-success/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-success">Known</span>}
                </span>
              ) : undefined,
            })).map(({ tags, ...rest }) => (tags ? { ...rest, tags } : rest))}
          />
        </div>

        <div className="mt-auto pt-10">
          <Button className="w-full" disabled={!preferences.learnLanguages.length} icon={<ArrowRight className="size-4" />} onClick={() => void navigate({ to: "/days" })}>Continue</Button>
        </div>
      </div>
    </AppFrame>
  );
}
