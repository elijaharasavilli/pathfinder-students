import { useState } from "react";
import { cn } from "@/lib/utils";

const PARTS = [
  { id: "sender", text: "From: +91 98XX-PRIZE-000", warn: true, why: "Strange sender: real companies don't use numbers like this." },
  { id: "hello", text: "Dear customer,", warn: false },
  { id: "won", text: "Congratulations! You won ₹50,000 in our lucky draw.", warn: false },
  { id: "urgent", text: "Claim in the next 10 minutes or it's gone!", warn: true, why: "Urgent pressure: scammers rush you so you don't think." },
  { id: "link", text: "bit.ly/fr3e-pr1ze-claim", warn: true, why: "Odd link: a short, misspelled link can hide a fake website." },
  { id: "bye", text: "Thank you.", warn: false },
];

/** Tap the 3 warning signs in a fake prize message. */
export function GuardianTaster({ onDone }: { onDone: () => void }) {
  const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const tap = (id: string) => {
    const p = PARTS.find((x) => x.id === id)!;
    if (!p.warn) { setMsg("That part looks normal. Keep looking."); return; }
    if (found.includes(id)) return;
    const next = [...found, id];
    setFound(next);
    setMsg(p.why ?? "");
    if (next.length === 3) window.setTimeout(onDone, 1400);
  };
  return (
    <div>
      <p className="text-[15px]">Tap the 3 warning signs. <span className="font-mono text-[12px] text-muted-foreground">{found.length}/3 found</span></p>
      <div className="mt-4 rounded-[18px] rounded-tl-[4px] bg-raised p-4">
        {PARTS.map((p) => (
          <button key={p.id} type="button" onClick={() => tap(p.id)}
            className={cn("block w-full rounded-[8px] px-1.5 py-1 text-left text-[15px] transition-colors", found.includes(p.id) ? "bg-success/20 text-success ring-1 ring-success" : "hover:bg-foreground/5", p.id === "link" && !found.includes(p.id) && "text-info underline")}>
            {p.text}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-[14px] text-muted-foreground">{msg}</p>}
    </div>
  );
}
