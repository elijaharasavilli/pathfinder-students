import type { ReactNode } from "react";
import type { ShapeSpec } from "@/lib/particles/shapes";
import { useLenis } from "@/hooks/use-lenis";
import { AppFrame } from "./AppFrame";

/** A tab page: app frame plus room for the bottom nav and the phone's safe areas. */
export function TabScreen({ children, spec }: { children: ReactNode; spec?: ShapeSpec }) {
  useLenis();
  return (
    <AppFrame {...(spec ? { spec } : {})}>
      <div className="flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+120px)] pt-[max(env(safe-area-inset-top),24px)]">{children}</div>
    </AppFrame>
  );
}
