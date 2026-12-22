import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bookmark, BookmarkCheck, Check, ExternalLink, PlayCircle, RefreshCcw, Search } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useApp, type DaySummary } from "@/context/app-store";
import { videoLanguageById } from "@/data/languages";
import type { Video } from "@/data/videos";
import { useVideoSlots } from "@/lib/videoStore";
import { dur, ease, spring, vibrate } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { fmtTime, partKey, youtubeEmbed, youtubeSearchUrl, youtubeThumb, youtubeWatch } from "@/lib/youtube";
import { MonoLabel } from "./Bits";
import { Button } from "./Button";
import { RevealText } from "./RevealText";
import { calm } from "@/lib/device";

/** Self-drawing check row with strike-through when done. */
export function TaskRow({ label, reward, done, onToggle, disabled }: { label: string; reward?: string; done: boolean; onToggle: (e: React.MouseEvent) => void; disabled?: boolean }) {
  return (
    <button type="button" role="checkbox" aria-checked={done} onClick={onToggle} disabled={disabled}
      className="grid min-h-[52px] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[16px] px-2 text-left transition-colors hover:bg-foreground/5 disabled:opacity-50">
      <span className={cn("grid size-7 place-items-center rounded-full border-2 transition-colors", done ? "border-success bg-success" : "border-foreground/25")}>
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="var(--background)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
            initial={false} animate={{ pathLength: done ? 1 : 0 }} transition={{ duration: dur.medium, ease: ease.enter }} />
        </svg>
      </span>
      <span className="relative min-w-0 justify-self-start text-[16px] font-semibold">
        <span className={cn("transition-colors", done && "text-muted-foreground")}>{label}</span>
        <motion.span className="absolute left-0 top-1/2 h-px w-full origin-left bg-muted-foreground" initial={false} animate={{ scaleX: done ? 1 : 0 }} transition={{ duration: dur.medium, ease: ease.move }} />
      </span>
      {reward && <span className="text-[14px] font-medium text-muted-foreground">{reward}</span>}
    </button>
  );
}

export function CatchUpBanner() {
  const { learn, setAdjustMode, dismissAdjust } = useApp();
  const a = learn.adjust;
  if (!a || a.seen) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.large, ease: ease.enter }}
      className="rounded-[20px] border border-info/40 bg-info/10 p-4" role="status">
      <div className="flex items-start gap-3">
        <RefreshCcw className="mt-0.5 size-[18px] shrink-0 text-info" />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold">We adjusted your plan. You're back on track.</p>
          <p className="mt-1 text-[13px] text-muted-foreground">You missed {a.missed} days, so the remaining topics are spread over your remaining days.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={dismissAdjust} className="min-h-[40px] rounded-full bg-raised px-4 text-[13px] font-semibold edge-highlight">Got it</button>
            <button type="button" onClick={() => setAdjustMode("extend")} className="min-h-[40px] rounded-full px-4 text-[13px] font-semibold text-info">Extend end date instead</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** Last 7 days as dots that fill with ember. */
export function ActivityStrip() {
  const { learn, hydrated } = useApp();
  const days = hydrated ? Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; }) : [];
  return (
    <div className="relative grid grid-cols-7 gap-2" aria-label="Last 7 days">
      <span className="absolute inset-x-[7%] top-[9px] border-t-2 border-dotted border-foreground/20" aria-hidden />
      {days.map((d, i) => {
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const on = learn.activity.includes(iso);
        return (
          <div key={iso} className="flex flex-col items-center gap-1.5">
            <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring.bouncy, delay: i * 0.045 }}
              className={cn("relative size-5 rounded-full border-2", on ? "border-transparent bg-ember-gradient shadow-ember" : i === 6 ? "border-ember bg-surface" : "border-foreground/25 bg-surface")}
              aria-label={`${d.toLocaleDateString("en-IN", { weekday: "long" })}: ${on ? "learned" : "no activity"}`} />
            <span className="font-mono text-[10px] uppercase text-muted-foreground">{d.toLocaleDateString("en-IN", { weekday: "narrow" })}</span>
          </div>
        );
      })}
    </div>
  );
}

