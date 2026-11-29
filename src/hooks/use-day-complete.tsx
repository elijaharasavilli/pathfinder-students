import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { DayComplete } from "@/components/pf/LearnBits";
import { useApp, type DaySummary } from "@/context/app-store";
import { dayTitle, WEEK_LEN } from "@/lib/plan";

/** Completes a day, shows the peak moment, then opens the weekly recap after every 7th day. */
export function useDayComplete() {
  const { completeDay, plan, markRecapSeen } = useApp();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DaySummary | null>(null);
  const complete = (n: number) => {
    const s = completeDay(n);
    if (s) setSummary(s);
    return s;
  };
  const close = () => {
    const s = summary;
    setSummary(null);
    if (s && s.n % WEEK_LEN === 0) {
      const week = s.n / WEEK_LEN;
      markRecapSeen(week);
      void navigate({ to: "/recap", search: { week } });
    }
  };
  const overlay = <DayComplete summary={summary} tomorrow={summary ? dayTitle(plan[summary.n]) : ""} onClose={close} />;
  return { complete, overlay };
}
