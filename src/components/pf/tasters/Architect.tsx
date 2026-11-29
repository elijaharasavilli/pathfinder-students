import { motion } from "framer-motion";
import { Cloud, Database, Server, Smartphone } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NODES = [
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "internet", label: "Internet", icon: Cloud },
  { id: "server", label: "Server", icon: Server },
  { id: "backup", label: "Backup", icon: Database },
];
const SHOWN = ["server", "phone", "backup", "internet"];

/** Connect Phone → Internet → Server → Backup by tapping in order. */
export function ArchitectTaster({ onDone }: { onDone: () => void }) {
  const [chain, setChain] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const tap = (id: string) => {
    if (chain.includes(id)) return;
    const want = NODES[chain.length]!.id;
    if (id !== want) { setMsg(chain.length === 0 ? "Start where a photo begins its journey: in your hand." : `Where does the message go after ${NODES[chain.length - 1]!.label}?`); return; }
    const next = [...chain, id];
    setChain(next);
    setMsg("");
    if (next.length === 4) { setMsg("Connected! Your photo travels from phone to server, and a backup keeps a safe copy."); window.setTimeout(onDone, 1600); }
  };
  return (
    <div>
      <p className="text-[15px]">You send a photo to a friend. Tap the parts in the order the photo travels.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {SHOWN.map((id) => { const n = NODES.find((x) => x.id === id)!; const at = chain.indexOf(id); return (
          <motion.button key={id} type="button" whileTap={{ scale: 0.95 }} onClick={() => tap(id)}
            className={cn("relative flex min-h-[80px] flex-col items-center justify-center gap-1 rounded-[16px] border", at >= 0 ? "border-info bg-info/10" : "border-border bg-raised")}>
            <n.icon className="size-6" /> <span className="text-[14px] font-semibold">{n.label}</span>
            {at >= 0 && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-info font-mono text-[12px] font-bold text-background">{at + 1}</span>}
          </motion.button>
        ); })}
      </div>
      <p className="mt-3 font-mono text-[12px] text-info">{chain.map((id) => NODES.find((x) => x.id === id)!.label).join(" → ") || "—"}</p>
      {msg && <p className="mt-2 text-[14px] text-muted-foreground">{msg}</p>}
    </div>
  );
}
