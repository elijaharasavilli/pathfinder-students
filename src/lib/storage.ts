/**
 * The only place the app touches persistent storage. Today: localStorage.
 * Firebase replaces this module later; keep the same load/save/clear shape.
 */
const PREFIX = "pf:v1:";

export function load<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function has(key: string) {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function save(key: string, value: unknown) {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

export function clear(key: string) {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(PREFIX + key);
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
