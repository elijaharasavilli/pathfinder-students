import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { detectCapabilities, isSlowConnection, type Capabilities } from "@/lib/device";
import type { ShapeSpec } from "@/lib/particles/shapes";
import { useApp } from "@/context/app-store";
import { cn } from "@/lib/utils";
import { StaticGlow } from "./StaticGlow";
import { SceneBoundary } from "./SceneBoundary";

const ParticleCanvas = lazy(() => import("./ParticleCanvas"));

type Props = { spec: ShapeSpec; className?: string; density?: number; size?: number; speed?: number };

export function ParticleScene({ spec, className, density = 1, size, speed }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState<Capabilities | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const { theme } = useApp();

  useEffect(() => {
    // Faster first load: show the page first, start the 3D scene when the browser is idle.
    // On slow networks or Data Saver, keep the light static glow instead (saves students' data).
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const start = () => { const c = detectCapabilities(); setCap(isSlowConnection(conn) ? { ...c, webgl: false } : c); };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idleId = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 600);
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting));
    if (el) io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleId); else window.clearTimeout(idleId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const useStatic = !cap || !cap.webgl || cap.reduced;
  return (
    <div ref={ref} className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} data-scene-ready={ready || (cap && useStatic) ? "" : undefined} aria-hidden>
      <div className="absolute inset-0 bg-ember-halo" />
      {useStatic ? (
        <StaticGlow spec={spec} />
      ) : (
        <SceneBoundary fallback={<StaticGlow spec={spec} />}>
        <Suspense fallback={<StaticGlow spec={spec} />}>
          <ParticleCanvas
            spec={spec}
            count={Math.round(cap.count * density)}
            dpr={cap.dpr}
            light={theme === "light"}
            active={inView && tabVisible}
            onReady={() => setReady(true)}
            {...(size !== undefined ? { size } : {})}
            {...(speed !== undefined ? { speed } : {})}
          />
        </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
