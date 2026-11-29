import { useState } from "react";
import { cn } from "@/lib/utils";

/** Pick the easier-to-read poster, then tune spacing and colour until it feels right. */
export function DesignerTaster({ onDone }: { onDone: () => void }) {
  const [pick, setPick] = useState<"a" | "b" | null>(null);
  const [space, setSpace] = useState(6);
  const [hue, setHue] = useState(20);
  return (
    <div>
      <p className="text-[15px]">Which poster is easier to read?</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setPick("a")} aria-pressed={pick === "a"} className={cn("rounded-[14px] border-2 p-2 text-left", pick === "a" ? "border-ember" : "border-border")}>
          <div className="aspect-[3/4] rounded-[10px] bg-[#ffef5a] p-2 text-[#ff3df0]">
            <p className="text-[9px] font-bold leading-tight">BIG SALE BIG SALE come to our shop on saturday for amazing offers on everything!!!</p>
            <p className="mt-1 text-[7px]">10am-6pm · main road · all welcome · free gifts · music</p>
          </div>
          <span className="mt-1 block text-center text-[13px] font-semibold">A</span>
        </button>
        <button type="button" onClick={() => setPick("b")} aria-pressed={pick === "b"} className={cn("rounded-[14px] border-2 p-2 text-left", pick === "b" ? "border-ember" : "border-border")}>
          <div className="flex aspect-[3/4] flex-col justify-between rounded-[10px] bg-[#151618] p-3 text-[#f4f2ee]">
            <p className="text-[16px] font-bold leading-none">Big Sale</p>
            <p className="text-[9px] opacity-70">Saturday · 10am–6pm<br />Main Road</p>
          </div>
          <span className="mt-1 block text-center text-[13px] font-semibold">B</span>
        </button>
      </div>
      {pick && (
        <p className="mt-3 text-[14px] text-muted-foreground">{pick === "b" ? "Yes! Fewer words, one big title and calm colours make B easy to read." : "Look again: A has many words and loud colours. B is calmer and clearer."}</p>
      )}
      {pick === "b" && (
        <>
          <p className="mt-4 text-[15px]">Now make it yours. Move the sliders until it feels right.</p>
          <div className="mt-3 rounded-[14px] p-4" style={{ background: `hsl(${hue} 70% 14%)` }}>
            <p className="text-[22px] font-bold" style={{ color: `hsl(${hue} 90% 70%)` }}>Big Sale</p>
            <p className="text-[13px] text-foreground/80" style={{ marginTop: space * 2 }}>Saturday · 10am–6pm</p>
            <p className="text-[13px] text-foreground/80" style={{ marginTop: space }}>Main Road</p>
          </div>
          <label className="mt-3 block text-[13px]">Spacing<input type="range" min={0} max={16} value={space} onChange={(e) => setSpace(Number(e.target.value))} className="mt-1 w-full accent-[var(--ember-a)]" /></label>
          <label className="mt-2 block text-[13px]">Colour<input type="range" min={0} max={360} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="mt-1 w-full accent-[var(--ember-a)]" /></label>
          <button type="button" onClick={onDone} className="mt-4 min-h-[48px] w-full rounded-full bg-cta font-semibold text-cta-foreground">Looks good</button>
        </>
      )}
    </div>
  );
}
