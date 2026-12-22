import { doc, getDoc } from "firebase/firestore";
import { BadgeCheck, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { WorkBadges } from "@/components/pf/WorkBadges";
import type { Submission } from "@/context/app-store";
import { getFirebase } from "@/lib/firebase";
import { setReviewed, watchReviews, type Reviews } from "@/lib/reviews";
import { cn } from "@/lib/utils";
import { useCanEdit } from "./AdminRole";

/** Admin: read one student's practice work (admins may read private progress) and mark it reviewed. */
export function PracticeReview({ uid }: { uid: string }) {
  const editable = useCanEdit();
  const [items, setItems] = useState<Submission[] | null>(null);
  const [reviews, setReviews] = useState<Reviews>({});
  const [open, setOpen] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    getDoc(doc(getFirebase().db, "users", uid, "private", "state"))
      .then((snap) => {
        const subs = ((snap.data()?.["data"] as { learn?: { submissions?: Record<string, Submission> } } | undefined)?.learn?.submissions) ?? {};
        if (live) setItems(Object.values(subs).sort((a, b) => b.day - a.day));
      })
      .catch(() => live && setItems([]));
    return () => { live = false; };
  }, [uid]);
  useEffect(() => watchReviews(uid, setReviews), [uid]);

  const toggle = async (day: number) => {
    setBusy(day);
    try { await setReviewed(uid, day, !reviews[String(day)]); }
    catch { toast.error("Couldn't save the review. Check your internet and admin rights."); }
    finally { setBusy(null); }
  };

  return (
    <div className="mt-4">
      <MonoLabel>— Practice work</MonoLabel>
      {items === null ? <p className="mt-2 flex items-center gap-2 text-[13px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading…</p>
        : items.length === 0 ? <p className="mt-2 text-[13px] text-muted-foreground">No practice work submitted yet.</p>
        : (
          <ul className="mt-2 grid gap-2">
            {items.map((s) => {
              const done = !!reviews[String(s.day)];
              return (
                <li key={s.day} className="rounded-[14px] border border-border p-3">
                  <button type="button" onClick={() => setOpen(open === s.day ? null : s.day)} className="block w-full text-left" aria-expanded={open === s.day}>
                    <span className="block text-[14px] font-semibold">Day {s.day} · {s.topic}</span>
                    <span className="block text-[12px] text-muted-foreground">{s.skill}{s.fileName ? ` · ${s.fileName}` : ""} · {new Date(s.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  </button>
                  <WorkBadges s={s} reviewedAt={reviews[String(s.day)]} />
                  {open === s.day && <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded-[10px] border border-border bg-background/60 p-2 font-mono text-[12px]">{s.text}</pre>}
                  {editable && <button type="button" onClick={() => void toggle(s.day)} disabled={busy === s.day}
                    className={cn("mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold disabled:opacity-50", done ? "border-success text-success" : "border-border")}>
                    <BadgeCheck className="size-4" />{done ? "Reviewed ✓ (tap to undo)" : "Mark reviewed"}
                  </button>}
                  {!editable && <p className={cn("mt-2 text-[13px]", done ? "text-success" : "text-muted-foreground")}>{done ? "Reviewed by the admin ✓" : "Not reviewed yet"}</p>}
                </li>
              );
            })}
          </ul>
        )}
    </div>
  );
}
