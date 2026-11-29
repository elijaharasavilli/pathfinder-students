import { useEffect } from "react";
import { calm } from "@/lib/device";

/** Smooth scrolling on scrollable pages; skipped for reduced motion. */
export function useLenis() {
  useEffect(() => {
    if (calm()) return;
    let raf = 0;
    let destroy = () => {};
    void import("lenis").then(({ default: Lenis }) => {
      const lenis = new Lenis({ lerp: 0.1 });
      const loop = (t: number) => {
        lenis.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      destroy = () => lenis.destroy();
    });
    return () => {
      cancelAnimationFrame(raf);
      destroy();
    };
  }, []);
}
