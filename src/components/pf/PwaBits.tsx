import { AnimatePresence, motion } from "framer-motion";
import { Download, Monitor, MoreVertical, PlusSquare, Share, Smartphone, WifiOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { MonoLabel } from "./Bits";
import { dismissInstallCard, installDismissedOn, isAndroid, isIos, promptInstall, shouldShowInstallCard, useInstall } from "@/lib/install";
import { isoDate } from "@/lib/progress";
import { setupServiceWorker } from "@/lib/pwa";
import { saveSession } from "@/lib/storage";
import { dur, ease, spring } from "@/lib/motion";

export const ICON_PATH = "M140 410 C 250 410 372 378 372 304 C 372 232 140 254 140 180 C 140 128 214 112 300 112";

/** The app icon as inline SVG (S-path rising to a golden dot). */
export function IconMark({ size = 96, className, bg = true }: { size?: number; className?: string; bg?: boolean }) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} className={className} aria-hidden>
      <defs>
        <radialGradient id="pf-i-bg" cx="50%" cy="58%" r="75%"><stop offset="0" stopColor="#3A1410" /><stop offset="0.45" stopColor="#160A0B" /><stop offset="1" stopColor="#08090B" /></radialGradient>
        <linearGradient id="pf-i-path" x1="140" y1="410" x2="372" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FF4D6D" /><stop offset="0.55" stopColor="#FF8A5B" /><stop offset="1" stopColor="#FFB547" /></linearGradient>
        <radialGradient id="pf-i-dot" cx="50%" cy="45%" r="55%"><stop offset="0" stopColor="#FFF1C2" /><stop offset="0.45" stopColor="#FFC23C" /><stop offset="1" stopColor="#F59E0B" /></radialGradient>
        <radialGradient id="pf-i-halo"><stop offset="0" stopColor="#FFC23C" stopOpacity="0.75" /><stop offset="1" stopColor="#FFC23C" stopOpacity="0" /></radialGradient>
        <filter id="pf-i-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      {bg && <rect width="512" height="512" fill="url(#pf-i-bg)" />}
      <path className="pf-draw" pathLength={1} d={ICON_PATH} fill="none" stroke="#FF5A4E" strokeOpacity="0.55" strokeWidth="72" strokeLinecap="round" filter="url(#pf-i-glow)" />
      <path className="pf-draw" pathLength={1} d={ICON_PATH} fill="none" stroke="url(#pf-i-path)" strokeWidth="54" strokeLinecap="round" />
      <path className="pf-draw" pathLength={1} d={ICON_PATH} fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="10" strokeLinecap="round" transform="translate(-4 -6)" />
      <g className="pf-dot">
        <circle cx="374" cy="112" r="78" fill="url(#pf-i-halo)" />
        <circle cx="374" cy="112" r="38" fill="url(#pf-i-dot)" />
      </g>
    </svg>
  );
}

/** Launch screen: path draws, dot lights, name fades in, then the app. Once per session, under 1.5s. */
export function LaunchScreen() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    saveSession("launch", "1");
    const t = window.setTimeout(() => setGone(true), 1500);
    return () => window.clearTimeout(t);
  }, []);
  if (gone) return null;
  return (
    <div className="pf-launch fixed inset-0 z-[100] grid place-items-center bg-background" aria-hidden>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklab,var(--ember-a)_22%,transparent),transparent_55%)]" />
      <div className="relative flex flex-col items-center">
        <IconMark size={132} bg={false} />
        <span className="pf-word mt-4 font-display text-[34px] font-semibold tracking-[-0.03em] text-foreground">PathFinder</span>
      </div>
    </div>
  );
}

