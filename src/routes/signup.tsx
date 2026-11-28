import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { AppFrame } from "@/components/pf/AppFrame";
import { Button } from "@/components/pf/Button";
import { MonoLabel } from "@/components/pf/Bits";
import { RevealText } from "@/components/pf/RevealText";
import { useApp } from "@/context/app-store";
import { dur, ease, listContainer, listItem } from "@/lib/motion";
import { cn } from "@/lib/utils";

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
  phone: z.string().trim().regex(/^\+?[0-9\s-]{10,15}$/, "Enter a 10-digit phone number"),
  email: z.string().trim().email("That email doesn't look right"),
};
type Field = keyof typeof rules;

function FloatingInput({ id, label, type, value, onChange, error, valid, shakeKey, inputMode, autoComplete }: {
  id: Field; label: string; type: string; value: string; onChange: (v: string) => void; error: string | null; valid: boolean; shakeKey: number;
  inputMode?: "tel" | "email" | "text"; autoComplete: string;
}) {
  return (
    <motion.div variants={listItem}>
      <div key={error ? shakeKey : "ok"} className={cn(error && "animate-shake")}>
        <div className={cn("group relative rounded-[20px] border bg-surface edge-highlight transition-colors duration-200", error ? "border-ember" : valid ? "border-success/50" : "border-border focus-within:border-foreground/30")}>
          <input
            id={id} type={type} value={value} placeholder=" " inputMode={inputMode} autoComplete={autoComplete}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
            className="peer block h-[64px] w-full rounded-[20px] bg-transparent px-5 pb-2 pt-6 pr-12 font-body text-[16px] text-foreground outline-hidden"
          />
          <label htmlFor={id} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 font-body text-[15px] text-muted-foreground transition-all duration-200 peer-focus:top-4 peer-focus:text-[11px] peer-focus:font-mono peer-focus:uppercase peer-focus:tracking-[0.12em] peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-mono peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-[0.12em]">
            {label}
          </label>
          <svg viewBox="0 0 24 24" className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-success" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={false} animate={{ pathLength: valid ? 1 : 0, opacity: valid ? 1 : 0 }} transition={{ duration: dur.medium, ease: ease.enter }} />
          </svg>
        </div>
      </div>
      {error && <p id={`${id}-err`} className="mt-2 px-2 text-[13px] text-ember">{error}</p>}
    </motion.div>
  );
}

function SignUp() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { profile, setProfile } = useApp();
  const [values, setValues] = useState(profile);
  const [touched, setTouched] = useState<Record<Field, boolean>>({ name: false, phone: false, email: false });
  const [shake, setShake] = useState(0);

  const check = (f: Field) => rules[f].safeParse(values[f]);
  const errorFor = (f: Field) => (touched[f] ? (check(f).success ? null : (check(f).error?.issues[0]?.message ?? "Invalid")) : null);
  const validFor = (f: Field) => check(f).success;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true });
    if ((Object.keys(rules) as Field[]).every(validFor)) {
      setProfile(values);
      void navigate({ to: "/onboarding/$step", params: { step: "1" } });
    } else setShake((s) => s + 1);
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
        <MonoLabel>— {mode === "signin" ? "Welcome back" : "Account · 01 / 02"}</MonoLabel>
      </div>
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col px-6 pb-8 pt-10">
        <RevealText lines={mode === "signin" ? ["Good to see", "you again."] : ["Let's start", "your path."]} className="display-hero text-[52px]" />
        <p className="mt-4 text-[15px] text-muted-foreground">Three details. That's all we need to build your plan.</p>
        <motion.div variants={listContainer} initial="hidden" animate="show" className="mt-8 flex flex-col gap-3">
          <FloatingInput id="name" label="Full name" type="text" autoComplete="name" value={values.name} onChange={set("name")} error={errorFor("name")} valid={validFor("name")} shakeKey={shake} />
          <FloatingInput id="phone" label="Phone number" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} error={errorFor("phone")} valid={validFor("phone")} shakeKey={shake} />
          <FloatingInput id="email" label="Email" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set("email")} error={errorFor("email")} valid={validFor("email")} shakeKey={shake} />
        </motion.div>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="mono-label text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <Button variant="secondary" className="w-full" onClick={() => {}} aria-label="Continue with Google">
          <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
            <path fill="currentColor" d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.68 3.7 14.55 2.75 12 2.75 6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25c5.34 0 8.88-3.75 8.88-9.04 0-.6-.07-1.07-.15-1.53z" />
          </svg>
          Continue with Google
        </Button>

        <div className="mt-auto pt-8">
          <Button type="submit" className="w-full" icon={<ArrowRight className="size-4" />}>Continue</Button>
        </div>
      </form>
    </AppFrame>
  );
}
