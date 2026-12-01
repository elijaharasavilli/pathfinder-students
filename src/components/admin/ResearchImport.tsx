import { AnimatePresence, motion } from "framer-motion";
import { ClipboardPaste, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { topicById } from "@/data/topics";
import { applyVideoImport, missingVideos, parseVideoImport, videoCoverage, type ImportResult } from "@/lib/videoImport";
import { skillById } from "@/data/skills";
import { getVideoOverrides, replaceVideoOverrides, useVideoOverrides } from "@/lib/videoStore";
import { fmtTime } from "@/lib/youtube";
import { TOPICS } from "@/data/topics";

/** Admin: paste Gemini/ChatGPT research (JSON or lines) → check → apply in one go. */
export function ResearchImport() {
  const o = useVideoOverrides();
  const [text, setText] = useState("");
  const [res, setRes] = useState<ImportResult | null>(null);
  const cov = videoCoverage(o);
  const missing = missingVideos(o);
  const check = () => {
    const r = parseVideoImport(text);
    setRes(r);
    if (!r.rows.length) toast.error("Nothing to import", { description: r.problems[0] ?? "Paste the JSON or lines from your research." });
  };
  const apply = () => {
    if (!res?.rows.length) return;
    replaceVideoOverrides(applyVideoImport(getVideoOverrides(), res.rows));
    toast.success(`Imported ${res.rows.length} videos`);
    setText(""); setRes(null);
  };
  return (
    <section className="mb-8 rounded-[20px] border border-ember/30 bg-surface p-5">
      <p className="flex items-center gap-2 text-[16px] font-semibold"><ClipboardPaste className="size-4 text-ember" />Paste research results</p>
      <p className="mt-1 max-w-[70ch] text-[13.5px] text-muted-foreground">Paste the JSON or the line format from Gemini/ChatGPT. Start/end times and Part 2 are kept. Check first — nothing is saved until you press Apply.</p>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
        — Main videos filled: {Object.entries(cov).map(([l, n]) => `${l} ${n}/${TOPICS.length}`).join(" · ")}
      </p>
      <details className="mt-2 rounded-[12px] border border-border p-3">
        <summary className="cursor-pointer text-[13.5px] font-semibold">Missing videos · {missing.reduce((n, g) => n + g.topics.length, 0)} topics</summary>
        <ul className="mt-2 max-h-72 space-y-2 overflow-auto text-[12.5px]">
          {missing.map((g) => (
            <li key={g.skillId}>
              <p className="font-semibold">{skillById(g.skillId)?.name ?? g.skillId} <span className="font-mono text-muted-foreground">[{g.skillId}]</span></p>
              <ul className="ml-3">{g.topics.map((t) => <li key={t.id} className="text-muted-foreground">{t.title} <span className="font-mono">({t.id})</span> · missing {t.missing.join(", ")}</li>)}</ul>
            </li>
          ))}
        </ul>
      </details>
      <textarea value={text} onChange={(e) => { setText(e.target.value); setRes(null); }} rows={6} spellCheck={false}
        placeholder={"css-flexbox | 1 | en | main | https://www.youtube.com/watch?v=... | Title | Channel | 00:11 | 08:05\nor paste the JSON"}
        className="mt-3 w-full rounded-[14px] border border-border bg-background/60 p-3 font-mono text-[12.5px] outline-hidden focus:border-ember/60" />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={check} disabled={!text.trim()}>Check</Button>
        {res && res.rows.length > 0 && <Button icon={<Upload className="size-4" />} onClick={apply}>Apply {res.rows.length} videos</Button>}
      </div>
      <AnimatePresence>
        {res && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
            <MonoLabel>— {res.rows.length} ready · {res.notFound} not found · {res.problems.length} problems</MonoLabel>
            {res.problems.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-[13px] text-ember">{res.problems.slice(0, 12).map((p) => <li key={p}>{p}</li>)}</ul>
            )}
            {res.rows.length > 0 && (
              <div className="mt-3 max-h-72 overflow-auto rounded-[12px] border border-border">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="sticky top-0 bg-raised"><tr>{["Topic", "Part", "Lang", "Slot", "Video", "Part to watch"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
                  <tbody>
                    {res.rows.map((r) => (
                      <tr key={`${r.topicId}${r.part}${r.lang}${r.slot}`} className="border-t border-border">
                        <td className="px-3 py-1.5">{topicById(r.topicId)?.title ?? r.topicId}</td>
                        <td className="px-3 py-1.5">{r.part}</td>
                        <td className="px-3 py-1.5 uppercase">{r.lang}</td>
                        <td className="px-3 py-1.5">{r.slot}</td>
                        <td className="max-w-[260px] truncate px-3 py-1.5">{r.video.title} · {r.video.channel}</td>
                        <td className="px-3 py-1.5 font-mono">{r.video.start !== undefined || r.video.end !== undefined ? `${fmtTime(r.video.start ?? 0)}–${r.video.end ? fmtTime(r.video.end) : "end"}` : "whole video"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
