import type { ReactNode } from "react";
import type { ShapeSpec } from "@/lib/particles/shapes";
import { ParticleScene } from "./ParticleScene";

/** Phone: full screen. Tablet/laptop: a wider centred frame (720px / 980px) with the particle scene glowing behind. */
export function AppFrame({ children, spec = { kind: "ambient" } }: { children: ReactNode; spec?: ShapeSpec }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-background grain">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <ParticleScene spec={spec} density={0.35} size={48} className="opacity-50 md:opacity-80" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col md:my-6 md:max-w-[720px] lg:max-w-[980px] md:min-h-[calc(100dvh-3rem)] md:rounded-[32px] md:border md:border-border md:bg-background/85 md:edge-highlight">
        {children}
      </div>
    </div>
  );
}
