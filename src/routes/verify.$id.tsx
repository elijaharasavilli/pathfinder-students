import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Loader2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { loadCertificate, type CertificateDoc } from "@/lib/showcase";

export const Route = createFileRoute("/verify/$id")({
  head: () => ({ meta: [{ title: "Verify a PathFinder certificate" }] }),
  component: VerifyPage,
});

/** Anyone (e.g. a recruiter or HOD) can check a certificate ID here. */
function VerifyPage() {
  const { id } = Route.useParams();
  const [c, setC] = useState<(CertificateDoc & { issued: Date | null }) | null | "loading">("loading");
  useEffect(() => {
    let live = true;
    loadCertificate(id.toUpperCase()).then((d) => live && setC(d)).catch(() => live && setC(null));
    return () => { live = false; };
  }, [id]);
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-[460px] rounded-[24px] border border-border bg-surface p-6 text-center">
        {c === "loading" ? <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" /> : c ? (
          <>
            <BadgeCheck className="mx-auto size-12 text-success" />
            <p className="mt-3 font-display text-[26px] font-semibold">Valid certificate</p>
            <p className="mt-4 text-[18px] font-semibold">{c.name}</p>
            <p className="mt-1 text-[15px] text-muted-foreground">completed the {c.days}-day <b className="text-foreground">{c.role}</b> learning path{c.projects ? ` with ${c.projects} project${c.projects === 1 ? "" : "s"}` : ""} on PathFinder.</p>
            <p className="mt-4 font-mono text-[12px] text-muted-foreground">{c.id}{c.issued ? ` · issued ${c.issued.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}` : ""}</p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto size-12 text-ember" />
            <p className="mt-3 font-display text-[24px] font-semibold">Not found</p>
            <p className="mt-2 text-[14px] text-muted-foreground">No PathFinder certificate has the ID <span className="font-mono">{id}</span>. Check the ID and try again.</p>
          </>
        )}
        <Link to="/" className="mt-6 inline-block text-[13px] text-ember">About PathFinder</Link>
      </div>
    </main>
  );
}
