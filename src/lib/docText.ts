/**
 * Turns an uploaded resume/README file into plain text ON THE DEVICE.
 * Nothing is uploaded anywhere. PDF and Word readers load only when needed,
 * so the app stays fast for everyone else.
 */
export const MAX_FILE_MB = 5;
export const MAX_TEXT_CHARS = 20_000;
export const ACCEPT = ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown";

export class FileReadError extends Error {}

export type FileKind = "pdf" | "docx" | "text" | "unsupported";
/** Code and data files that are read as plain text. */
export const CODE_EXTS = [".py", ".js", ".ts", ".jsx", ".tsx", ".html", ".htm", ".css", ".java", ".c", ".cpp", ".cc", ".h", ".cs", ".go", ".kt", ".swift", ".dart", ".r", ".sql", ".json", ".sh", ".rb", ".php", ".csv", ".xml", ".yaml", ".yml"];

export function fileKind(name: string, type = ""): FileKind {
  const n = name.toLowerCase();
  if (n.endsWith(".pdf") || type === "application/pdf") return "pdf";
  if (n.endsWith(".docx") || type.includes("wordprocessingml")) return "docx";
  if (n.endsWith(".txt") || n.endsWith(".md") || type.startsWith("text/")) return "text";
  // Code files are plain text too (practice uploads).
  if (CODE_EXTS.some((e) => n.endsWith(e))) return "text";
  return "unsupported";
}

/** pdf.js text items → lines (a new line whenever the text moves down the page). */
export function joinPdfItems(items: { str: string; transform: number[]; hasEOL?: boolean }[]): string {
  let out = "";
  let lastY: number | null = null;
  for (const it of items) {
    const y = it.transform[5] ?? 0;
    if (lastY !== null && Math.abs(y - lastY) > 2) out += "\n";
    else if (out && !out.endsWith(" ") && !out.endsWith("\n") && it.str && !it.str.startsWith(" ")) out += " ";
    out += it.str;
    if (it.hasEOL) out += "\n";
    lastY = y;
  }
  return out;
}

async function readPdf(buf: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  // Text only: no fonts or scripts are needed (safer and faster).
  const task = pdfjs.getDocument({ data: new Uint8Array(buf), disableFontFace: true, useSystemFonts: false });
  const doc = await task.promise;
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 5); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const items = content.items.flatMap((x) => ("str" in x ? [{ str: x.str, transform: x.transform as number[], hasEOL: x.hasEOL }] : []));
    pages.push(joinPdfItems(items));
  }
  await task.destroy(); // frees the PDF worker's memory
  return pages.join("\n\n");
}

async function readDocx(buf: ArrayBuffer): Promise<string> {
  const mod = await import("mammoth");
  const mammoth = (mod as unknown as { default?: typeof mod }).default ?? mod;
  const { value } = await mammoth.extractRawText({ arrayBuffer: buf });
  return value;
}

/** Reads a file with FileReader (works in every browser, including older phones). */
function readAs<T extends "text" | "buffer">(file: File, as: T): Promise<T extends "text" ? string : ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as T extends "text" ? string : ArrayBuffer);
    r.onerror = () => reject(r.error ?? new Error("read failed"));
    if (as === "text") r.readAsText(file); else r.readAsArrayBuffer(file);
  });
}

/** Extracts text from a resume or README file. Throws FileReadError with a friendly message. */
export async function extractText(file: File): Promise<string> {
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new FileReadError(`That file is bigger than ${MAX_FILE_MB} MB. Please upload a smaller one.`);
  const kind = fileKind(file.name, file.type);
  if (kind === "unsupported") throw new FileReadError("Please upload a PDF, a Word file (.docx), a text file or a code file (like .py or .js).");
  let text = "";
  try {
    if (kind === "text") text = await readAs(file, "text");
    else if (kind === "pdf") text = await readPdf(await readAs(file, "buffer"));
    else text = await readDocx(await readAs(file, "buffer"));
  } catch (err) {
    console.warn("[upload] could not read file", err);
    throw new FileReadError(kind === "pdf" ? "Couldn't read this PDF. If it's password-protected or damaged, export it again or upload a Word file." : "Couldn't read this file. Try saving it again, or paste the text instead.");
  }
  text = text.trim();
  if (text.replace(/\s/g, "").length < 40) {
    throw new FileReadError(kind === "pdf" ? "This PDF looks like a scanned image, so there's no text to read. Upload a text-based PDF or Word file, or paste the text." : "This file is empty. Upload another file or paste the text.");
  }
  return text.slice(0, MAX_TEXT_CHARS);
}
