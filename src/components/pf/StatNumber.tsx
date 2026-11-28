import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = { value: number; prefix?: string; suffix?: string; caption: string; className?: string; numberClassName?: string; delay?: number };

export function StatNumber({ value, prefix = "", suffix = "", caption, className, numberClassName, delay = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  const fmt = (n: number) => `${prefix}${Math.round(n).toLocaleString("en-US")}${suffix}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = fmt(value);
      return;
    }
    let cleanup = () => {};
    void (async () => {
      const { default: gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      const o = { n: last.current };
      const started = last.current > 0;
      last.current = value;
      const tween = gsap.to(o, {
        n: value, duration: 1.4, delay, ease: "power3.out",
        onUpdate: () => { el.textContent = fmt(o.n); },
        ...(started ? {} : { scrollTrigger: { trigger: el, start: "top 95%", once: true } }),
      });
      cleanup = () => { tween.scrollTrigger?.kill(); tween.kill(); };
    })();
    return () => cleanup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <div className={cn("flex flex-col", className)}>
      <span ref={ref} className={cn("font-display text-4xl font-semibold leading-none tracking-[-0.03em] tabular-nums", numberClassName)}>
        {fmt(0)}
      </span>
      <span className="mono-label mt-2 text-muted-foreground">{caption}</span>
    </div>
  );
}
