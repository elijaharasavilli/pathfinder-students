import { useEffect } from "react";

/** Smooth scrolling on scrollable pages; skipped for reduced motion. */
export function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
