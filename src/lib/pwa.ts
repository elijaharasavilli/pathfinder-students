/**
 * The only service-worker registrar. Offline support runs on the live site only:
 * never in dev, Vercel branch previews, iframes, or with ?sw=off.
 */
const SW_URL = "/sw.js";

/** Vercel branch previews (name-git-branch-team.vercel.app) are not the live site. */
export function isPreviewHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  const label = h.split(".")[0] ?? "";
  return h.endsWith(".vercel.app") && label.includes("-git-");
}

export function swBlockedHere(): boolean {
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  return isPreviewHostname(window.location.hostname);
}

async function unregisterOurs() {
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    regs
      .filter((r) => [r.active, r.waiting, r.installing].some((w) => w?.scriptURL.endsWith(SW_URL)))
      .map((r) => r.unregister()),
  );
}

export async function setupServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    if (swBlockedHere()) {
      await unregisterOurs();
      return;
    }
    const reg = await navigator.serviceWorker.register(SW_URL, { scope: "/" });
    // Cache the page the student opened first, so it works offline too.
    try {
      const cache = await caches.open(`workbox-runtime-${reg.scope}`);
      if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
    } catch {
      /* ignore */
    }
  } catch {
    /* registration failed: the app keeps working online */
  }
}
