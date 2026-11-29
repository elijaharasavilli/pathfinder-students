/**
 * Reviews a student's project the way an interviewer skims it: README, live demo,
 * screenshots, setup steps, tech used, how recent it is. Works from a public GitHub
 * link (free GitHub API, no login) or a typed description. Analysis is pure and tested.
 */
import { detectSkills } from "./skillDetect";

export type ProjectSource = {
  name: string;
  url: string | null;
  description: string;
  readme: string;
  languages: Record<string, number>; // bytes per language, from GitHub
  homepage: string | null;
  topics: string[];
  pushedAt: string | null; // ISO date
  fork: boolean;
};

export type ProjectCheck = { id: string; ok: boolean; label: string; fix: string };
export type ProjectAnalysis = {
  languages: { name: string; pct: number }[];
  skillIds: string[];
  checks: ProjectCheck[];
  score: number;
  readmeWords: number;
};

/** GitHub language names → PathFinder skill ids. */
const LANG_SKILL: Record<string, string> = {
  JavaScript: "js", TypeScript: "js", HTML: "html", CSS: "css", SCSS: "css", Sass: "css",
  Python: "python", "Jupyter Notebook": "python", Java: "java", C: "c", "C++": "cpp",
  Shell: "shell", PowerShell: "shell", Dockerfile: "docker", PLpgSQL: "sql", TSQL: "sql",
};

const DEMO_HOSTS = /(vercel\.app|netlify\.app|github\.io|onrender\.com|herokuapp\.com|firebaseapp\.com|web\.app|lovable\.app|pages\.dev|surge\.sh|streamlit\.app|huggingface\.co\/spaces|railway\.app|fly\.dev)/i;

/** github.com/owner/repo in any common form → { owner, repo }, else null. */
export function parseGitHubUrl(input: string): { owner: string; repo: string } | null {
  const m = input.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})(?:[/?#].*)?$/i);
  if (!m) return null;
  const repo = m[2]!.replace(/\.git$/i, "");
  if (!repo || repo === "." || repo === "..") return null;
  return { owner: m[1]!, repo };
}

export function analyzeProject(p: ProjectSource, now: Date = new Date()): ProjectAnalysis {
  const total = Object.values(p.languages).reduce((a, b) => a + b, 0);
  const languages = Object.entries(p.languages)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({ name, pct: total ? Math.round((bytes / total) * 100) : 0 }))
    .filter((l) => l.pct > 0)
    .slice(0, 6);
  const text = `${p.description}\n${p.readme}\n${p.topics.join(" ")}`;
  const skillIds = [...new Set([...languages.map((l) => LANG_SKILL[l.name]).filter((x): x is string => !!x), ...detectSkills(text).map((h) => h.id)])];
  const readmeWords = p.readme.split(/\s+/).filter(Boolean).length;
  const daysOld = p.pushedAt ? Math.floor((now.getTime() - new Date(p.pushedAt).getTime()) / 86_400_000) : null;
  const isGitHub = !!p.url;

  const checks: ProjectCheck[] = [
    { id: "readme", ok: readmeWords >= 150, label: readmeWords ? `README has ${readmeWords} words` : "No README", fix: "Write a README: what it does, why, tech used, screenshots, how to run it." },
    { id: "demo", ok: !!p.homepage || DEMO_HOSTS.test(p.readme), label: "Live demo link", fix: "Deploy it free (Vercel, Netlify, GitHub Pages) and put the link at the top of the README." },
    { id: "screens", ok: /!\[[^\]]*\]\([^)]+\)|<img\s/i.test(p.readme), label: "Screenshots or GIF", fix: "Add 1–3 screenshots or a short GIF — reviewers decide in seconds." },
    { id: "setup", ok: /(npm (i|install|run)|pip install|bun (i|install|run)|yarn|getting started|how to run|installation|setup)/i.test(p.readme), label: "How-to-run steps", fix: "Add a 'How to run' section with exact commands." },
    { id: "tech", ok: skillIds.length >= 2, label: "Clear tech stack", fix: "List the tech you used (e.g. React, Node.js, MongoDB) in the README." },
  ];
  if (isGitHub) {
    checks.push({ id: "fresh", ok: daysOld !== null && daysOld <= 180, label: daysOld === null ? "Last update unknown" : `Updated ${daysOld} days ago`, fix: "Push a small improvement — recently active repos look alive." });
    checks.push({ id: "own", ok: !p.fork, label: p.fork ? "This is a fork" : "Your own repository", fix: "Interviewers value original projects more than forks of tutorials." });
  }
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  return { languages, skillIds, checks, score, readmeWords };
}

export class ProjectFetchError extends Error {}

/** Reads a PUBLIC GitHub repository. Free, no login (GitHub allows 60 lookups per hour per network). */
export async function fetchGitHubProject(url: string, fetchImpl: typeof fetch = fetch): Promise<ProjectSource> {
  const id = parseGitHubUrl(url);
  if (!id) throw new ProjectFetchError("That doesn't look like a GitHub repository link (github.com/name/project).");
  const api = `https://api.github.com/repos/${id.owner}/${id.repo}`;
  const res = await fetchImpl(api, { headers: { Accept: "application/vnd.github+json" } });
  if (res.status === 404) throw new ProjectFetchError("Repository not found. Check the link, and make sure the repository is public.");
  if (res.status === 403 || res.status === 429) throw new ProjectFetchError("GitHub is limiting lookups right now. Try again in an hour, or describe the project instead.");
  if (!res.ok) throw new ProjectFetchError("Couldn't reach GitHub. Check your internet and try again.");
  const repo = (await res.json()) as { name?: string; description?: string | null; homepage?: string | null; topics?: string[]; pushed_at?: string | null; fork?: boolean; html_url?: string };
  const [langRes, readmeRes] = await Promise.all([
    fetchImpl(`${api}/languages`, { headers: { Accept: "application/vnd.github+json" } }).catch(() => null),
    fetchImpl(`${api}/readme`, { headers: { Accept: "application/vnd.github.raw+json" } }).catch(() => null),
  ]);
  const languages = langRes?.ok ? ((await langRes.json()) as Record<string, number>) : {};
  const readme = readmeRes?.ok ? (await readmeRes.text()).slice(0, 20_000) : "";
  return {
    name: repo.name ?? id.repo,
    url: repo.html_url ?? `https://github.com/${id.owner}/${id.repo}`,
    description: repo.description ?? "",
    readme,
    languages,
    homepage: repo.homepage?.trim() || null,
    topics: repo.topics ?? [],
    pushedAt: repo.pushed_at ?? null,
    fork: !!repo.fork,
  };
}
