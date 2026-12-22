import type { ShapeSpec } from "@/lib/particles/shapes";

/** Static fallback for no-WebGL / reduced motion. */
export function StaticGlow({ spec }: { spec: ShapeSpec }) {
  // The growth tree has a still picture of the same glowing tree, so it never turns into a sketch.
  if (spec.kind === "tree") {
    return (
      <>
        <img src="/art/tree-b-dark.webp" alt="" aria-hidden className="absolute inset-0 size-full object-contain object-bottom light:hidden!" />
        <img src="/art/tree-b-light.webp" alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full object-contain object-bottom not-light:hidden!" />
      </>
    );
  }
  return (
    <svg viewBox="0 0 400 600" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="sg-ember" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--ember-a)" />
          <stop offset="1" stopColor="var(--ember-b)" />
        </linearGradient>
        <filter id="sg-blur"><feGaussianBlur stdDeviation="6" /></filter>
        <radialGradient id="sg-halo"><stop offset="0" stopColor="var(--ember-a)" stopOpacity="0.35" /><stop offset="1" stopColor="var(--ember-a)" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="220" cy="300" r="240" fill="url(#sg-halo)" />
      <g stroke="url(#sg-ember)" fill="none" strokeLinecap="round">
        <path filter="url(#sg-blur)" strokeWidth="14" opacity="0.6" d="M120 600 C 380 480, 40 360, 260 260 S 220 120, 300 40" />
        <path strokeWidth="2.5" d="M120 600 C 380 480, 40 360, 260 260 S 220 120, 300 40" />
      </g>
    </svg>
  );
}
