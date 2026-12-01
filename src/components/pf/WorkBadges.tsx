import { BadgeCheck, Sparkles } from "lucide-react";
import type { Submission } from "@/context/app-store";
import { VERDICT_LABEL } from "@/lib/bunny";
import { cn } from "@/lib/utils";

/** Shows Bunny's verdict and the mentor review on a piece of practice work. */
export function WorkBadges({ s, reviewedAt }: { s: Submission; reviewedAt?: number }) {
  if (!s.aiCheck && !reviewedAt) return null;
  const tone = s.aiCheck?.verdict === "complete" ? "bg-success/15 text-success" : s.aiCheck?.verdict === "partial" ? "bg-xp/15 text-xp" : "bg-ember/15 text-ember";
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {s.aiCheck && <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold", tone)}><Sparkles className="size-3.5" />Bunny: {VERDICT_LABEL[s.aiCheck.verdict]}</span>}
      {reviewedAt && <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-[12px] font-semibold text-success"><BadgeCheck className="size-3.5" />Reviewed by your mentor</span>}
    </div>
  );
}