/** "Watch 5:01–9:42 · 4 min" for a chosen part, or null for a whole video. */
export function partLabel(v: Video): string | null {
  if (v.start === undefined && v.end === undefined) return null;
  const s = v.start ?? 0;
  const mins = v.end ? Math.max(1, Math.round((v.end - s) / 60)) : null;
  return `Watch ${fmtTime(s)}–${v.end ? fmtTime(v.end) : "end"}${mins ? ` · ${mins} min` : ""}`;
}

/** Tap to play only the useful part right here; "Open in YouTube" starts at the same second. */
function VideoCard({ video, tag }: { video: Video; tag: string }) {
  const [playing, setPlaying] = useState(false);
  const part = partLabel(video);
  return (
    <div className="overflow-hidden rounded-[20px] border border-border bg-surface edge-highlight">
      <div className="relative aspect-video bg-raised">
        {playing ? (
          <iframe src={youtubeEmbed(video.youtubeId, video.start, video.end)} title={video.title} className="absolute inset-0 size-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${video.title}${part ? `, ${part}` : ""}`} className="absolute inset-0">
            <img src={youtubeThumb(video.youtubeId)} alt="" loading="lazy" className="size-full object-cover" />
            <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1"><MonoLabel className="text-foreground">{tag}</MonoLabel></span>
            <PlayCircle className="absolute inset-0 m-auto size-12 text-foreground/90" />
            {part && <span className="absolute bottom-3 left-3 rounded-full bg-ember px-2.5 py-1 font-mono text-[11px] font-semibold text-background">{part}</span>}
          </button>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="line-clamp-2 text-[15px] font-semibold">{video.title}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">{video.channel}</p>
        </div>
        <a href={youtubeWatch(video.youtubeId, video.start)} target="_blank" rel="noreferrer" aria-label="Open in YouTube" className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-muted-foreground">
          <ExternalLink className="size-4" />
        </a>
      </div>
    </div>
  );
}

/** Main (1st language) + Backup (2nd language) for a topic; placeholders when not curated yet. */
export function TopicVideos({ topicId, title, roleName, onOpen }: { topicId: string; title: string; roleName?: string | undefined; onOpen?: () => void }) {
  const { preferences } = useApp();
  const videoSlots = useVideoSlots();
  const langs = preferences.videoLanguages.length ? preferences.videoLanguages : ["en"];
  const l1 = langs[0]!, l2 = langs[1];
  const main = videoSlots(topicId, l1).main;
  const backup = l2 ? videoSlots(topicId, l2).main ?? videoSlots(topicId, l1).backup : videoSlots(topicId, l1).backup;
  const L1 = videoLanguageById(l1)?.label, L2 = l2 ? videoLanguageById(l2)?.label : undefined;
  return (
    <div className="flex flex-col gap-3" onClickCapture={onOpen}>
      {main ? <VideoCard video={main} tag="Main" /> : null}
      {backup ? <VideoCard video={backup} tag="Backup" /> : null}
      {!main && (
        <div className="rounded-[20px] border border-dashed border-border bg-surface/60 p-5">
          <MonoLabel>— Main · {L1}</MonoLabel>
          <p className="mt-2 font-display text-[25px] font-semibold leading-[1.1] tracking-[-0.01em]">Curated video coming soon</p>
          <p className="mt-1 text-[13px] text-muted-foreground">Until then, here are the most-watched videos on YouTube.</p>
          <div className="mt-4 flex flex-col gap-2">
            <SearchButton href={youtubeSearchUrl(title, roleName, L1)}>Search on YouTube · {L1}</SearchButton>
            {L2 && <SearchButton href={youtubeSearchUrl(title, roleName, L2)} secondary>Backup · {L2}</SearchButton>}
          </div>
        </div>
      )}
      {main && (
        <div className="flex flex-col gap-2">
          <SearchButton href={youtubeSearchUrl(title, roleName, L1)} secondary>Search on YouTube · {L1}</SearchButton>
          {L2 && <SearchButton href={youtubeSearchUrl(title, roleName, L2)} secondary>Search · {L2}</SearchButton>}
        </div>
      )}
      <PartTwo topicId={topicId} l1={l1} l2={l2} />
    </div>
  );
}

/** Second video set for topics with two ideas (e.g. "DOM and fetch"). Shown only when curated. */
function PartTwo({ topicId, l1, l2 }: { topicId: string; l1: string; l2: string | undefined }) {
  const videoSlots = useVideoSlots();
  const key = partKey(topicId, 2);
  const main = videoSlots(key, l1).main;
  const backup = l2 ? videoSlots(key, l2).main ?? videoSlots(key, l1).backup : videoSlots(key, l1).backup;
  if (!main && !backup) return null;
  return (
    <>
      <MonoLabel className="mt-2 block">— Part 2</MonoLabel>
      {main && <VideoCard video={main} tag="Part 2 · Main" />}
      {backup && <VideoCard video={backup} tag="Part 2 · Backup" />}
    </>
  );
}

export function SearchButton({ href, children, secondary }: { href: string; children: ReactNode; secondary?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noreferrer"
      className={cn("inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold", secondary ? "border border-border bg-raised edge-highlight" : "bg-cta text-cta-foreground shadow-cta")}>
      <Search className="size-4" /> {children} <ExternalLink className="size-3.5 opacity-70" />
    </a>
  );
}

export function SaveToggle({ topicId }: { topicId: string }) {
  const { learn, toggleSaved } = useApp();
  const on = learn.saved.includes(topicId);
  return (
    <motion.button type="button" whileTap={{ scale: 0.88 }} onClick={() => toggleSaved(topicId)} aria-pressed={on} aria-label={on ? "Remove from saved" : "Save"}
      className={cn("grid size-11 shrink-0 place-items-center rounded-full border", on ? "border-xp text-xp" : "border-border text-muted-foreground")}>
      {on ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
    </motion.button>
  );
}

/** Day complete peak moment. */
export function DayComplete({ summary, tomorrow, onClose }: { summary: DaySummary | null; tomorrow: string; onClose: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!summary) return;
    vibrate([12, 40, 12, 40, 24]);
    if (!calm())
      void import("canvas-confetti").then(({ default: confetti }) => confetti({ particleCount: 140, spread: 85, startVelocity: 44, origin: { y: 0.45 }, colors: ["#FF4D6D", "#FF8A5B", "#FFC23C", "#F4F2EE"], scalar: 0.85, ticks: 200 }));
  }, [summary]);
  return (
    <AnimatePresence>
      {summary && (
        <motion.div role="dialog" aria-label={`Day ${summary.n} complete`} className="fixed inset-0 z-[60] overflow-y-auto bg-background/95"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: dur.medium }}>
          <div className="absolute inset-0 bg-ember-halo opacity-80" />
          <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-6 py-12">
            <MonoLabel>— Day {summary.n} · Complete</MonoLabel>
            <RevealText lines={[`Day ${summary.n}`, "complete."]} className="display-hero mt-4 text-[64px]" lineClassName={(i) => (i === 1 ? "text-ember-line" : "")} />
            <motion.div initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: dur.large, ease: ease.enter }}
              className="mt-8 grid grid-cols-4 gap-2 border-t border-border pt-5">
              {[[String(summary.tasks), "Tasks"], [String(summary.minutes), "Minutes"], ["+1", "Streak"], [`+${summary.xp}`, "XP"]].map(([v, c]) => (
                <div key={c} className="min-w-0">
                  <p className={cn("font-display text-[26px] font-semibold tabular-nums", c === "XP" && "text-xp")}>{v}</p>
                  <MonoLabel className="text-[10px]">{c}</MonoLabel>
                </div>
              ))}
            </motion.div>
            {tomorrow && (
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: dur.large, ease: ease.enter }}
                className="mt-8 rounded-[20px] border border-border bg-surface p-5 edge-highlight">
                <MonoLabel>— Tomorrow</MonoLabel>
                <p className="mt-2 font-display text-[24px] font-semibold leading-[1.05] tracking-[-0.02em]">{tomorrow}</p>
              </motion.div>
            )}
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05, duration: dur.large }} className="mt-8 text-[16px] text-muted-foreground">
              See you tomorrow. Your tree is waiting.
            </motion.p>
            <div className="mt-8 flex flex-col gap-2">
              <Button className="w-full" onClick={onClose} icon={<Check className="size-4" />}>Done for today</Button>
              <Link to="/progress" onClick={onClose} className="inline-flex min-h-[48px] items-center justify-center text-[14px] font-semibold text-muted-foreground">See your Growth Tree</Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
