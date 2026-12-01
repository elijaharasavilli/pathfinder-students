import { ChevronDown, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "@/context/app-store";
import { useMyReviews } from "@/hooks/use-reviews";
import { WorkBadges } from "./WorkBadges";
import { cn } from "@/lib/utils";

/** Profile → My uploads: your practice work, private, newest first. */
export function MyUploads() {
  const { learn } = useApp();
  const items = useMemo(() => Object.values(learn.submissions ?? {}).sort((a, b) => b.day - a.day), [learn.submissions]);
  const [open, setOpen] = useState<number | null>(null);
  const reviews = useMyReviews();
  return (
    <section className="mt-6 rounded-[20px] border border-border bg-surface p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">— My uploads · private</p>
      <p className="mt-1 text-[13px] text-muted-foreground">Your practice work, shown only to you. Newest first.</p>
      {items.length === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-[14px] text-muted-foreground"><FileText className="size-4" />Nothing yet. Your practice work appears here after you submit it.</p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {items.map((s) => (
            <li key={s.day} className="rounded-[14px] border border-border">
              <button type="button" onClick={() => setOpen(open === s.day ? null : s.day)} aria-expanded={open === s.day}
                className="grid min-h-[60px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left">
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold">{s.topic}</span>
                  <span className="block truncate text-[12px] text-muted-foreground">{s.fileName ? `${s.fileName} · ` : ""}Day {s.day} · {s.skill} · uploaded {new Date(s.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open === s.day && "rotate-180")} />
              </button>
              <div className="px-4"><WorkBadges s={s} reviewedAt={reviews[String(s.day)]} /></div>
              {open === s.day && <pre className="mx-4 mb-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-[12px] border border-border bg-background/60 p-3 font-mono text-[12.5px]">{s.text}</pre>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
