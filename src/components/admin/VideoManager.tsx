import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, ExternalLink, Trash2, TriangleAlert, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { MonoLabel } from "@/components/pf/Bits";
import { Button } from "@/components/pf/Button";
import { ProgressBar } from "@/components/pf/Progress";
import { VIDEO_LANGUAGES } from "@/data/languages";
import { ROLES } from "@/data/roles";
import { skillById } from "@/data/skills";
import { topicsForSkill } from "@/data/topics";
import type { Video } from "@/data/videos";
import { coverage, sanitizeImport } from "@/lib/admin";
import { dur, ease } from "@/lib/motion";
import { replaceVideoOverrides, setVideoSlot, useVideoOverrides } from "@/lib/videoStore";
import { parseYouTubeId, youtubeThumb, youtubeWatch } from "@/lib/youtube";
import { cn } from "@/lib/utils";
import { Panel } from "./AdminBits";

const sel = "mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[14px] text-foreground outline-hidden focus:border-ember/60";

export function VideoManager() {
  const o = useVideoOverrides();
  const [roleId, setRoleId] = useState(ROLES[0]!.id);
  const role = ROLES.find((r) => r.id === roleId)!;
  const [skillId, setSkillId] = useState(role.skillIds[0] ?? "");
  const [lang, setLang] = useState("en");
  const [emptyOnly, setEmptyOnly] = useState(false);
  const topics = useMemo(() => topicsForSkill(skillId), [skillId]);
  const visible = topics.filter((t) => !emptyOnly || !o[t.id]?.[lang]?.main);
  const [topicId, setTopicId] = useState<string | null>(null);
  const topic = topics.find((t) => t.id === topicId) ?? visible[0] ?? null;
  const cov = coverage(o, roleId, lang);
  const covAll = coverage(o, roleId);
  const file = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: "PathFinder", version: 1, exportedAt: new Date().toISOString(), videos: o }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `pathfinder-videos-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importJson = async (f: File) => {
    try {
      const data = sanitizeImport(JSON.parse(await f.text()));
      const n = Object.values(data).reduce((a, l) => a + Object.values(l).filter((s) => s.main || s.backup).length, 0);
      if (!n) { toast.error("No valid videos found in that file."); return; }
      replaceVideoOverrides({ ...o, ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, { ...(o[k] ?? {}), ...v }])) });
      toast.success(`Imported ${n} video slot${n === 1 ? "" : "s"}.`);
    } catch { toast.error("That file isn't valid JSON."); }
  };

  return (
    <div className="space-y-4">
      <Panel label="Coverage" right={<span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">All languages {covAll.filled} / {covAll.total}</span>}>
        <p className="font-mono text-[12px] uppercase tracking-[0.12em]">— {cov.filled} / {cov.total} topics filled · {role.name} · {VIDEO_LANGUAGES.find((l) => l.id === lang)?.label}</p>
        <ProgressBar value={cov.total ? cov.filled / cov.total : 0} className="mt-3 h-1" />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" icon={<Download className="size-4" />} onClick={exportJson} className="px-4">Export JSON</Button>
          <Button variant="ghost" icon={<Upload className="size-4" />} onClick={() => file.current?.click()} className="px-4">Import JSON</Button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = ""; }} />
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Panel label="Pick a topic">
          <label className="block text-[13px]">Role
            <select className={sel} value={roleId} onChange={(e) => { const r = ROLES.find((x) => x.id === e.target.value)!; setRoleId(r.id); setSkillId(r.skillIds[0] ?? ""); setTopicId(null); }}>
              {ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label className="mt-3 block text-[13px]">Skill
            <select className={sel} value={skillId} onChange={(e) => { setSkillId(e.target.value); setTopicId(null); }}>
              {role.skillIds.map((id) => <option key={id} value={id}>{skillById(id)?.name ?? id}</option>)}
            </select>
          </label>
          <div className="mt-3 text-[13px]">Language</div>
          <div className="mt-1 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Language">
            {VIDEO_LANGUAGES.map((l) => (
              <button key={l.id} type="button" role="radio" aria-checked={lang === l.id} onClick={() => setLang(l.id)} className={cn("min-h-11 rounded-full border text-[13px] font-semibold", lang === l.id ? "border-ember/60 bg-ember/15 text-foreground" : "border-border text-muted-foreground")}>{l.label}</button>
            ))}
          </div>
          <label className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-[14px]">
            <span>Show empty slots only</span>
            <button type="button" role="switch" aria-checked={emptyOnly} aria-label="Show empty slots only" onClick={() => setEmptyOnly((v) => !v)} className={cn("relative h-7 w-12 rounded-full transition-colors", emptyOnly ? "bg-success" : "bg-foreground/15")}>
              <span className={cn("absolute top-1 size-5 rounded-full bg-foreground transition-all", emptyOnly ? "right-1" : "left-1")} />
            </button>
          </label>
          <MonoLabel className="mt-4 block">— Topics</MonoLabel>
          <ul className="mt-2 space-y-1.5">
            {visible.map((t) => {
              const s = o[t.id]?.[lang];
              const active = topic?.id === t.id;
              return (
                <li key={t.id}>
                  <button type="button" onClick={() => setTopicId(t.id)} aria-current={active} className={cn("grid min-h-12 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[14px] border px-3 text-left text-[14px]", active ? "border-ember/60 bg-ember/10" : "border-border")}>
                    <span className="min-w-0 break-words">{t.title}</span>
                    <span className="flex gap-1 font-mono text-[10px] uppercase">
                      <span className={cn("rounded-full px-1.5 py-0.5", s?.main ? "bg-success/15 text-success" : "bg-foreground/5 text-muted-foreground")}>Main</span>
                      <span className={cn("rounded-full px-1.5 py-0.5", s?.backup ? "bg-success/15 text-success" : "bg-foreground/5 text-muted-foreground")}>Backup</span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!visible.length && <li className="text-[14px] text-muted-foreground">Every topic in this skill has a Main video.</li>}
          </ul>
        </Panel>

        {topic ? (
          <Panel label={`${topic.title} · ${VIDEO_LANGUAGES.find((l) => l.id === lang)?.label}`}>
            <div className="grid gap-4 xl:grid-cols-2">
              {(["main", "backup"] as const).map((slot) => (
                <SlotEditor key={`${topic.id}-${lang}-${slot}`} slot={slot} value={o[topic.id]?.[lang]?.[slot] ?? null} onSave={(v) => { setVideoSlot(topic.id, lang, slot, v); toast.success(v ? `${slot === "main" ? "Main" : "Backup"} video saved. Students see it now.` : "Slot cleared."); }} />
              ))}
            </div>
          </Panel>
        ) : <Panel label="Slots"><p className="text-[14px] text-muted-foreground">Pick a topic.</p></Panel>}
      </div>
    </div>
  );
}

function SlotEditor({ slot, value, onSave }: { slot: "main" | "backup"; value: Video | null; onSave: (v: Video | null) => void }) {
  const [link, setLink] = useState(value ? youtubeWatch(value.youtubeId) : "");
  const [title, setTitle] = useState(value?.title ?? "");
  const [channel, setChannel] = useState(value?.channel ?? "");
  const id = parseYouTubeId(link);
  const invalid = link.trim() !== "" && !id;
  const dirty = (id ?? "") !== (value?.youtubeId ?? "") || title !== (value?.title ?? "") || channel !== (value?.channel ?? "");
  return (
    <div className={cn("rounded-[18px] border p-4", slot === "main" ? "border-ember/40" : "border-border")}>
      <MonoLabel>{slot === "main" ? "Main" : "Backup"}{value && <span className="ml-2 text-success">· saved</span>}</MonoLabel>
      <label className="mt-2 block text-[13px]">YouTube link
        <input className={cn(sel, invalid && "border-destructive/60")} value={link} onChange={(e) => setLink(e.target.value)} placeholder="youtube.com/watch?v=… or youtu.be/…" inputMode="url" />
      </label>
      <AnimatePresence initial={false} mode="wait">
        {invalid ? (
          <motion.p key="bad" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: dur.small }} className="mt-2 flex items-center gap-1.5 text-[12px] text-destructive"><TriangleAlert className="size-3.5" />Not a valid YouTube video link.</motion.p>
        ) : id ? (
          <motion.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: dur.medium, ease: ease.enter }} className="mt-3">
            <div className="aspect-video overflow-hidden rounded-[12px] bg-raised"><img src={youtubeThumb(id)} alt="Video thumbnail" loading="lazy" className="size-full object-cover" /></div>
            <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-success"><Check className="size-3.5" />ID {id}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <label className="mt-3 block text-[13px]">Title<input className={sel} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label className="mt-2 block text-[13px]">Channel<input className={sel} value={channel} onChange={(e) => setChannel(e.target.value)} /></label>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button disabled={!id || !title.trim() || !dirty} onClick={() => id && onSave({ youtubeId: id, title: title.trim(), channel: channel.trim() })} magnetic={false} className="px-5">Save</Button>
        {id && <a href={youtubeWatch(id)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-semibold">Open on YouTube<ExternalLink className="size-3.5" /></a>}
        {value && <button type="button" onClick={() => { onSave(null); setLink(""); setTitle(""); setChannel(""); }} className="inline-flex min-h-12 items-center gap-1.5 px-3 text-[13px] text-muted-foreground" aria-label={`Clear ${slot} slot`}><Trash2 className="size-4" />Clear</button>}
      </div>
    </div>
  );
}
