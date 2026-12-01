import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/context/app-store";
import { daysAway } from "@/lib/dayRules";
import { load, save } from "@/lib/storage";

const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Friendly free "reminder": after 2+ days away, welcome the student back once and point to today's day. */
export function WelcomeBack() {
  const { learn, profile, currentDay } = useApp();
  const [show, setShow] = useState(false);
  const away = daysAway(learn.lastActive, todayLocal());
  useEffect(() => {
    const catchUpShowing = !!learn.adjust && !learn.adjust.seen;
    setShow(away >= 2 && !catchUpShowing && load<string | null>("welcomeBackOn", null) !== todayLocal());
  }, [away, learn.adjust]);
  if (!show) return null;
  const close = () => { save("welcomeBackOn", todayLocal()); setShow(false); };
  const name = profile.name.split(/\s+/)[0];
  return (
    <div role="status" className="mx-6 mt-4 flex items-start gap-3 rounded-[18px] border border-ember/40 bg-surface p-4">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">Welcome back{name ? `, ${name}` : ""}! 👋</p>
        <p className="mt-1 text-[13.5px] text-muted-foreground">You were away {away} days. No stress: Day {currentDay} is waiting, and one small step today keeps you moving.</p>
        <Link to="/day/$day" params={{ day: String(currentDay) }} onClick={close} className="mt-2 inline-flex min-h-10 items-center text-[14px] font-semibold text-ember">Open Day {currentDay} →</Link>
      </div>
      <button type="button" onClick={close} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground"><X className="size-4" /></button>
    </div>
  );
}
