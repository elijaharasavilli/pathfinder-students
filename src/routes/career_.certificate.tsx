import { isDemo } from "@/lib/demo";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Award, Loader2, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CareerScreen, CopyButton } from "@/components/pf/CareerBits";
import { Button } from "@/components/pf/Button";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { useCareer } from "@/hooks/use-career";
import { pageHead } from "@/lib/meta";
import { certificateEligible, issueCertificate, loadCertificate, newCertId, type CertificateDoc } from "@/lib/showcase";

export const Route = createFileRoute("/career_/certificate")({
  head: () => pageHead("Certificate", "Your PathFinder completion certificate."),
  component: CertificatePage,
});

/** Print only the certificate card. */
const PRINT_CSS = `@media print { body * { visibility: hidden !important; } #pf-certificate, #pf-certificate * { visibility: visible !important; } #pf-certificate { position: fixed; inset: 0; margin: auto; width: 100%; max-width: none; border: 0; } }`;

function CertificatePage() {
  const { user } = useAuth();
  const { profile, plan, learn, career, updateCareer } = useApp();
  const c = useCareer();
  const [cert, setCert] = useState<(CertificateDoc & { issued: Date | null }) | null>(null);
  const [name, setName] = useState(profile.name);
  const [busy, setBusy] = useState(false);
  const eligible = certificateEligible(learn.doneCount, plan.length);
  const id = career.certificateId;

  useEffect(() => {
    if (!id) return undefined;
    let live = true;
    void loadCertificate(id).then((d) => { if (live) setCert(d); });
    return () => { live = false; };
  }, [id]);

  const claim = async () => {
    if (!user || isDemo() || !eligible || name.trim().length < 2) return;
    setBusy(true);
    const newId = newCertId();
    try {
      await issueCertificate({ uid: user.uid, id: newId, name: name.trim(), role: c.role1?.name ?? "Learning", days: plan.length, projects: c.projectNames.length });
      updateCareer((x) => ({ ...x, certificateId: newId }));
      toast.success("Congratulations! Your certificate is ready 🎉");
    } catch { toast.error("Couldn't create it. Check your internet and try again."); }
    finally { setBusy(false); }
  };

  const verifyUrl = id && typeof window !== "undefined" ? `${window.location.origin}/verify/${id}` : "";
  return (
    <CareerScreen label="— Certificate" title={["Finish your plan,", "earn your certificate."]} intro="Complete every day of your plan to get a certificate with an ID anyone can verify online.">
      <style>{PRINT_CSS}</style>
      {!id && !eligible && (
        <Card className="mt-6">
          <p className="text-[15px] font-semibold">{learn.doneCount} / {plan.length || "—"} days done</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/10"><motion.div className="h-full rounded-full bg-ember" initial={{ width: 0 }} animate={{ width: `${plan.length ? Math.min(100, (learn.doneCount / plan.length) * 100) : 0}%` }} /></div>
          <p className="mt-3 text-[13.5px] text-muted-foreground">Keep going — your certificate unlocks when you finish your {plan.length || ""}-day plan{plan.length && plan.length < 14 ? " (plans must be at least 14 days)" : ""}.</p>
        </Card>
      )}
      {!id && eligible && (
        <Card className="mt-6 border-ember/40">
          <p className="flex items-center gap-2 text-[16px] font-semibold"><Award className="size-5 text-ember" />You did it! Claim your certificate</p>
          <label className="mt-3 block text-[13px]">Name on the certificate (check the spelling — it can't be changed later)
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} className="mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60" />
          </label>
          <Button className="mt-4 w-full" onClick={() => void claim()} disabled={busy || name.trim().length < 2} icon={busy ? <Loader2 className="size-4 animate-spin" /> : undefined}>Claim certificate</Button>
        </Card>
      )}
      {id && (
        <>
          <div id="pf-certificate" className="mt-6 rounded-[22px] border-2 border-ember/50 bg-raised p-6 text-center shadow-ember sm:p-10">
            <img src="/icon.svg" alt="" width={48} height={48} className="mx-auto size-12 rounded-[14px]" />
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Certificate of completion</p>
            <p className="mt-5 font-display text-[clamp(28px,7vw,44px)] font-semibold leading-tight">{cert?.name ?? "…"}</p>
            <p className="mx-auto mt-3 max-w-[40ch] text-[15px] text-muted-foreground">has completed the {cert?.days ?? "…"}-day <b className="text-foreground">{cert?.role ?? "…"}</b> learning path{cert?.projects ? `, building ${cert.projects} project${cert.projects === 1 ? "" : "s"}` : ""}.</p>
            <p className="mt-6 font-mono text-[12px] text-muted-foreground">{id}{cert?.issued ? ` · ${cert.issued.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}` : ""}</p>
            <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">Verify: {verifyUrl}</p>
            <p className="mt-4 text-[13px] font-semibold text-ember-gradient">PathFinder</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <CopyButton text={verifyUrl} label="Copy verify link" />
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-border text-[14px] font-semibold"><Printer className="size-4" />Save as PDF</button>
          </div>
          <p className="mt-3 text-center text-[12.5px] text-muted-foreground">Tip: in the print window choose "Save as PDF". Add the ID to your resume and LinkedIn.</p>
        </>
      )}
    </CareerScreen>
  );
}
