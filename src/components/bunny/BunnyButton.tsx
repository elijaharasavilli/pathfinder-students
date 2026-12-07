import { useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValue, type PanInfo } from "framer-motion";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { load, save } from "@/lib/storage";
import { TAB_PATHS } from "@/components/pf/BottomNav";
import { useAuth } from "@/context/auth";

/** The chat panel is downloaded only when the student first taps Bunny. */
const BunnyChat = lazy(() => import("./BunnyChat"));

/** Pages where Bunny stays hidden (welcome, sign-up, setup animations, admin). */
const HIDDEN = (p: string) => p === "/" || p === "/signup" || p.startsWith("/admin") || p.startsWith("/onboarding") || p === "/generating" || p === "/chosen" || p === "/icon-preview" || p.startsWith("/u/") || p.startsWith("/verify/");

/** Where the student parked Bunny: left or right edge, and how far down the screen (0–1). */
export type BunnySpot = { side: "left" | "right"; top: number };
const SIZE = 56;
/** Snap a drop point to the nearest side, keeping Bunny clear of the top bar and bottom navigation. */
export function snapSpot(x: number, y: number, width: number, height: number): BunnySpot {
  const minTop = 0.06, maxTop = Math.max(minTop, (height - SIZE - 100) / height);
  return { side: x < width / 2 ? "left" : "right", top: Math.min(maxTop, Math.max(minTop, (y - SIZE / 2) / height)) };
}

/** Small Bunny bubble. Drag it anywhere — it snaps to the nearest side and remembers the spot. Hops on every page change. */
export function BunnyButton() {
  const { user } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [hop, setHop] = useState(0);
  const [spot, setSpot] = useState<BunnySpot | null>(() => load<BunnySpot | null>("bunnySpot", null));
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  useEffect(() => { setHop((h) => h + 1); }, [path]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const next = snapSpot(info.point.x - window.scrollX, info.point.y - window.scrollY, window.innerWidth, window.innerHeight);
    x.set(0); y.set(0);
    setSpot(next); save("bunnySpot", next);
    setHop((h) => h + 1); // little landing hop
  };

  if (!user || HIDDEN(path)) return null;
  const aboveNav = TAB_PATHS.includes(path);
  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="bunny"
            type="button"
            aria-label="Ask Bunny, your AI helper"
            data-tour="bunny"
            onClick={() => { if (dragged.current) return; setLoaded(true); setOpen(true); }}
            drag dragMomentum={false} dragElastic={0.1} style={{ x, y, touchAction: "none", ...(spot
              ? { top: `${spot.top * 100}%`, [spot.side]: 16 }
              : { right: 16, bottom: aboveNav ? "calc(env(safe-area-inset-bottom, 0px) + 96px)" : "calc(env(safe-area-inset-bottom, 0px) + 20px)" }) }}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(e, info) => { onDragEnd(e, info); setTimeout(() => { dragged.current = false; }, 50); }}
            layout transition={{ layout: { type: "spring", stiffness: 420, damping: 32 } }}
            onPointerEnter={() => setLoaded(true)} // start downloading the chat on hover
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.9 }}
            className="fixed z-50 grid size-14 cursor-grab place-items-center rounded-full border border-ember/40 bg-raised/90 shadow-ember backdrop-blur active:cursor-grabbing"
          >
            <motion.img
              key={hop}
              src="/bunny/idle.webp" alt="" width={44} height={44} draggable={false}
              className="size-11 select-none"
              initial={{ y: 0, scaleY: 1 }}
              animate={{ y: [0, -14, 0, -5, 0], scaleY: [1, 1.06, 0.9, 1.02, 1], scaleX: [1, 0.96, 1.08, 0.99, 1] }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          </motion.button>
        )}
      </AnimatePresence>
      {loaded && (
        <Suspense fallback={null}>
          <BunnyChat open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
