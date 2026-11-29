/**
 * The only service-worker registrar. Offline support runs on the published site only:
 * never in dev, the Lovable editor preview, iframes, or with ?sw=off.
 */
const SW_URL = "/sw.js";
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const LOVABLE_HOSTS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

/** Published *.lovable.app sites and custom domains are public, not editor previews. */
export function isPreviewHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  const label = h.split(".")[0] ?? "";
  if (LOVABLE_HOSTS.some((d) => h.endsWith(d))) {
    if (PREVIEW_LABEL.test(label)) return true;
    if (/^project--[a-z0-9-]+-dev$/.test(label)) return true;
  }
  return ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some((d) => h === d || h.endsWith(`.${d}`));
}

export function swBlockedHere(): boolean {
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  return isPreviewHostname(window.location.hostname);
}

async function unregisterOurs() {
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(regs.filter((r) => [r.active, r.waiting, r.installing].some((w) => w?.scriptURL.endsWith(SW_URL))).map((r) => r.unregister()));
}

export async function setupServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    if (swBlockedHere()) { await unregisterOurs(); return; }
    const reg = await navigator.serviceWorker.register(SW_URL, { scope: "/" });
    // Cache the page the student opened first, so it works offline too.
    try {
      const cache = await caches.open(`workbox-runtime-${reg.scope}`);
      if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
    } catch { /* ignore */ }
  } catch { /* registration failed: the app keeps working online */ }
}
