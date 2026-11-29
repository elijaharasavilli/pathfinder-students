<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## PathFinder rules
- Design rules live in /DESIGN.md; motion constants in src/lib/motion.ts — use them, never ad-hoc easings. Why: one consistent cinematic feel.
- App state is mock data in src/context/app-store.tsx (no backend yet; Firebase auth comes later). Why: frontend-only phase.
- Particle shapes are plain TS in src/lib/particles/shapes.ts; ParticleCanvas only renders them and is lazy-loaded via ParticleScene (client-only, static SVG fallback). Why: SSR safety and testable shapes.
- Reusable UI lives in src/components/pf/. Why: shared design system across screens.
- Level/tree rules in src/lib/progress.ts, tested in src/test/progress.test.ts.
- Catalog data (languages, programming languages, skills, roles, quiz) lives in src/data/ and is the single source of truth; screens and Welcome stats read from it. Why: an admin page will edit it later.
- Ranked choices are arrays in preference order (index 0 = 1st); toggle/swap/placeAt in src/lib/ranked.ts, UI via RankedSelect/useRanked. Why: one behaviour everywhere.
- Plan math (days saved, blend, pace, overlap, quiz scoring, code-comfort match) in src/lib/plan.ts, tested in src/test/plan.test.ts. Progress is keyed per skill id, never per role.
- All persistence goes through src/lib/storage.ts (load/save/clear, try/catch, SSR-safe); the store hydrates in an effect. Why: Firebase replaces one module later.
- Lesson content lives in src/data/topics/ (per skill category) and is built into TOPICS by src/data/topics.ts; quiz options are shuffled deterministically there. Why: admin editing later, answers not always first.
- Video slots in src/data/videos.ts stay null until an admin curates them; never invent YouTube ids. YouTube URLs only via src/lib/youtube.ts. Why: no fake links.
- The day plan is derived, never stored: generatePlan/catchUp in src/lib/plan.ts from preferences + learn state; XP/streak/task rules in src/lib/progress.ts. Tests in src/test/engine.test.ts. Why: editing preferences re-generates the plan without losing progress.
- Tab pages (/home, /roadmap, /videos, /career, /profile) wrap content in TabScreen; BottomNav in __root shows only on TAB_PATHS. Why: one nav, safe-area padding everywhere.
- "Help me decide" role finder: questions in src/data/roleFinder.ts, thinking types in src/data/thinkingTypes.ts, role traits/plain lines in src/data/roles.ts; scoring is pure in src/lib/roleFinder.ts, tested in src/test/roleFinder.test.ts. Type names never show while answering. Why: fair, testable scoring and one data source.
- Role-finder state (answers, taster feedback, result history) lives in the store's `finder` slice, persisted via storage.ts. Why: kept for the Master Prompt later.
- Role-finder match % is rescaled across all roles in rescaleMatches (src/lib/roleFinder.ts): best 90–97, weakest ~35, top 3 ≥3 pts apart. Why: raw cosine scores bunch together.
- Job Ready hub: state is the store's `career` slice (src/lib/career.ts types); derived facts/readiness/badges come from useCareer, never stored. Rules: src/lib/readiness.ts, resume.ts (ATS), badges.ts, career.ts; tests in src/test/career.test.ts. Section pages are career_.<name>.tsx (not nested) wrapped in CareerScreen.
- Interview questions: 20 per role (8 fundamentals/8 practical/4 HR) in src/data/interview/<category>.ts keyed by role id; aptitude sets in src/data/aptitude/ as [q, 4 options, correct index, solution]. Validation test enforces counts. Why: admin editing later.
- External links in career content go to official home pages only (PROVIDERS, PLATFORMS, JOB_SITES in src/data/career.ts). Why: no invented deep links.
- Master Prompt text is built only by src/lib/masterPrompt.ts from MPInput (assembled in use-master-input); contact details only when the toggle is on. Why: privacy, testable.
- Resume output (preview, PDF, AI prompt, word count) goes through resumeView/resumePlainText in src/lib/resume.ts; PDF is jsPDF in src/lib/resumePdf.ts (lazy-imported, Latin-1 safe). Why: only real entered text, one source for every output.
- ATS keywords are curated per role in ROLE_KEYWORDS (src/data/career.ts). Why: derived skill lists included irrelevant terms.
- Admin (/admin, hidden, temporary passcode) data lives in src/lib/admin.ts; curated videos in src/lib/videoStore.ts (via storage.ts), read in UI with useVideoSlots. Tests in src/test/admin.test.ts. Why: Firebase replaces these two modules later.
- PWA: manifest in public/manifest.webmanifest, icons rendered from public/icon.svg; vite-plugin-pwa generateSW (dist/client, navigateFallback null); src/lib/pwa.ts is the only SW registrar and refuses dev/preview/iframe/?sw=off. Why: never cache stale previews.
- Launch screen is CSS-only (PwaBits + styles.css), hidden by a head script when sessionStorage has pf:v1:launch. Why: no flash before hydration.
- Long pages use the pb-nav utility for bottom nav + safe-area room. Why: nav never covers content.
