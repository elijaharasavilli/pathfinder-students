import { useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/context/auth";
import { DEMO_USER, endDemo } from "@/lib/demo";

/** Always visible while someone looks around as the example student, so nobody mistakes it for their own plan. */
export function DemoBar() {
  const { user } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (user !== DEMO_USER || path === "/" || path === "/signup") return null;
  return (
    <div role="note" className="relative z-40 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-border bg-raised px-4 py-1.5 text-center text-[13px]">
      <span>Example student<span className="hidden md:inline">, so you can look around</span>. Nothing is saved.</span>
      <button type="button" onClick={() => endDemo()} className="min-h-10 font-semibold text-ember underline underline-offset-4">Make my own plan</button>
    </div>
  );
}
