import { resumeView, type Resume } from "./resume";

/** File name "<Name>_Resume.pdf" with safe characters. */
export function resumeFileName(name: string) {
  const n = name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "");
  return `${n || "My"}_Resume.pdf`;
}

/** Real text A4 PDF (selectable, ATS-friendly). jsPDF is loaded only when the student downloads. */
/** Built-in PDF fonts cover Latin-1 only: map common symbols, drop the rest. */
export function pdfSafe(t: string) {
  return t.replace(/[\u2013\u2014]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2022/g, "-").replace(/\u20B9/g, "Rs.").replace(/[^\x00-\xFF]/g, "");
}

export async function buildResumePdf(r: Resume, template: "classic" | "modern") {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const v = resumeView(r);
  const M = 18, W = 210 - M * 2, BOTTOM = 297 - M;
  const accent: [number, number, number] = template === "modern" ? [214, 74, 48] : [20, 20, 22];
  let y = M;
  const lineH = (size: number) => size * 0.42;
  const ensure = (h: number) => { if (y + h > BOTTOM) { doc.addPage(); y = M; } };
  const text = (t: string, size: number, style: "normal" | "bold" = "normal", opts: { indent?: number; color?: [number, number, number]; align?: "left" | "center" } = {}) => {
    doc.setFont("helvetica", style); doc.setFontSize(size);
    doc.setTextColor(...(opts.color ?? [20, 20, 22]));
    const indent = opts.indent ?? 0;
    const lines = doc.splitTextToSize(pdfSafe(t), W - indent) as string[];
    for (const l of lines) {
      ensure(lineH(size));
      y += lineH(size);
      if (opts.align === "center") doc.text(l, 105, y, { align: "center" });
      else doc.text(l, M + indent, y);
    }
    y += 0.8;
  };
  const heading = (t: string) => {
    ensure(12);
    y += 4;
    text(t.toUpperCase(), 10.5, "bold", { color: accent });
    doc.setDrawColor(...accent); doc.setLineWidth(0.3); doc.line(M, y, M + W, y);
    y += 1.6;
  };
  const bullets = (xs: string[]) => {
    for (const b of xs) {
      doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      const lines = doc.splitTextToSize(pdfSafe(b), W - 5) as string[];
      lines.forEach((l, i) => {
        ensure(lineH(10)); y += lineH(10);
        if (i === 0) { doc.setFillColor(20, 20, 22); doc.circle(M + 1.6, y - 1.2, 0.6, "F"); }
        doc.text(l, M + 5, y);
      });
      y += 0.6;
    }
  };
  const center = template === "classic" ? "center" : "left";
  if (v.name) text(template === "classic" ? v.name.toUpperCase() : v.name, template === "classic" ? 18 : 21, "bold", { align: center });
  if (v.contact) text(v.contact.replace(/ {2}\| {2}/g, "  |  "), 9.5, "normal", { color: [80, 82, 88], align: center });
  if (v.summary) { heading("Summary"); text(v.summary, 10); }
  if (v.skills.length) { heading("Skills"); text(v.skills.join(", "), 10); }
  if (v.projects.length) {
    heading("Projects");
    for (const p of v.projects) {
      y += 1;
      text(p.meta ? `${p.title} - ${p.meta}` : p.title, 10.5, "bold");
      bullets(p.bullets);
    }
  }
  if (v.education) { heading("Education"); text(v.education, 10); }
  if (v.certificates.length) { heading("Certificates"); bullets(v.certificates); }
  if (v.achievements.length) { heading("Achievements"); bullets(v.achievements); }
  doc.setProperties({ title: `${v.name || "Resume"} — Resume`, creator: "PathFinder" });
  return doc;
}

/** Downloads directly; on iPhone Safari a blob link opens the PDF viewer with Share/Save. */
export async function downloadResumePdf(r: Resume, template: "classic" | "modern") {
  const doc = await buildResumePdf(r, template);
  const name = resumeFileName(r.name);
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return name;
}
