import { resumeView, type Resume } from "@/lib/resume";
import { cn } from "@/lib/utils";

/** ATS-safe, single-column A4 page. Only real entered text; empty sections are hidden. */
export function ResumePaper({ r, template, highlight }: { r: Resume; template: "classic" | "modern"; highlight?: string | null }) {
  const modern = template === "modern";
  const v = resumeView(r);
  const H = ({ id, children }: { id: string; children: React.ReactNode }) => (
    <h2 className={cn("mt-4 border-b pb-0.5 text-[12.5px] font-bold uppercase tracking-[0.08em]", modern ? "border-ember text-ember" : "border-ink/40 text-ink", highlight === id && "rounded bg-xp/30")}>{children}</h2>
  );
  return (
    <article className="bg-paper font-body text-[11px] leading-[1.45] text-ink" style={{ width: 794, minHeight: 1123, padding: "48px 56px" }}>
      {(v.name || v.contact) && (
        <header className={modern ? "text-left" : "text-center"}>
          {v.name && <h1 className={cn("break-words font-body font-bold text-ink", modern ? "text-[26px]" : "text-[22px] uppercase tracking-[0.06em]")}>{v.name}</h1>}
          {v.contact && <p className="mt-1 break-words text-[10.5px] text-ink-muted">{v.contact}</p>}
        </header>
      )}
      {v.summary && (<><H id="summary">Summary</H><p className="mt-1.5 whitespace-pre-line">{v.summary}</p></>)}
      {v.skills.length > 0 && (<><H id="skills">Skills</H><p className="mt-1.5">{v.skills.join(", ")}</p></>)}
      {v.projects.length > 0 && (
        <>
          <H id="projects">Projects</H>
          {v.projects.map((p, i) => (
            <div key={i} className="mt-2">
              <p className="break-words"><span className="font-bold">{p.title}</span>{p.meta && <span className="text-ink-muted"> — {p.meta}</span>}</p>
              {p.bullets.length > 0 && <ul className="ml-4 mt-0.5 list-disc">{p.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>}
            </div>
          ))}
        </>
      )}
      {v.education && (<><H id="education">Education</H><p className="mt-1.5">{v.education}</p></>)}
      {v.certificates.length > 0 && (<><H id="certificates">Certificates</H><ul className="ml-4 mt-1 list-disc">{v.certificates.map((c, i) => <li key={i}>{c}</li>)}</ul></>)}
      {v.achievements.length > 0 && (<><H id="achievements">Achievements</H><ul className="ml-4 mt-1 list-disc">{v.achievements.map((c, i) => <li key={i}>{c}</li>)}</ul></>)}
    </article>
  );
}
