import type { ShapeSpec } from "@/lib/particles/shapes";

/** Static fallback for no-WebGL / reduced motion. */
export function StaticGlow({ spec }: { spec: ShapeSpec }) {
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
      {spec.kind === "tree" ? (
        <g stroke="url(#sg-ember)" fill="none" strokeLinecap="round">
          <g filter="url(#sg-blur)" strokeWidth="10" opacity="0.6">
            <path d="M200 560 C200 460 200 400 200 330 M200 400 C160 350 130 320 110 260 M200 380 C240 330 270 300 300 240 M200 330 C190 270 205 220 200 170" />
          </g>
          <path strokeWidth="2" d="M200 560 C200 460 200 400 200 330 M200 400 C160 350 130 320 110 260 M200 380 C240 330 270 300 300 240 M200 330 C190 270 205 220 200 170" />
          {[[110, 250], [300, 230], [200, 160], [150, 300], [260, 290]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="22" fill="var(--ember-b)" opacity="0.35" stroke="none" filter="url(#sg-blur)" />
          ))}
        </g>
      ) : (
        <g stroke="url(#sg-ember)" fill="none" strokeLinecap="round">
          <path filter="url(#sg-blur)" strokeWidth="14" opacity="0.6" d="M120 600 C 380 480, 40 360, 260 260 S 220 120, 300 40" />
          <path strokeWidth="2.5" d="M120 600 C 380 480, 40 360, 260 260 S 220 120, 300 40" />
        </g>
      )}
    </svg>
  );
}
