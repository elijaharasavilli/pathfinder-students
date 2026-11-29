import { useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useEffect, useState } from "react";
import { TAB_PATHS } from "@/components/pf/BottomNav";
import { useAuth } from "@/context/auth";

/** The chat panel is downloaded only when the student first taps Bunny. */
const BunnyChat = lazy(() => import("./BunnyChat"));

/** Pages where Bunny stays hidden (welcome, sign-up, setup animations, admin). */
const HIDDEN = (p: string) => p === "/" || p === "/signup" || p.startsWith("/admin") || p.startsWith("/onboarding") || p === "/generating" || p === "/chosen" || p === "/icon-preview" || p.startsWith("/u/") || p.startsWith("/verify/");

/** Small Bunny bubble, bottom-right. Hops whenever you move to another page. */
export function BunnyButton() {
  const { user } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [hop, setHop] = useState(0);
  useEffect(() => { setHop((h) => h + 1); }, [path]);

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
            onClick={() => { setLoaded(true); setOpen(true); }}
            onPointerEnter={() => setLoaded(true)} // start downloading the chat on hover
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.9 }}
            className="fixed right-4 z-50 grid size-14 place-items-center rounded-full border border-ember/40 bg-raised/90 shadow-ember backdrop-blur"
            style={{ bottom: aboveNav ? "calc(env(safe-area-inset-bottom, 0px) + 96px)" : "calc(env(safe-area-inset-bottom, 0px) + 20px)" }}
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
