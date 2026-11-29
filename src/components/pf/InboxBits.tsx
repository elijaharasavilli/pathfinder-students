import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CalendarPlus, ExternalLink, Megaphone, X } from "lucide-react";
import { useAuth } from "@/context/auth";
import { useInbox } from "@/context/inbox";
import { calendarFile, safeLink, type Announcement } from "@/lib/announcements";
import { dur, ease, spring } from "@/lib/motion";

/** 🔔 with unread count, for the Home header. */
export function InboxBell() {
  const { unread } = useInbox();
  return (
    <Link to="/inbox" aria-label={unread ? `Info box, ${unread} unread` : "Info box"} className="relative grid size-12 place-items-center rounded-full border border-border bg-surface/60">
      <motion.span animate={unread ? { rotate: [0, -14, 12, -8, 0] } : { rotate: 0 }} transition={{ duration: 0.6, repeat: unread ? Infinity : 0, repeatDelay: 4 }}>
        <Bell className="size-[18px]" />
      </motion.span>
      <AnimatePresence>
        {unread > 0 && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.bouncy}
            className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-ember px-1 font-mono text-[10px] font-bold text-background">
            {unread > 9 ? "9+" : unread}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

export function eventText(a: Announcement) {
  if (!a.eventAt) return null;
  const d = new Date(a.eventAt);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function addToCalendar(a: Announcement) {
  const file = calendarFile(a);
  if (!file) return;
  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url; link.download = `${a.title.replace(/[^\w]+/g, "-").slice(0, 40) || "workshop"}.ics`;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function AnnouncementActions({ a, onAct }: { a: Announcement; onAct?: () => void }) {
  const href = safeLink(a.link);
  if (!href && !a.eventAt) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {href && (
        <a href={href} target="_blank" rel="noreferrer" onClick={onAct}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ember px-4 text-[14px] font-semibold text-background">
          {a.linkLabel || "Open link"}<ExternalLink className="size-3.5" />
        </a>
      )}
      {a.eventAt && (
        <button type="button" onClick={() => { addToCalendar(a); onAct?.(); }} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-[14px] font-semibold">
          <CalendarPlus className="size-4" />Add to calendar
        </button>
      )}
    </div>
  );
}

/** Important announcement shown ONCE as a pop-up when the student opens the app. */
export function AnnouncementPopup() {
  const { user } = useAuth();
  const { popup, markRead } = useInbox();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const hidden = !user || !popup || path === "/" || path === "/signup" || path.startsWith("/admin") || path.startsWith("/onboarding") || path === "/inbox";
  const close = () => popup && markRead([popup.id]);
  return (
    <AnimatePresence>
      {!hidden && popup && (
        <motion.div key={popup.id} className="fixed inset-0 z-[70] grid place-items-end bg-background/60 p-4 backdrop-blur-[2px] sm:place-items-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div role="dialog" aria-label={popup.title} onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: dur.medium, ease: ease.enter }}
            className="w-full max-w-[440px] rounded-[24px] border border-ember/40 bg-raised p-5 shadow-ember">
            <div className="flex items-start justify-between gap-3">
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ember"><Megaphone className="size-4" />Info box</p>
              <button type="button" onClick={close} aria-label="Close" className="grid size-10 place-items-center rounded-full text-muted-foreground"><X className="size-4" /></button>
            </div>
            <p className="mt-1 font-display text-[22px] font-semibold leading-tight">{popup.title}</p>
            {eventText(popup) && <p className="mt-1 font-mono text-[12px] text-xp">{eventText(popup)}</p>}
            <p className="mt-2 whitespace-pre-line text-[14.5px] text-muted-foreground">{popup.body}</p>
            <AnnouncementActions a={popup} onAct={close} />
            <button type="button" onClick={close} className="mt-3 min-h-11 w-full rounded-full text-[14px] text-muted-foreground">Got it</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
