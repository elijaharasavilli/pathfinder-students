import type { Resume } from "@/lib/resume";
import { cn } from "@/lib/utils";

/** ATS-safe, single-column A4 page. Classic = serif-free centered header; Modern = left header with an accent rule. */
export function ResumePaper({ r, template, highlight }: { r: Resume; template: "classic" | "modern"; highlight?: string | null }) {
  const modern = template === "modern";
  const H = ({ id, children }: { id: string; children: React.ReactNode }) => (
    <h2 className={cn("mt-4 border-b pb-0.5 text-[12.5px] font-bold uppercase tracking-[0.08em]", modern ? "border-ember text-ember" : "border-ink/40 text-ink", highlight === id && "rounded bg-xp/30")}>{children}</h2>
  );
  const contact = [r.email, r.phone, r.location, r.links].filter((x) => x.trim()).join("  |  ");
  return (
    <article className="bg-paper font-body text-[11px] leading-[1.45] text-ink" style={{ width: 794, minHeight: 1123, padding: "48px 56px" }}>
      <header className={modern ? "text-left" : "text-center"}>
        <h1 className={cn("font-body font-bold text-ink", modern ? "text-[26px]" : "text-[22px] uppercase tracking-[0.06em]")}>{r.name || "Your Name"}</h1>
        {contact && <p className="mt-1 text-[10.5px] text-ink-muted">{contact}</p>}
      </header>
      {r.summary.trim() && (<><H id="summary">Summary</H><p className="mt-1.5">{r.summary}</p></>)}
      {r.skills.length > 0 && (<><H id="skills">Skills</H><p className="mt-1.5">{r.skills.join(", ")}</p></>)}
      {r.projects.some((p) => p.title.trim()) && (
        <>
          <H id="projects">Projects</H>
          {r.projects.filter((p) => p.title.trim()).map((p, i) => (
            <div key={i} className="mt-2">
              <p><span className="font-bold">{p.title}</span>{p.tech && <span className="text-ink-muted"> — {p.tech}</span>}{p.link && <span className="text-ink-muted"> | {p.link}</span>}</p>
              <ul className="ml-4 mt-0.5 list-disc">{p.bullets.filter((b) => b.trim()).map((b, k) => <li key={k}>{b}</li>)}</ul>
            </div>
          ))}
        </>
      )}
      {(r.degree.trim() || r.college.trim()) && (
        <>
          <H id="education">Education</H>
          <p className="mt-1.5"><span className="font-bold">{r.degree}</span>{r.college && `, ${r.college}`}{r.year && ` — ${r.year}`}{r.score && ` | ${r.score}`}</p>
        </>
      )}
      {r.certificates.some((c) => c.trim()) && (<><H id="certificates">Certificates</H><ul className="ml-4 mt-1 list-disc">{r.certificates.filter((c) => c.trim()).map((c, i) => <li key={i}>{c}</li>)}</ul></>)}
      {r.achievements.some((c) => c.trim()) && (<><H id="achievements">Achievements</H><ul className="ml-4 mt-1 list-disc">{r.achievements.filter((c) => c.trim()).map((c, i) => <li key={i}>{c}</li>)}</ul></>)}
    </article>
  );
}
