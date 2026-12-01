import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { z } from "zod";
import { AppFrame } from "@/components/pf/AppFrame";
import { Button } from "@/components/pf/Button";
import { MonoLabel } from "@/components/pf/Bits";
import { RevealText } from "@/components/pf/RevealText";
import { setPendingProfile } from "@/components/pf/CloudSync";
import { useApp } from "@/context/app-store";
import { friendlyAuthError, resetPassword, signInWithEmail, signInWithGoogle, signUpWithEmail } from "@/lib/auth";
import { passwordProblem, passwordStrength } from "@/lib/password";
import { dur, ease, listContainer, listItem } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PRIVACY_VERSION } from "@/lib/brand";

export const Route = createFileRoute("/signup")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signin" } => (s["mode"] === "signin" ? { mode: "signin" } : {}),
  head: () => ({
    meta: [
      { title: "Create your account — PathFinder" },
      { name: "description", content: "Start your PathFinder journey in under a minute." },
      { property: "og:title", content: "Create your account — PathFinder" },
      { property: "og:description", content: "Start your PathFinder journey in under a minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignUp,
});

const rules = {
  name: z.string().trim().min(2, "Tell us your name"),
  /** Optional: many students prefer not to share a phone number. */
  phone: z.string().trim().refine((v) => v === "" || /^\+?[0-9\s-]{10,15}$/.test(v), "Enter a 10-digit phone number, or leave it empty"),
  email: z.string().trim().email("That email doesn't look right"),
  /** New accounts: 8+ characters with a letter and a number (see lib/password.ts). */
  password: z.string().superRefine((pw, ctx) => { const p = passwordProblem(pw); if (p) ctx.addIssue({ code: "custom", message: p }); }),
};
/** Signing in: accept any existing password (older accounts may have 6 characters). */
const signinPassword = z.string().min(1, "Enter your password");
type Field = keyof typeof rules;
const SIGNUP_FIELDS: Field[] = ["name", "phone", "email", "password"];
const SIGNIN_FIELDS: Field[] = ["email", "password"];

function FloatingInput({ id, label, type, value, onChange, error, valid, shakeKey, inputMode, autoComplete, reveal, children }: {
  id: Field; label: string; type: string; value: string; onChange: (v: string) => void; error: string | null; valid: boolean; shakeKey: number;
  inputMode?: "tel" | "email" | "text"; autoComplete: string;
  /** Adds an eye button that shows/hides the password. */
  reveal?: boolean;
  children?: React.ReactNode;
}) {
  const [shown, setShown] = useState(false);
  return (
    <motion.div variants={listItem}>
      <div key={error ? shakeKey : "ok"} className={cn(error && "animate-shake")}>
        <div className={cn("group relative rounded-[20px] border bg-surface edge-highlight transition-colors duration-200", error ? "border-ember" : valid ? "border-success/50" : "border-border focus-within:border-foreground/30")}>
          <input
            id={id} type={reveal && shown ? "text" : type} value={value} placeholder=" " inputMode={inputMode} autoComplete={autoComplete}
            autoCapitalize={reveal ? "none" : undefined} autoCorrect={reveal ? "off" : undefined} spellCheck={reveal ? false : undefined}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
            className={cn("peer block h-[64px] w-full rounded-[20px] bg-transparent px-5 pb-2 pt-6 font-body text-[16px] text-foreground outline-hidden", reveal ? "pr-24" : "pr-12")}
          />
          <label htmlFor={id} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 font-body text-[15px] text-muted-foreground transition-all duration-200 peer-focus:top-4 peer-focus:text-[11px] peer-focus:font-mono peer-focus:uppercase peer-focus:tracking-[0.12em] peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-mono peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-[0.12em]">
            {label}
          </label>
          {reveal && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShown((s) => !s)}
              aria-label={shown ? "Hide password" : "Show password"}
              aria-pressed={shown}
              aria-controls={id}
              className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={shown ? "hide" : "show"} initial={{ opacity: 0, scale: 0.6, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, rotate: 20 }} transition={{ duration: dur.small, ease: ease.enter }} className="grid place-items-center">
                  {shown ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </motion.span>
              </AnimatePresence>
            </button>
          )}
          <svg viewBox="0 0 24 24" className={cn("absolute top-1/2 size-5 -translate-y-1/2 text-success", reveal ? "right-14" : "right-4")} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={false} animate={{ pathLength: valid ? 1 : 0, opacity: valid ? 1 : 0 }} transition={{ duration: dur.medium, ease: ease.enter }} />
          </svg>
        </div>
      </div>
      {error && <p id={`${id}-err`} className="mt-2 px-2 text-[13px] text-ember">{error}</p>}
      {children}
    </motion.div>
  );
}

const LEVEL_STYLE = ["", "bg-ember", "bg-xp", "bg-info", "bg-success"] as const;
const LEVEL_TEXT = ["", "text-ember", "text-xp", "text-info", "text-success"] as const;

/** 4 bars that fill and change colour as the password gets stronger. */
function StrengthMeter({ password }: { password: string }) {
  const { level, label } = passwordStrength(password);
  const hint = passwordProblem(password);
  return (
    <AnimatePresence initial={false}>
      {password && (
        <motion.div
          key="meter"
          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
          transition={{ duration: dur.small, ease: ease.enter }}
          className="overflow-hidden px-2 pt-3"
          aria-live="polite"
        >
          <div className="grid grid-cols-4 gap-1.5" aria-hidden>
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
                <motion.span
                  className={cn("block h-full rounded-full", LEVEL_STYLE[level])}
                  initial={false}
                  animate={{ width: i <= level ? "100%" : "0%" }}
                  transition={{ duration: dur.medium, ease: ease.enter, delay: (i - 1) * 0.04 }}
                />
              </span>
            ))}
          </div>
          <p className="mt-2 flex items-center justify-between gap-3 text-[12.5px]">
            {/* The rule that's missing already shows in red above, so only give tips here. */}
            <span className="text-muted-foreground">{hint ? "" : level < 4 ? "Tip: 12+ characters with a capital or symbol is strongest" : "Great password"}</span>
            <span className={cn("shrink-0 font-mono text-[11px] uppercase tracking-[0.12em]", LEVEL_TEXT[level])}>{label}</span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SignUp() {
  const { mode } = Route.useSearch();
  const signin = mode === "signin";
  const fields = signin ? SIGNIN_FIELDS : SIGNUP_FIELDS;
  const { profile, updateCareer } = useApp();
  // Consent (sign-up only): Privacy Policy, plus a parent/guardian for students under 18.
  const [agree, setAgree] = useState(false);
  const [under18, setUnder18] = useState(false);
  const [parent, setParent] = useState(false);
  const consentOk = signin || (agree && (!under18 || parent));
  const needConsent = () => {
    if (consentOk) {
      if (!signin) updateCareer((c) => ({ ...c, consent: { version: PRIVACY_VERSION, at: new Date().toISOString(), under18, parent: under18 ? parent : false } }));
      return false;
    }
    setShake((s) => s + 1);
    toast.error(!agree ? "Please agree to the Privacy Policy to continue." : "A parent or guardian needs to agree for students under 18.");
    return true;
  };
  const [values, setValues] = useState({ ...profile, password: "" });
  const [touched, setTouched] = useState<Record<Field, boolean>>({ name: false, phone: false, email: false, password: false });
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState<"email" | "google" | null>(null);

  const check = (f: Field) => (signin && f === "password" ? signinPassword : rules[f]).safeParse(values[f]);
  const errorFor = (f: Field) => (touched[f] ? (check(f).success ? null : (check(f).error?.issues[0]?.message ?? "Invalid")) : null);
  const validFor = (f: Field) => check(f).success;

  const fail = (err: unknown) => {
    setPendingProfile(null);
    setBusy(null);
    setShake((s) => s + 1);
    toast.error(friendlyAuthError(err));
  };

  // After success, the app moves you on automatically (to onboarding, or back to where you left off).
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setTouched({ name: true, phone: true, email: true, password: true });
    if (!fields.every(validFor)) { setShake((s) => s + 1); return; }
    if (needConsent()) return;
    setBusy("email");
    try {
      if (signin) {
        await signInWithEmail(values.email, values.password);
      } else {
        setPendingProfile({ name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim() });
        await signUpWithEmail({ name: values.name, phone: values.phone, email: values.email, password: values.password });
      }
    } catch (err) { fail(err); }
  };

  const google = async () => {
    if (busy) return;
    if (needConsent()) return;
    setBusy("google");
    try {
      const u = await signInWithGoogle();
      if (u === null) return; // switching to Google's page (redirect)
    } catch (err) { fail(err); }
  };

  const forgot = async () => {
    setTouched((t) => ({ ...t, email: true }));
    if (!validFor("email")) { setShake((s) => s + 1); toast("Type your email first, then tap “Forgot password?”"); return; }
    try {
      await resetPassword(values.email);
      toast.success("Password reset email sent", { description: "Check your inbox (and spam folder)." });
    } catch (err) { toast.error(friendlyAuthError(err)); }
  };

  const set = (f: Field) => (v: string) => {
    setValues((x) => ({ ...x, [f]: v }));
    if (v.length > 2) setTouched((t) => ({ ...t, [f]: true }));
  };

  return (
    <AppFrame>
      <div className="flex items-center justify-between px-6 pt-6">
        <Link to="/" aria-label="Back" className="grid size-12 place-items-center rounded-full border border-border bg-surface/60 edge-highlight">
          <ArrowLeft className="size-[18px]" />
        </Link>
        <MonoLabel>— {signin ? "Welcome back" : "Account · 01 / 02"}</MonoLabel>
      </div>
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col px-6 pb-8 pt-10">
        <RevealText key={signin ? "in" : "up"} lines={signin ? ["Good to see", "you again."] : ["Let's start", "your path."]} className="display-hero text-[52px]" />
        <p className="mt-4 text-[15px] text-muted-foreground">{signin ? "Sign in to continue your plan on any device." : "Create your account. Your progress is saved safely online."}</p>
        <motion.div key={signin ? "in-f" : "up-f"} variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3">
          {!signin && <FloatingInput id="name" label="Full name" type="text" autoComplete="name" value={values.name} onChange={set("name")} error={errorFor("name")} valid={validFor("name")} shakeKey={shake} />}
          {!signin && <FloatingInput id="phone" label="Phone number (optional)" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} error={errorFor("phone")} valid={validFor("phone")} shakeKey={shake} />}
          <FloatingInput id="email" label="Email" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set("email")} error={errorFor("email")} valid={validFor("email")} shakeKey={shake} />
          <FloatingInput id="password" label="Password" type="password" reveal autoComplete={signin ? "current-password" : "new-password"} value={values.password} onChange={set("password")} error={errorFor("password")} valid={validFor("password")} shakeKey={shake}>
            {!signin && <StrengthMeter password={values.password} />}
          </FloatingInput>
        </motion.div>
        {signin && (
          <button type="button" onClick={() => void forgot()} className="mt-3 self-end px-1 py-2 text-[13px] font-semibold text-muted-foreground hover:text-foreground">
            Forgot password?
          </button>
        )}

        {signin ? (
          <p className="mt-4 text-[12.5px] text-muted-foreground">By continuing you agree to our <Link to="/privacy" className="font-semibold text-foreground underline-offset-4 hover:underline">Privacy Policy</Link>.</p>
        ) : (
          <fieldset className="mt-5 space-y-2.5 text-[14px]">
            <legend className="sr-only">Consent</legend>
            <label className="flex min-h-11 items-start gap-3"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-5 accent-[var(--color-ember)]" />
              <span>I agree to the <Link to="/privacy" className="font-semibold underline underline-offset-4">Privacy Policy</Link>.</span></label>
            <label className="flex min-h-11 items-start gap-3"><input type="checkbox" checked={under18} onChange={(e) => { setUnder18(e.target.checked); if (!e.target.checked) setParent(false); }} className="mt-0.5 size-5 accent-[var(--color-ember)]" />
              <span>I am under 18.</span></label>
            {under18 && (
              <label className="flex min-h-11 items-start gap-3 rounded-[12px] border border-xp/40 bg-xp/10 p-3"><input type="checkbox" checked={parent} onChange={(e) => setParent(e.target.checked)} className="mt-0.5 size-5 accent-[var(--color-ember)]" />
                <span>My parent or guardian has read the Privacy Policy and agrees that I can use PathFinder.</span></label>
            )}
          </fieldset>
        )}

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="mono-label text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <Button variant="secondary" className="w-full" onClick={() => void google()} disabled={!!busy} aria-label="Continue with Google">
          {busy === "google" ? <Loader2 className="size-[18px] animate-spin" /> : (
            <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
              <path fill="currentColor" d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.68 3.7 14.55 2.75 12 2.75 6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25c5.34 0 8.88-3.75 8.88-9.04 0-.6-.07-1.07-.15-1.53z" />
            </svg>
          )}
          Continue with Google
        </Button>

        <div className="mt-auto pt-8">
          <Button type="submit" className="w-full" disabled={!!busy} icon={busy === "email" ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}>
            {signin ? "Sign in" : "Create account"}
          </Button>
          <p className="mt-4 text-center text-[14px] text-muted-foreground">
            {signin ? "New here? " : "Already have an account? "}
            <Link to="/signup" search={signin ? {} : { mode: "signin" }} className="font-semibold text-foreground underline-offset-4 hover:underline">
              {signin ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </div>
      </form>
    </AppFrame>
  );
}
