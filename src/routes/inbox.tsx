import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Pin } from "lucide-react";
import { useEffect } from "react";
import { Card, CareerScreen } from "@/components/pf/CareerBits";
import { AnnouncementActions, eventText } from "@/components/pf/InboxBits";
import { useApp } from "@/context/app-store";
import { useInbox } from "@/context/inbox";
import { listContainer, listItem } from "@/lib/motion";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inbox")({
  head: () => pageHead("Info box", "Workshops, updates and tips from PathFinder."),
  component: InboxPage,
});

function InboxPage() {
  const { visible, markRead } = useInbox();
  const { career } = useApp();
  // Remember which were new when the page opened, then mark everything as read.
  const unreadIds = visible.filter((a) => !career.inboxRead.includes(a.id)).map((a) => a.id);
  const key = unreadIds.join(",");
  useEffect(() => {
    if (!key) return undefined;
    const t = setTimeout(() => markRead(key.split(",")), 1200);
    return () => clearTimeout(t);
  }, [key, markRead]);

  return (
    <CareerScreen label="— Info box" title={["Updates,", "workshops & tips."]} intro="Messages from PathFinder. Important ones also pop up once when you open the app.">
      {visible.length === 0 ? (
        <Card className="mt-6"><p className="text-[15px] font-semibold">No messages yet</p><p className="mt-1 text-[14px] text-muted-foreground">Workshop invites and updates will appear here.</p></Card>
      ) : (
        <motion.ul variants={listContainer} initial="hidden" animate="show" className="mt-6 flex flex-col gap-3">
          {visible.map((a) => {
            const isNew = unreadIds.includes(a.id);
            return (
              <motion.li key={a.id} variants={listItem}>
                <Card className={cn(isNew && "border-ember/50")}>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    {a.pinned && <span className="inline-flex items-center gap-1 text-xp"><Pin className="size-3" />Pinned</span>}
                    {isNew && <span className="rounded-full bg-ember px-2 py-0.5 text-background">New</span>}
                    <span>{new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  </div>
                  <p className="mt-2 text-[17px] font-semibold leading-snug">{a.title}</p>
                  {eventText(a) && <p className="mt-1 font-mono text-[12px] text-xp">{eventText(a)}</p>}
                  <p className="mt-2 whitespace-pre-line text-[14.5px] text-muted-foreground">{a.body}</p>
                  <AnnouncementActions a={a} />
                </Card>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
    </CareerScreen>
  );
}
