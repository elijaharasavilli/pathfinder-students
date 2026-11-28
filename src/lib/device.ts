export type Capabilities = { webgl: boolean; reduced: boolean; count: number; dpr: number; tier: "low" | "mid" | "high" };

export function detectCapabilities(): Capabilities {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webgl = false;
  }
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  let tier: Capabilities["tier"] = "high";
  if (mobile) tier = cores <= 4 || mem <= 2 ? "low" : "mid";
  else if (cores <= 2 || mem <= 2) tier = "mid";
  const count = tier === "high" ? 12000 : tier === "mid" ? 4000 : 1500;
  return { webgl, reduced, count, tier, dpr: Math.min(window.devicePixelRatio || 1, 1.5) };
}
