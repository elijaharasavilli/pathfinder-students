import type { ReactNode } from "react";
import type { ShapeSpec } from "@/lib/particles/shapes";
import { ParticleScene } from "./ParticleScene";

/** Phone: full screen. Tablet/laptop: a wider centred frame (720px / 980px) with the particle scene glowing behind. */
export function AppFrame({ children, spec = { kind: "ambient" }, map }: { children: ReactNode; spec?: ShapeSpec; map?: boolean }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-background grain">
      <div className={map ? "absolute inset-0 bg-map lg:[background-size:1500px_auto]" : "absolute inset-0 bg-grid"} />
      <ParticleScene spec={spec} density={0.35} size={48} className="opacity-40 md:opacity-60" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col md:my-6 md:max-w-[720px] lg:my-0 lg:max-w-[1120px]">
        {children}
      </div>
    </div>
  );
}
