import { motion, useAnimationControls, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { forwardRef, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { press, spring } from "@/lib/motion";

type Variant = "primary" | "secondary" | "ghost";
type Props = {
  children: ReactNode; variant?: Variant; onClick?: () => void; className?: string;
  type?: "button" | "submit"; disabled?: boolean; magnetic?: boolean; icon?: ReactNode; "aria-label"?: string;
};

const styles: Record<Variant, string> = {
  primary: "bg-cta text-cta-foreground shadow-cta hover:brightness-110",
  secondary: "bg-raised text-foreground border border-border edge-highlight hover:border-foreground/20",
  ghost: "bg-transparent text-foreground hover:bg-foreground/5",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { children, variant = "primary", onClick, className, type = "button", disabled, magnetic = variant === "primary", icon, ...rest },
  _ref,
) {
  const reduced = useReducedMotion();
  const controls = useAnimationControls();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, spring.smooth);
  const y = useSpring(my, spring.smooth);
  const el = useRef<HTMLButtonElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (!magnetic || reduced || e.pointerType !== "mouse" || !el.current) return;
    const r = el.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    mx.set(dx * 6);
    my.set(dy * 6);
  };
  const reset = () => { mx.set(0); my.set(0); };

  const handle = () => {
    if (disabled) return;
    if (variant === "primary" && !reduced) {
      // anticipation: dip 2px for 80ms, then launch
      void controls.start({ y: [0, 2, -1, 0], transition: { duration: 0.32, times: [0, 0.25, 0.6, 1] } });
      window.setTimeout(() => onClick?.(), 80);
    } else onClick?.();
  };

  return (
    <motion.button
      ref={el}
      type={type}
      disabled={disabled}
      onClick={type === "submit" ? undefined : handle}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      whileTap={reduced ? { opacity: 0.85 } : press}
      transition={spring.bouncy}
      className={cn(
        "relative inline-flex min-h-[52px] select-none items-center justify-center gap-2 rounded-full px-7 font-body text-[15px] font-semibold tracking-[-0.01em] transition-[filter,border-color,background-color,opacity] duration-150 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        styles[variant],
        className,
      )}
      {...rest}
    >
      <motion.span animate={controls} className="inline-flex items-center gap-2">
        {children}
        {icon}
      </motion.span>
    </motion.button>
  );
});
