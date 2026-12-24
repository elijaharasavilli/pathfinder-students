/**
 * The only place the app touches persistent storage. Today: localStorage.
 * Firebase replaces this module later; keep the same load/save/clear shape.
 */
const PREFIX = "pf:v1:";
/** The example student (lib/demo.ts) lives in this tab only, under its own names. */
const DEMO_PREFIX = "pf:demo:";
const DEMO_FLAG = PREFIX + "demo";

export function isDemo(): boolean {
  try { return typeof window !== "undefined" && window.sessionStorage.getItem(DEMO_FLAG) === "1"; } catch { return false; }
}
export function setDemo(on: boolean) {
  try { if (on) window.sessionStorage.setItem(DEMO_FLAG, "1"); else window.sessionStorage.removeItem(DEMO_FLAG); } catch { /* ignore */ }
}
export function clearDemoData() {
  try { Object.keys(window.sessionStorage).filter((k) => k.startsWith(DEMO_PREFIX)).forEach((k) => window.sessionStorage.removeItem(k)); } catch { /* ignore */ }
}
/** Where a value is kept right now: the device for students, this tab for the example student. */
const box = () => (isDemo() ? { store: window.sessionStorage, prefix: DEMO_PREFIX } : { store: window.localStorage, prefix: PREFIX });

export function load<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const b = box();
    const raw = b.store.getItem(b.prefix + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function has(key: string) {
  try {
    if (typeof window === "undefined") return false;
    const b = box();
    return b.store.getItem(b.prefix + key) !== null;
  } catch {
    return false;
  }
}

export function save(key: string, value: unknown) {
  try {
    if (typeof window === "undefined") return;
    const b = box();
    b.store.setItem(b.prefix + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

export function clear(key: string) {
  try {
    if (typeof window === "undefined") return;
    const b = box();
    b.store.removeItem(b.prefix + key);
  } catch {
    /* ignore */
  }
}

/** Per-tab session flags (e.g. the launch screen shown once per session). */
export function loadSession(key: string): string | null {
  try { return typeof window === "undefined" ? null : window.sessionStorage.getItem(PREFIX + key); } catch { return null; }
}
export function saveSession(key: string, value: string) {
  try { if (typeof window !== "undefined") window.sessionStorage.setItem(PREFIX + key, value); } catch { /* ignore */ }
}
