import { forwardRef } from "react";
import { TYPES, type TypeId } from "@/data/thinkingTypes";

/** Branded result card rendered off-screen and turned into an image for sharing. */
export const ShareCard = forwardRef<HTMLDivElement, { primary: TypeId; secondary: TypeId; balanced: boolean; topRole: string }>(function ShareCard({ primary, secondary, balanced, topRole }, ref) {
  const P = TYPES[primary], S = TYPES[secondary];
  return (
    <div ref={ref} style={{ width: 540, height: 960, background: "radial-gradient(60% 45% at 50% 38%, rgba(255,77,109,0.35), transparent 70%), #08090B", color: "#F4F2EE", padding: 56, display: "flex", flexDirection: "column", fontFamily: "Plus Jakarta Sans, sans-serif" }}>
      <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 14, letterSpacing: "0.12em", color: "#8A8E96" }}>— MY PATHFINDER RESULT</div>
      <div style={{ marginTop: 120, width: 140, height: 140, borderRadius: 40, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#FF4D6D,#FF8A5B)", boxShadow: "0 30px 80px -20px rgba(255,77,109,0.7)" }}>
        <P.icon size={72} color="#08090B" strokeWidth={2} />
      </div>
      <div style={{ marginTop: 48, fontFamily: "Bricolage Grotesque, sans-serif", fontWeight: 600, fontSize: 64, lineHeight: 0.95, letterSpacing: "-0.03em" }}>
        {balanced ? <>I'm balanced between {P.name} and <span style={{ color: "#FF8A5B" }}>{S.name}</span></> : <>I'm {/^[AEIOU]/.test(P.name) ? "an" : "a"} {P.name} with {/^[AEIOU]/.test(S.name) ? "an" : "a"} <span style={{ color: "#FF8A5B" }}>{S.name} side</span></>}
      </div>
      <div style={{ marginTop: 40, fontSize: 18, color: "#8A8E96" }}>Top role for me</div>
      <div style={{ marginTop: 8, fontSize: 30, fontWeight: 700 }}>{topRole}</div>
      <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: 9, background: "linear-gradient(135deg,#FF4D6D,#FF8A5B)" }} />
        <div style={{ fontFamily: "Bricolage Grotesque, sans-serif", fontWeight: 600, fontSize: 26 }}>PathFinder</div>
        <div style={{ marginLeft: "auto", fontFamily: "JetBrains Mono, monospace", fontSize: 13, color: "#8A8E96", letterSpacing: "0.12em" }}>FIND YOUR PATH</div>
      </div>
    </div>
  );
});
