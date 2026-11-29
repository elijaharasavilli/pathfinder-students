import { animate, useMotionValue, useReducedMotion, useTransform, motion } from "framer-motion";
import { useEffect } from "react";
import { ease } from "@/lib/motion";

/** Number that counts to its new value whenever it changes. */
export function AnimatedNumber({ value, className, format = (n) => String(Math.round(n)) }: { value: number; className?: string; format?: (n: number) => string }) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (n) => format(n));
  useEffect(() => {
    if (reduced) return void mv.set(value);
    const c = animate(mv, value, { duration: 0.6, ease: ease.enter });
    return () => c.stop();
  }, [value, reduced, mv]);
  return <motion.span className={className}>{text}</motion.span>;
}
