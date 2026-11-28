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
