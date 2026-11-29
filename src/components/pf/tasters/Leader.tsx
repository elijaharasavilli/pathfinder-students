import { Reorder } from "framer-motion";
import { GripVertical } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const RIGHT = ["Book the hall", "Invite the guests", "Set up chairs and lights", "Welcome everyone"];
const START = ["Set up chairs and lights", "Welcome everyone", "Book the hall", "Invite the guests"];

/** Drag 4 event tasks into the right order before the deadline. */
export function LeaderTaster({ onDone }: { onDone: () => void }) {
  const [items, setItems] = useState(START);
  const [msg, setMsg] = useState("");
  const check = () => {
    const right = items.filter((x, i) => RIGHT[i] === x).length;
    if (right === 4) { setMsg("Perfect plan! The hall is booked before invites go out, and everything is ready when guests arrive."); window.setTimeout(onDone, 1600); }
    else setMsg(`${right} of 4 in the right place. Think: what must happen before anything else?`);
  };
  return (
    <div>
      <p className="text-[15px]">The farewell party is on Friday. Drag the tasks into the order they should happen.</p>
      <Reorder.Group axis="y" values={items} onReorder={setItems} className="mt-4 flex flex-col gap-2">
        {items.map((t, i) => (
          <Reorder.Item key={t} value={t} className={cn("flex min-h-[56px] cursor-grab touch-none items-center gap-3 rounded-[14px] border border-border bg-raised px-3 active:cursor-grabbing")}>
            <span className="grid size-7 place-items-center rounded-full bg-type-people font-mono text-[12px] font-bold text-background">{i + 1}</span>
            <span className="flex-1 text-[15px] font-medium">{t}</span>
            <GripVertical className="size-4 text-muted-foreground" />
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <button type="button" onClick={check} className="mt-4 min-h-[48px] w-full rounded-full bg-cta font-semibold text-cta-foreground">Check my plan</button>
      {msg && <p className="mt-3 text-[14px] text-muted-foreground">{msg}</p>}
    </div>
  );
}
