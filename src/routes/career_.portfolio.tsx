import { isDemo } from "@/lib/demo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, Globe, Loader2, Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Card, CareerScreen, CopyButton } from "@/components/pf/CareerBits";
import { Button } from "@/components/pf/Button";
import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { skillById } from "@/data/skills";
import { topicById } from "@/data/topics";
import { useCareer } from "@/hooks/use-career";
import { pageHead } from "@/lib/meta";
import { buildPortfolio, publishPortfolio, SlugTakenError, slugify, unpublishPortfolio, validSlug, type SocialLinks } from "@/lib/showcase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/career_/portfolio")({
  head: () => pageHead("My portfolio", "A public page with your projects and skills."),
  component: PortfolioEditor,
});

const field = "mt-1 min-h-12 w-full rounded-[14px] border border-border bg-background/60 px-4 text-[15px] outline-hidden focus:border-ember/60";
const LINKS: { k: keyof SocialLinks; label: string; ph: string }[] = [
  { k: "github", label: "GitHub", ph: "github.com/yourname" }, { k: "linkedin", label: "LinkedIn", ph: "linkedin.com/in/yourname" },
  { k: "youtube", label: "YouTube", ph: "youtube.com/@yourchannel" }, { k: "instagram", label: "Instagram", ph: "instagram.com/yourname" },
  { k: "website", label: "Website", ph: "yourname.vercel.app" },
];

function PortfolioEditor() {
  const { user } = useAuth();
  const { profile, answers, career, learn, updateCareer, preferences } = useApp();
  const c = useCareer();
  const s = career.portfolio;
  const [slug, setSlug] = useState(s.slug ?? slugify(profile.name));
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<typeof s>) => updateCareer((x) => ({ ...x, portfolio: { ...x.portfolio, ...patch } }));

  const skills = useMemo(() => {
    const fromLearning = c.learnedTopics.map((id) => topicById(id)?.skillId).filter((x): x is string => !!x);
    const fromKnown = preferences.knownSkills.map((k) => k.id);
    return [...new Set([...fromLearning, ...fromKnown])].map((id) => skillById(id)?.name).filter((x): x is string => !!x);
  }, [c.learnedTopics, preferences.knownSkills]);
  const projects = career.uploads.projects.map((p) => ({
    name: p.source.name, url: p.source.url, demo: p.source.homepage, summary: p.source.description,
    languages: Object.entries(p.source.languages).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l]) => l),
  }));
  const doc = buildPortfolio({
    uid: user?.uid ?? "", name: profile.name, role: c.role1?.name ?? "", stage: answers.year ?? "", settings: s,
    skills, projects, days: learn.doneCount, xp: learn.xp, badges: c.badges.filter((b) => b.earned).map((b) => b.name),
  });
  const url = s.slug && typeof window !== "undefined" ? `${window.location.origin}/u/${s.slug}` : null;

  const publish = async () => {
    const clean = slugify(slug);
    if (!validSlug(clean)) { toast.error("Use 3–30 letters, numbers or hyphens for your link."); return; }
    if (!user) return;
    if (isDemo()) { toast("Sign up free to publish your own page."); return; }
    setBusy(true);
    try {
      await publishPortfolio(clean, doc);
      if (s.slug && s.slug !== clean) await unpublishPortfolio(s.slug).catch(() => {});
      set({ slug: clean }); setSlug(clean);
      toast.success("Your portfolio is live!");
    } catch (e) {
      toast.error(e instanceof SlugTakenError ? "That link name is taken. Try another." : "Couldn't publish. Check your internet.");
    } finally { setBusy(false); }
  };
  const makePrivate = async () => {
    if (!s.slug) return;
    setBusy(true);
    try { await unpublishPortfolio(s.slug); set({ slug: null }); toast("Your portfolio is private now."); }
    catch { toast.error("Couldn't update. Check your internet."); } finally { setBusy(false); }
  };

  return (
    <CareerScreen label="— Portfolio" title={["Show your work,", "one link."]} intro="A public page with your projects, skills and progress — for your resume, LinkedIn or Instagram bio. Email and phone are never shown.">
      {url ? (
        <Card className="mt-6 border-success/40">
          <p className="flex items-center gap-2 text-[15px] font-semibold"><Globe className="size-4 text-success" />Live</p>
          <p className="mt-1 break-all font-mono text-[13px] text-muted-foreground">{url}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <CopyButton text={url} label="Copy link" />
            <Link to="/u/$slug" params={{ slug: s.slug! }} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-border text-[14px] font-semibold">Open<ExternalLink className="size-3.5" /></Link>
          </div>
        </Card>
      ) : (
        <Card className="mt-6"><p className="flex items-center gap-2 text-[15px] font-semibold"><Lock className="size-4 text-muted-foreground" />Private</p><p className="mt-1 text-[13.5px] text-muted-foreground">Choose your link and what to show, then publish.</p></Card>
      )}

      <Card className="mt-4">
        <label className="block text-[13px]">Your link
          <div className="mt-1 flex items-center rounded-[14px] border border-border bg-background/60 pl-4 focus-within:border-ember/60">
            <span className="font-mono text-[13px] text-muted-foreground">/u/</span>
            <input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30))} className="min-h-12 flex-1 bg-transparent px-1 font-mono text-[15px] outline-hidden" aria-label="Link name" />
          </div>
        </label>
        <label className="mt-3 block text-[13px]">Short bio ({280 - s.bio.length} left)
          <textarea className={cn(field, "min-h-24 py-3")} maxLength={280} value={s.bio} onChange={(e) => set({ bio: e.target.value })} placeholder="3rd-year CSE student building web apps. Learning React and Firebase." />
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {LINKS.map((l) => (
            <label key={l.k} className="block text-[13px]">{l.label}
              <input className={field} inputMode="url" value={s.links[l.k]} placeholder={l.ph} onChange={(e) => set({ links: { ...s.links, [l.k]: e.target.value.trim() } })} />
            </label>
          ))}
        </div>
        <p className="mt-4 text-[13px]">Show on my page</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["projects", "skills", "progress", "badges"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={s.show[k]} onClick={() => set({ show: { ...s.show, [k]: !s.show[k] } })}
              className={cn("min-h-12 rounded-full border text-[14px] font-semibold capitalize", s.show[k] ? "border-ember bg-ember/10" : "border-border text-muted-foreground")}>{k}</button>
          ))}
        </div>
        <p className="mt-3 text-[12.5px] text-muted-foreground">{doc.projects.length} projects · {doc.skills.length} skills{projects.length === 0 ? " — add projects in Analyze resume & projects" : ""}</p>
      </Card>

      <div className="mt-4 grid gap-2">
        <Button onClick={() => void publish()} disabled={busy} icon={busy ? <Loader2 className="size-4 animate-spin" /> : undefined}>{url ? "Update my page" : "Publish my page"}</Button>
        {url && <Button variant="secondary" onClick={() => void makePrivate()} disabled={busy}>Make private</Button>}
      </div>
    </CareerScreen>
  );
}
