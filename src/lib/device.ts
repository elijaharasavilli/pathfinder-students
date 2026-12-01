export type Capabilities = { webgl: boolean; reduced: boolean; count: number; dpr: number; tier: "low" | "mid" | "high" };

let cachedWebgl: boolean | null = null;

export function detectCapabilities(): Capabilities {
  // Lite mode counts as "reduced": the 3D particle scene shows its calm, static version.
  const reduced = calm();
  if (cachedWebgl === null) {
    try {
      const c = document.createElement("canvas");
      const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
      cachedWebgl = !!gl;
      // Release the probe context so it doesn't count against the browser's context limit.
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      cachedWebgl = false;
    }
  }
  const webgl = cachedWebgl;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  let tier: Capabilities["tier"] = "high";
  if (mobile) tier = cores <= 4 || mem <= 2 ? "low" : "mid";
  else if (cores <= 2 || mem <= 2) tier = "mid";
  const count = tier === "high" ? 12000 : tier === "mid" ? 4000 : 1500;
  return { webgl, reduced, count, tier, dpr: Math.min(window.devicePixelRatio || 1, 1.5) };
}

/* ---------- Lite mode (calmer animations, no 3D particles; saves battery) ---------- */
const LITE_KEY = "pf:v1:lite";
const liteListeners = new Set<() => void>();

/** True when the student turned on Lite mode in Settings. */
export function isLite(): boolean {
  if (typeof window === "undefined") return false;
  try { return localStorage.getItem(LITE_KEY) === "1"; } catch { return false; }
}
export function setLite(on: boolean) {
  try { if (on) localStorage.setItem(LITE_KEY, "1"); else localStorage.removeItem(LITE_KEY); } catch { /* storage blocked */ }
  liteListeners.forEach((l) => l());
}
export function subscribeLite(l: () => void) {
  liteListeners.add(l);
  return () => { liteListeners.delete(l); };
}
/** Calm motion: the phone's "reduce motion" setting OR PathFinder's Lite mode. */
export function calm(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || isLite();
}

/** Slow network or Data Saver: skip heavy visuals (pure, unit-tested). */
export function isSlowConnection(conn: { saveData?: boolean; effectiveType?: string } | undefined | null): boolean {
  if (!conn) return false;
  return !!conn.saveData || ["slow-2g", "2g", "3g"].includes(conn.effectiveType ?? "");
}
