import { useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { isOnboarded, resumeTarget } from "@/lib/flow";
import { load, save } from "@/lib/storage";

/** Pages anyone can open without an account. */
const PUBLIC = new Set(["/", "/signup", "/admin", "/icon-preview"]);
/** Anyone can open portfolio pages and certificate checks (recruiters don't need an account). */
export const isPublicPath = (p: string) => PUBLIC.has(p) || p === "/privacy" || p.startsWith("/u/") || p.startsWith("/verify/");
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
  const { hydrated, syncedFor, preferences } = useApp();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const router = useRouter();

  // Remember the last app page (on this device) for "continue where you left off".
  useEffect(() => {
    if (user && !isPublicPath(path) && !SKIP_RESUME.has(path)) save("lastRoute", path);
  }, [user, path]);

  const isPublic = isPublicPath(path);
  const entry = path === "/" || path === "/signup";
  // Wait until progress is loaded for THIS account. (Right after signing in, the old "signed-out"
  // state is still there for a moment — deciding then sent returning students to step one.)
  const deciding = !ready || !hydrated || (!!user && syncedFor !== user.uid);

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

/**
 * Branded splash shown while we check who you are.
 * Pure HTML + CSS (no JavaScript animation), so it's visible INSTANTLY —
 * even on a slow connection before the app's JavaScript has loaded.
 */
function Cover() {
  return (
    <div role="status" aria-busy="true" aria-label="Opening PathFinder" className="fixed inset-0 z-[60] grid place-items-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <img src="/icon.svg" alt="" width={72} height={72} className="size-[72px] rounded-[20px] shadow-ember" />
        <span className="font-display text-[22px] font-semibold tracking-[-0.02em] text-foreground">PathFinder</span>
        <span className="mt-1 size-6 animate-spin rounded-full border-2 border-foreground/15 border-t-ember" />
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Opening your plan</span>
      </div>
    </div>
  );
}
