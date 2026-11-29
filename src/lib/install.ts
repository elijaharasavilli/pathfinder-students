import { useSyncExternalStore } from "react";
import { isoDate } from "./progress";
import { load, save } from "./storage";

/** Browser install prompt (Android / laptop Chrome, Edge). */
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
let deferred: BIP | null = null;
let installed = false;
const ls = new Set<() => void>();
const emit = () => ls.forEach((l) => l());
let wired = false;

function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  installed = load<boolean>("installed", false) || isStandalone();
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as BIP; emit(); });
  window.addEventListener("appinstalled", () => { installed = true; deferred = null; save("installed", true); emit(); });
}
export function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
export function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
export function isAndroid() {
  return typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);
}

export type InstallState = { canPrompt: boolean; installed: boolean; ios: boolean; ready: boolean };
const SERVER: InstallState = { canPrompt: false, installed: false, ios: false, ready: false };
let snap: InstallState = SERVER;
function get(): InstallState {
  wire();
  const next = { canPrompt: !!deferred, installed, ios: isIos(), ready: true };
  if (next.canPrompt !== snap.canPrompt || next.installed !== snap.installed || next.ios !== snap.ios || !snap.ready) snap = next;
  return snap;
}
export function useInstall() {
  return useSyncExternalStore((l) => { wire(); ls.add(l); return () => ls.delete(l); }, get, () => SERVER);
}
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const d = deferred;
  await d.prompt();
  const { outcome } = await d.userChoice;
  deferred = null;
  if (outcome === "accepted") { installed = true; save("installed", true); }
  emit();
  return outcome === "accepted";
}

/** Home card: at most once a day, and never in the installed standalone app. */
export const shouldShowInstallCard = (s: InstallState, dismissedOn: string | null, today: string, standalone = isStandalone()) => s.ready && !standalone && dismissedOn !== today;
export const installDismissedOn = () => load<string | null>("install-dismissed", null);
export const dismissInstallCard = () => save("install-dismissed", isoDate(new Date()));
