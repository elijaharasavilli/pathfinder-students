# PathFinder — Step 3: fixes, plan engine, videos, navigation, daily screens

## Fixes first
1. **Growth Tree role card**: stacked rows — rank badge 1 + full role name + "MAIN BRANCH", rank badge 2 + full name + "SIDE BRANCH"; full-width secondary "Switch focus" button below. Names wrap, never truncate at 360px.
2. **Roles screen**: toggle renamed "My matches" on one line; "— 0 SELECTED · UP TO 2" on its own line above the grid; category chips scroll horizontally with snap, right edge fade, active chip scrolls into view.
3. **Plan generating**: videos line reads "Matching videos in Tamil & English…" from the top 2 ranked languages, or one language when only one is chosen.
4. **Saved on refresh**: preferences, quiz answers, profile, progress and plan state saved to the browser through one storage module, so Firebase can replace it later.

## Plan engine
- Topics catalog: every one of the 30 skills gets an ordered list of topics with title, minutes, "why it matters", one practice task and 5 four-option quiz questions with the right answer.
- Plan generator builds a day-by-day plan: skips topics of "Comfortable" skills and half of "Basics"; orders by role skill order; applies the Blend split (shared skills once, counted for both); packs topics by hours per day; every 7th day is Revision (pulls weak topics); a Project day ends each week (projects from role data).
- Catch-up: 2+ missed days re-spreads remaining topics over remaining days with a calm banner "We adjusted your plan. You're back on track." and an "Extend end date instead" option.
- XP: 50 per task, 100 per day, 200 per project day; levels Lv.1 Explorer to Lv.10 Architect; one streak freeze per week.

## Videos (no invented links)
- Video slots per topic × 4 languages, `{ main: null, backup: null }`, all empty.
- Every topic shows "Search on YouTube" (1st language, sorted by views) plus a secondary button for the 2nd language.
- Filled slot → thumbnail card with title, channel and MAIN/BACKUP tag; empty → "Curated video coming soon" placeholder with the search button.

## Navigation
Bottom nav: Home, Roadmap, Videos, Career, Profile. Sliding ember pill, icon squash on tap, safe-area padding, hides on scroll down. Career shows a teaser card "Job Ready unlocks at 60% · Resume, interview prep, checklist" with a progress ring.

## Screens
1. **Home** — time-of-day greeting with first name and mono date; bento grid (streak + freeze, progress ring, XP bar with level, mini Growth Tree linking to /progress); Today card with checklist (watch video, practice, mini quiz) with self-drawing checks, arc XP burst, vibration; day-complete peak (confetti, "Day 12 complete.", summary row, tomorrow preview, "See you tomorrow"); catch-up banner; 7-day activity strip.
2. **Roadmap** — self-drawing winding SVG path; nodes: done, current (pulsing), locked (shake + "Finish Day 12 first"), Revision (book), Project (trophy); Blend tinting and golden shared-skill dots; week labels; auto-scroll to today; node opens Day detail.
3. **Day detail** — line-reveal title, "DAY 12 · FRONTEND · 45 MIN", why it matters, Main/Backup video cards, practice task, 5-question mini quiz with instant feedback and XP on pass, weak-topic toggle, autosaved notes, "I'm stuck" sheet (ready prompt, Copy, ChatGPT/Gemini/Claude links), "Start focus", "Complete day" CTA.
4. **Focus timer** — full-screen, 25/5 and 50/10, large circular countdown, particle drift slowing on breaks, pause/resume, session count, XP per session.
5. **Weekly recap** — story cards with top progress bars: days, minutes, best streak, top skill, weak topics, tree snapshot, "Week N starts now"; swipe with rubber band, tap left/right. Opens after each 7th day and from Profile.
6. **Videos tab** — topics with filled videos, language chips (ranked first), role filter, saved/watched, search. Empty state explains videos are being curated (all slots are empty for now).
7. **Profile** — initials avatar, both roles with badges + Switch focus, editable ranked video languages, learning languages, days and hours (re-generate with confirmation), theme and sounds toggles, Weekly recap, Reset progress with confirmation.

## Technical details
- New: `src/lib/storage.ts` (load/save with try/catch, versioned key, SSR-safe), `src/data/topics.ts`, `src/data/videos.ts`, `src/lib/youtube.ts` (search URL + thumbnail), `src/lib/xp.ts` or XP rules folded into `src/lib/progress.ts`.
- `src/lib/plan.ts`: `generatePlan(preferences)`, `catchUp(plan, today, mode)`, pure; tests in `src/test/plan.test.ts` for skipping, blend sharing, packing by hours, revision every 7th day, project at week end, catch-up re-spread, XP amounts.
- App store gains plan, completedTopics, weakTopics, notes, quiz results, saved/watched videos, activity dates, focus sessions; progress stays keyed per skill/topic id. Hydration from storage in an effect to avoid SSR mismatch.
- Routes: `/home`, `/roadmap`, `/day/$day`, `/focus`, `/recap`, `/videos`, `/career`, `/profile`; bottom nav component in `src/components/pf/` shown on tab routes only; `/generating` ends at `/home`.
- Topic content is large text: split per skill-category files under `src/data/topics/` to keep files manageable.
- AGENTS.md rules: storage module boundary, topics/videos catalog, plan engine location.
