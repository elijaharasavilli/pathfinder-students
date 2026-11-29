import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { completeRedirectSignIn, watchAuth } from "@/lib/auth";
import { checkIsAdmin } from "@/lib/adminCloud";
import { watchMyAccess, type AccessMode } from "@/lib/promptAccess";

/**
 * Who is signed in. `ready` turns true once Firebase has answered
 * (signed in or not), so screens never flash the wrong page.
 */
type AuthState = {
  ready: boolean;
  user: User | null;
  /** null while checking, then true/false. */
  isAdmin: boolean | null;
  /** Expert-prompt access set by the admin ("auto" = unlocks after 4 learning days). */
  promptMode: AccessMode;
};

const Ctx = createContext<AuthState>({ ready: false, user: null, isAdmin: null, promptMode: "auto" });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [promptMode, setPromptMode] = useState<AccessMode>("auto");

  useEffect(() => {
    // Firebase only runs in the browser: start it here, never during server rendering.
    let alive = true;
    let stop = () => {};
    try {
      completeRedirectSignIn().catch((err) => console.warn("[auth] redirect sign-in failed", err));
      stop = watchAuth((u) => {
        if (!alive) return;
        setUser(u);
        setReady(true);
        setIsAdmin(u ? null : false);
        if (u) void checkIsAdmin(u.uid).then((ok) => { if (alive) setIsAdmin(ok); });
      });
    } catch (err) {
      // Firebase couldn't start (very old browser or blocked script): keep the app usable.
      console.error("[auth] Firebase failed to start", err);
      setReady(true);
      setIsAdmin(false);
    }
    return () => { alive = false; stop(); };
  }, []);

  // Live access updates: when the admin unlocks prompts, the student's app unlocks instantly.
  useEffect(() => {
    if (!user) { setPromptMode("auto"); return undefined; }
    try { return watchMyAccess(user.uid, setPromptMode); } catch { return undefined; }
  }, [user]);

  const value = useMemo(() => ({ ready, user, isAdmin, promptMode }), [ready, user, isAdmin, promptMode]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
