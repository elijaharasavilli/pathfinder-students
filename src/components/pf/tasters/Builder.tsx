import { motion } from "framer-motion";
import { ArrowRight, Footprints, Play, RotateCw, Star } from "lucide-react";
import { useState } from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

const BLOCKS = [
  { id: "start", label: "When play is tapped", tone: "bg-xp text-background", icon: Play },
  { id: "walk", label: "Walk 3 steps", tone: "bg-info text-background", icon: Footprints },
  { id: "turn", label: "Turn right", tone: "bg-type-design text-background", icon: RotateCw },
  { id: "walk2", label: "Walk 2 steps", tone: "bg-success text-background", icon: ArrowRight },
];
const ORDER = ["start", "walk", "turn", "walk2"];
const SHUFFLED = ["turn", "walk2", "start", "walk"];

/** Snap 4 blocks in order, then watch the character walk to the star. */
export function BuilderTaster({ onDone }: { onDone: () => void }) {
  const [placed, setPlaced] = useState<string[]>([]);
  const [hint, setHint] = useState("");
  const [play, setPlay] = useState(false);
  const tap = (id: string) => {
    if (placed.includes(id)) return;
    const next = [...placed, id];
    setPlaced(next);
    setHint("");
  };
  const run = () => {
    if (placed.join() !== ORDER.join()) { setHint("Almost! The character needs to start first, walk, turn, then walk again. Tap Reset and try again."); return; }
    setPlay(true);
    window.setTimeout(onDone, 2400);
  };
  return (
    <div>
      <p className="text-[15px]">Tap the blocks in order to make the character walk to the star.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {SHUFFLED.map((id) => { const b = BLOCKS.find((x) => x.id === id)!; const used = placed.includes(id); return (
          <motion.button key={id} type="button" whileTap={{ scale: 0.94 }} onClick={() => tap(id)} disabled={used}
            className={cn("inline-flex min-h-[48px] items-center gap-2 rounded-[12px] px-3 text-[14px] font-semibold", b.tone, used && "opacity-25")}>
            <b.icon className="size-4" /> {b.label}
          </motion.button>
        ); })}
      </div>
      <ol className="mt-4 flex flex-col gap-1.5 rounded-[16px] border border-dashed border-border p-3" aria-label="Your program">
        {placed.length === 0 && <li className="text-[13px] text-muted-foreground">Your blocks snap in here</li>}
        {placed.map((id) => { const b = BLOCKS.find((x) => x.id === id)!; return (
          <motion.li key={id} layout initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={spring.bouncy} className={cn("flex items-center gap-2 rounded-[10px] px-3 py-2 text-[14px] font-semibold", b.tone)}>
            <b.icon className="size-4" /> {b.label}
          </motion.li>
        ); })}
      </ol>
      <div className="relative mt-4 h-[120px] rounded-[16px] bg-raised" aria-hidden>
        <Star className="absolute right-[12%] top-3 size-8 fill-xp text-xp" />
        <motion.span className="absolute grid size-9 place-items-center rounded-full bg-ember-gradient text-[18px]"
          initial={false} animate={play ? { left: ["8%", "62%", "62%", "78%"], top: [72, 72, 72, 12] } : { left: "8%", top: 72 }}
          transition={{ duration: 2, times: [0, 0.5, 0.6, 1] }}><span className="size-3 rounded-full bg-background" /></motion.span>
      </div>
      {hint && <p className="mt-3 text-[14px] text-xp">{hint}</p>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => { setPlaced([]); setPlay(false); setHint(""); }} className="min-h-[48px] rounded-full border border-border font-semibold">Reset</button>
        <button type="button" onClick={run} disabled={placed.length < 4 || play} className="min-h-[48px] rounded-full bg-cta font-semibold text-cta-foreground disabled:opacity-50">Play</button>
      </div>
    </div>
  );
}