/** Registers the offline worker (published site only) and shows the offline banner. */
export function PwaLayer() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    void setupServiceWorker();
    const on = () => setOffline(!navigator.onLine);
    on();
    window.addEventListener("online", on); window.addEventListener("offline", on);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", on); };
  }, []);
  return (
    <AnimatePresence>
      {offline && (
        <motion.div role="status" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }} transition={spring.smooth}
          className="fixed inset-x-0 top-0 z-[60] mx-auto w-full max-w-[480px] px-4 pt-[max(env(safe-area-inset-top),10px)]">
          <div className="flex items-center gap-3 rounded-full border border-border bg-raised px-4 py-2.5 text-[13px] edge-highlight">
            <WifiOff className="size-4 shrink-0 text-xp" />
            <span className="min-w-0">You're offline. Your progress is saved on this device.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Manual install steps when the browser has no automatic prompt available. */
export function InstallGuide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ios = isIos();
  const android = isAndroid();
  const title = ios ? "Install on iPhone" : android ? "Install on Android" : "Install on laptop";
  const steps = ios ? [
    { icon: Share, t: "Tap Share in Safari", d: "The Share button is at the bottom of Safari (or top on iPad)." },
    { icon: PlusSquare, t: "Choose “Add to Home Screen”", d: "Scroll down the list if you don't see it." },
    { icon: Smartphone, t: "Tap Add", d: "PathFinder appears on your home screen like an app." },
  ] : android ? [
    { icon: MoreVertical, t: "Open Chrome’s ⋮ menu", d: "Find the three dots at the top right of Chrome." },
    { icon: Download, t: "Tap “Install app” or “Add to Home screen”", d: "The wording depends on your Chrome version." },
    { icon: Smartphone, t: "Confirm Install or Add", d: "PathFinder appears on your home screen like an app." },
  ] : [
    { icon: Monitor, t: "Open PathFinder in Chrome or Edge", d: "Use the published PathFinder website on your laptop." },
    { icon: Download, t: "Click the install icon in the address bar", d: "It appears at the right end of the address bar when installation is available." },
    { icon: PlusSquare, t: "Click Install", d: "PathFinder opens in its own app window." },
  ];
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <ol className="mt-2 space-y-3">
        {steps.map((s, i) => (
          <motion.li key={s.t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.045, duration: dur.medium, ease: ease.enter }}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[18px] border border-border bg-surface p-4">
            <span className="grid size-12 place-items-center rounded-[14px] bg-info/15 text-info"><s.icon className="size-5" /></span>
            <span className="min-w-0"><MonoLabel>Step {String(i + 1).padStart(2, "0")}</MonoLabel><span className="block text-[15px] font-semibold text-foreground">{s.t}</span><span className="block text-[13px]">{s.d}</span></span>
          </motion.li>
        ))}
      </ol>
      {ios && <p className="mt-4 text-[13px]">Open PathFinder in Safari to see the Share button.</p>}
    </BottomSheet>
  );
}

/** One "Install" action that picks the right path for the device. */
export function useInstallAction() {
  const s = useInstall();
  const [guide, setGuide] = useState(false);
  const run = async () => {
    if (s.canPrompt) { await promptInstall(); return; }
    setGuide(true);
  };
  return { s, run, guide, closeGuide: () => setGuide(false) };
}

export function InstallCard() {
  const { s, run, guide, closeGuide } = useInstallAction();
  const [dismissed, setDismissed] = useState<string | null>("pending");
  useEffect(() => setDismissed(installDismissedOn()), []);
  const show = dismissed !== "pending" && shouldShowInstallCard(s, dismissed, isoDate(new Date()));
  return (
    <>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginTop: 0 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-5 overflow-hidden">
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[20px] border border-border bg-surface p-4 edge-highlight">
              <img src="/icon-192.png" alt="" width={48} height={48} className="size-12 rounded-[14px]" />
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold">Install PathFinder</span>
                <span className="block text-[13px] text-muted-foreground">Open it from your home screen, even offline.</span>
              </span>
              <button type="button" onClick={() => { dismissInstallCard(); setDismissed(isoDate(new Date())); }} className="grid size-11 place-items-center rounded-full text-muted-foreground" aria-label="Dismiss install card"><X className="size-4" /></button>
              <Button variant="secondary" onClick={() => void run()} icon={<Download className="size-4" />} className="col-span-3 w-full" magnetic={false}>{s.canPrompt ? "Install app" : "Show me how"}</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <InstallGuide open={guide} onClose={closeGuide} />
    </>
  );
}
