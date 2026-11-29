import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";
import { Card, CareerScreen } from "@/components/pf/CareerBits";
import { useApp } from "@/context/app-store";
import { milestoneSetFor } from "@/data/milestones";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/milestones")({
  head: () => pageHead("Milestones", "Celebrate real-world wins on your creator or freelance path."),
  component: MilestonesPage,
});

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

function MilestonesPage() {
  const { displayRoleIds, career, updateCareer } = useApp();
  const set = milestoneSetFor(displayRoleIds);
  const [cheer, setCheer] = useState<string | null>(null);
  if (!set) return <CareerScreen label="— Milestones" title={["Milestones"]} intro="Milestones are for creator and freelance paths. Your path uses the Job checklist instead."><span /></CareerScreen>;
  const done = set.items.filter((m) => career.milestones[m.id]).length;
  const toggle = (id: string) => {
    const on = !career.milestones[id];
    updateCareer((c) => { const m = { ...c.milestones }; if (on) m[id] = today(); else delete m[id]; return { ...c, milestones: m }; });
    if (on) { setCheer(id); setTimeout(() => setCheer(null), 1600); }
  };
  return (
    <CareerScreen label={`— ${set.title} · ${done} / ${set.items.length}`} title={["Real wins,", "out in the world."]} intro="Tick a milestone when it happens. Small wins add up — celebrate every one.">
      <ul className="mt-6 flex flex-col gap-3">
        {set.items.map((m, i) => {
          const at = career.milestones[m.id];
          return (
            <li key={m.id}>
              <Card className={cn("relative overflow-hidden", at && "border-success/40")}>
                <button type="button" onClick={() => toggle(m.id)} aria-pressed={!!at} className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-left">
                  <span className={cn("grid size-9 place-items-center rounded-full border font-mono text-[13px]", at ? "border-success bg-success text-background" : "border-border text-muted-foreground")}>{at ? <Check className="size-4" /> : i + 1}</span>
                  <span className="min-w-0"><span className="block text-[15.5px] font-semibold">{m.title}</span><span className="block text-[13px] text-muted-foreground">{at ? `Reached ${new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : m.hint}</span></span>
                </button>
                <AnimatePresence>
                  {cheer === m.id && (
                    <motion.img src="/bunny/jump.webp" alt="" width={64} height={64} className="pointer-events-none absolute right-3 top-1 size-16"
                      initial={{ y: 30, opacity: 0 }} animate={{ y: [30, -8, 0], opacity: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: "easeOut" }} />
                  )}
                </AnimatePresence>
              </Card>
            </li>
          );
        })}
      </ul>
    </CareerScreen>
  );
}
