import { Link, useRouterState } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { Briefcase, Home, Map, PlayCircle, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { press, spring, vibrate } from "@/lib/motion";

const TABS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/roadmap", label: "Roadmap", icon: Map },
  { to: "/videos", label: "Videos", icon: PlayCircle },
  { to: "/career", label: "Career", icon: Briefcase },
  { to: "/profile", label: "Profile", icon: User },
] as const;
export const TAB_PATHS: string[] = TABS.map((t) => t.to);

/** Bottom tabs: sliding ember pill, hides on scroll down, returns on scroll up. */
export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const reduced = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    last.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last.current) < 8) return;
      setHidden(y > last.current && y > 80);
      last.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setHidden(false), [path]);
  if (!TAB_PATHS.includes(path)) return null;

  return (
    <motion.nav
      aria-label="Main"
      initial={false}
      animate={{ y: hidden ? "120%" : 0 }}
      transition={spring.smooth}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] px-3 lg:hidden pb-[max(env(safe-area-inset-bottom),12px)]"
    >
      <ul className="grid grid-cols-5 rounded-full border border-border bg-raised/95 p-1.5 edge-highlight shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)]">
        {TABS.map((t) => {
          const active = path === t.to;
          const Icon = t.icon;
          return (
            <li key={t.to}>
              <Link to={t.to} data-tour={`nav-${t.label.toLowerCase()}`} onClick={() => vibrate(6)} aria-current={active ? "page" : undefined}
                className={cn("relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-semibold", active ? "text-cta-foreground" : "text-muted-foreground")}>
                {active && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ember-gradient shadow-ember" transition={spring.smooth} />}
                <motion.span className="relative" whileTap={reduced ? {} : press} transition={spring.bouncy}><Icon className="size-[19px]" /></motion.span>
                <span className="relative">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
