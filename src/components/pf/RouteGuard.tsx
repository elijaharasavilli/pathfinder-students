import { useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { isOnboarded, resumeTarget } from "@/lib/flow";
import { load, save } from "@/lib/storage";

/** Pages anyone can open without an account. */
const PUBLIC = new Set(["/", "/signup", "/admin", "/icon-preview"]);
/** Pages we never "resume" to (one-off animations). */
const SKIP_RESUME = new Set(["/generating", "/chosen"]);

/**
 * - Not signed in → app pages send you to sign up.
 * - Signed in and opening the welcome/sign-up page → straight back to where you
 *   left off (last page), or Home, or the onboarding step you stopped at.
 * Renders a plain cover while it decides, so nothing flashes.
 */
export function RouteGuard() {
  const { ready, user } = useAuth();
  const { hydrated, synced, preferences } = useApp();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const router = useRouter();

  // Remember the last app page (on this device) for "continue where you left off".
  useEffect(() => {
    if (user && !PUBLIC.has(path) && !SKIP_RESUME.has(path)) save("lastRoute", path);
  }, [user, path]);

  const isPublic = PUBLIC.has(path);
  const entry = path === "/" || path === "/signup";
  const deciding = !ready || !hydrated || (!!user && !synced);

  useEffect(() => {
    if (deciding) return;
    if (!user) {
      if (!isPublic) void navigate({ to: "/signup", replace: true });
      return;
    }
    if (entry) {
      router.history.replace(resumeTarget(load<string | null>("lastRoute", null), isOnboarded(preferences)));
    }
  }, [deciding, user, isPublic, entry, preferences, navigate, router]);

  // Never show the welcome/sign-up page to a signed-in student, not even for a moment:
  // cover app pages until we know who you are, and entry pages while we check or redirect.
  const cover = (!isPublic && (deciding || !user)) || (entry && (deciding || !!user));
  return cover ? <Cover /> : null;
}

/** A calm cover with the brand mark; a spinner appears only if checking takes a while. */
function Cover() {
  return (
    <div role="status" aria-label="Opening PathFinder" className="fixed inset-0 z-[60] grid place-items-center bg-background">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.3 }} className="flex flex-col items-center gap-3">
        <span className="size-8 animate-spin rounded-full border-2 border-foreground/15 border-t-ember" />
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Opening your plan</span>
      </motion.div>
    </div>
  );
}
