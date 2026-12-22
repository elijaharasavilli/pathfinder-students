import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Briefcase, Home, Map, PlayCircle, User } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/context/auth";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/roadmap", label: "Roadmap", icon: Map },
  { to: "/videos", label: "Videos", icon: PlayCircle },
  { to: "/career", label: "Career", icon: Briefcase },
  { to: "/profile", label: "Profile", icon: User },
] as const;

/** Pages that stay full-screen on a laptop (welcome, sign-up, setup steps, admin, public pages). */
export const noSideNav = (p: string) =>
  p === "/" || p === "/signup" || p.startsWith("/admin") || p.startsWith("/onboarding") || p.startsWith("/quiz") || p === "/generating" || p === "/chosen" ||
  p === "/icon-preview" || p.startsWith("/u/") || p.startsWith("/verify/") || p === "/privacy" || p === "/languages" || p === "/mode" || p === "/compare" || p === "/focus" || p === "/recap";

/** Which main section a page belongs to (Career covers all /career/* pages). */
export const sectionOf = (p: string) => ITEMS.find((i) => p === i.to || p.startsWith(i.to + "/"))?.to ?? (p.startsWith("/day/") ? "/home" : p === "/master-prompt" ? "/career" : null);

/**
 * Laptop menu (screens 1024px and wider): a fixed left sidebar instead of the phone's bottom tabs.
 * Adds "pf-side" to <html> so pages and fixed bars make room for it (see styles.css).
 */
export function SideNav() {
  const { user } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const show = !!user && !noSideNav(path);
  useEffect(() => {
    document.documentElement.classList.toggle("pf-side", show);
    return () => document.documentElement.classList.remove("pf-side");
  }, [show]);
  if (!show) return null;
  const current = sectionOf(path);
  return (
    <nav aria-label="Main menu" className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-border bg-background/95 p-5 backdrop-blur lg:flex">
      <Link to="/home" className="flex items-center gap-2.5 px-2">
        <img src="/icon.svg" alt="" className="size-8 rounded-[10px]" />
        <span className="font-display text-[19px] font-semibold tracking-[-0.02em]">PathFinder</span>
      </Link>
      <ul className="mt-10 flex flex-col gap-1">
        {ITEMS.map((t) => {
          const active = current === t.to;
          return (
            <li key={t.to}>
              <Link to={t.to} data-tour={`side-${t.label.toLowerCase()}`} aria-current={active ? "page" : undefined}
                className={cn("relative flex min-h-12 items-center gap-3 rounded-[14px] px-4 text-[15px] font-semibold", active ? "text-cta-foreground" : "text-muted-foreground hover:text-foreground")}>
                {active && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-[14px] bg-ember-gradient shadow-ember" transition={spring.smooth} />}
                <t.icon className="relative size-5" /><span className="relative">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-auto px-2 text-[12px] leading-relaxed text-muted-foreground">Tip: PathFinder works best installed on your phone too.</p>
    </nav>
  );
}
