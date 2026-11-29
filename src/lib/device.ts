export type Capabilities = { webgl: boolean; reduced: boolean; count: number; dpr: number; tier: "low" | "mid" | "high" };

let cachedWebgl: boolean | null = null;

export function detectCapabilities(): Capabilities {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
