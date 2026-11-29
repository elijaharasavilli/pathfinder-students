import { MotionConfig } from "framer-motion";
import { useSyncExternalStore, type ReactNode } from "react";
import { isLite, subscribeLite } from "@/lib/device";

/** Live Lite-mode flag (false during server rendering). */
export function useLite() {
  return useSyncExternalStore(subscribeLite, isLite, () => false);
}

/** In Lite mode every animation becomes a simple fade; otherwise follow the phone's own setting. */
export function LiteMotion({ children }: { children: ReactNode }) {
  const lite = useLite();
  return <MotionConfig reducedMotion={lite ? "always" : "user"}>{children}</MotionConfig>;
}
