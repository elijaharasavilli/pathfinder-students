# PathFinder — fixes, admin and install-as-app

No new learning content. Everything already built stays.

## Part 1: Fixes

Resume
1. Real PDF download with jsPDF (vector text, selectable, white A4, 18mm margins), file "<Name>_Resume.pdf". Works on Android, iPhone and laptop; "Print instead" kept as a secondary button.
2. ATS check reads the live form (summary, skills, projects, education count when filled; accurate word count). Unit test.
3. Rewritten "Write it for me" summary: natural sentences, correct singular/plural, 1st role only.
4. Project bullets: natural action-verb sentences using the project's tech.
5. Skills pre-filled from known + mastered skills; tap-to-add suggestion chips from the 1st role's keywords with "Add only skills you really know".
6. All fields and textareas auto-grow; long titles wrap.
7. "Tech used" pre-filled from the role's main tools for project-day projects.
8. Graduation year pre-filled from year of study (1st → Expected now+3 … 4th → now), editable.
9. Placeholders never appear in preview/PDF; empty sections hidden.
10. Review all 28 roles' keywords (e.g. Game Developer: C++, C#, Unity, Unreal Engine, Blender, OOP, DSA, Git, Game physics, Shaders).
11. "AI polish" card under ATS check: optional job description, "Copy ATS prompt", ChatGPT/Claude/Gemini buttons (auto-copy + toast). Same builder powers a new "Tailor my resume to a job" chip on Master Prompt.

Layout
12. Half-width hub cards show lock icon + "60%"; full-width cards show "Unlocks at 60%".
13. Bottom padding = nav height + safe area on every tab screen and long page.

## Part 2: Admin (/admin)
- Hidden route, temporary passcode screen labelled "Temporary. Firebase admin login comes later." Not linked anywhere.
- Desktop sidebar (Overview, Students, Videos); bottom-sheet menu on mobile.
- Overview: count-up stat cards, weekly active line chart, role popularity bars (1st vs 2nd), video language pie, thinking-type chart, "Needs attention" (inactive 3+ days).
- Students: 40 mock Indian students, search, sort, filters (role, year, falling behind), red "Falling behind" badge, detail sheet.
- Video manager: role → skill → topic → language; Main/Backup slots accept watch, youtu.be, shorts, embed links; 11-char ID validation, thumbnail, title, channel, "Open on YouTube"; saves appear immediately in Day detail and Videos tab; coverage meter; "Show empty slots only"; JSON export/import.

## Part 3: Install as an app
- Own SVG icon: bold glowing S-path in ember gradient rising to a golden #FFC23C dot on dark ember-to-black. /icon-preview compares it with the uploaded 3D image at 192/96/48px, square and circle.
- PNGs: 192, 512, maskable 512 (extra safe-zone padding), apple-touch 180, favicon.
- Manifest per spec (standalone, #08090B, portrait, description "Find your path. Grow it daily.").
- Launch screen under 1.5s, once per session, reduced-motion aware.
- Offline support with guarded service worker (published site only, never in preview); offline banner "You're offline. Your progress is saved on this device."
- Install card on Home (once a day, never after install): browser prompt on Android/laptop, visual Share → Add to Home Screen guide on iPhone; "Install app" in Profile.
- iOS meta tags and theme-color.

## Technical details
- Add jspdf; PDF drawn from the same resume model as the preview (src/lib/resumePdf.ts). Summary/bullet/ATS/prompt logic stays pure in src/lib/resume.ts with tests in src/test/career.test.ts.
- Admin data in src/lib/admin.ts (mock students, aggregates) and video overrides in the store, all via src/lib/storage.ts; src/data/videos.ts slots stay null and are merged with admin-saved videos. YouTube ID parsing in src/lib/youtube.ts with tests.
- Charts use the existing recharts dependency with design tokens.
- Offline: vite-plugin-pwa generateSW, outDir dist/client, navigateFallback null, NetworkFirst navigations, single guarded registration wrapper with preview-host checks and ?sw=off kill switch.
- Icons rasterised from the SVG with a script into public/.
- Offline and install only work on the published link, not in the editor preview.
