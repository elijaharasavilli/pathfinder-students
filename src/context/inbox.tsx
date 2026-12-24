import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { popupFor, unreadCount, visibleFor, watchAnnouncements, type Announcement } from "@/lib/announcements";
import { isDemo } from "@/lib/demo";
import { trackOf } from "@/lib/flow";

type Inbox = { visible: Announcement[]; unread: number; popup: Announcement | null; markRead: (ids: string[]) => void };
const Ctx = createContext<Inbox>({ visible: [], unread: 0, popup: null, markRead: () => {} });

/** One live listener for the whole app; read status is saved with the student's progress. */
export function InboxProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { answers, roleIds, career, updateCareer } = useApp();
  const [all, setAll] = useState<Announcement[]>([]);

  useEffect(() => {
    if (!user || isDemo()) { setAll([]); return undefined; }
    try { return watchAnnouncements(setAll); } catch { return undefined; }
  }, [user]);

  const visible = useMemo(() => visibleFor(all, { track: trackOf(answers.year), roleIds }), [all, answers.year, roleIds]);
  const read = career.inboxRead;
  const markRead = useCallback((ids: string[]) => {
    updateCareer((c) => {
      const fresh = ids.filter((id) => !c.inboxRead.includes(id));
      return fresh.length ? { ...c, inboxRead: [...c.inboxRead, ...fresh].slice(-200) } : c;
    });
  }, [updateCareer]);

  const value = useMemo(() => ({ visible, unread: unreadCount(visible, read), popup: popupFor(visible, read), markRead }), [visible, read, markRead]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useInbox = () => useContext(Ctx);
