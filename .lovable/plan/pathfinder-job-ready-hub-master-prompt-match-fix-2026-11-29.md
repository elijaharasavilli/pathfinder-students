# PathFinder: Job Ready hub, Master Prompt, match-% fix

Role-finder questions and Day-detail topic quizzes stay untouched. Everything follows /DESIGN.md and src/lib/motion.ts.

## Build order

1. Match % fix
   - `rankRoles` in src/lib/roleFinder.ts gets a min-max rescale across all 28 roles: best lands 90–97%, weakest 30–40%, order unchanged (code-comfort penalty applied before rescale).
   - Tests: order preserved, range bounds, top 3 at least 3 points apart when raw scores differ, equal raw scores stay equal.

2. Career hub (/career)
   - Bento grid of 10 section cards, 45ms stagger, origin open (shared layoutId). Sections unlock visually at 60% plan progress but are always viewable ("Unlocks at 60%" lock chip).
   - Readiness hero (the one standout): ring with count-up, weighted 30/20/15/15/10/10, breakdown bars, "Next best step" card picking the component with the largest possible gain.

3. Section screens (each its own route under /career/...)
   - Checklist: 9 items with expandable how-to steps; self-drawing check, XP burst, vibration. Interview, mock, aptitude and application items auto-tick from their sections.
   - Resume builder: Edit/Preview toggle on mobile, side by side on laptop; Classic and Modern single-column templates; white A4 preview; prefill from skills and completed project days; "Write it for me" templates and action-verb picker; live ATS panel with keyword chips (tap missing → highlights the section); score ring; Download PDF via window.print with print-only CSS; autosave.
   - Interview prep: 20 questions for each of the 28 roles, specific to that role (8 fundamentals, 8 practical, 4 HR; 560 total) with outline, common mistake, difficulty, Practiced toggle; flashcards (3D flip, rubber-band, review-again queue); mock interview (8 questions, 2-min ring, self-rating, end screen with score, strengths, revisit list, XP).
   - Aptitude: Quantitative, Logical, Verbal × 5 sets × 10 MCQs with step-by-step solutions; per-set timer; score/accuracy history chart.
   - Coding path (roles with codeLevel low/high only): 4-level ladder with topics and platform home-page links; weekly target 5/10/15, "+1 solved", streak.
   - Profile builders: LinkedIn headlines + About, GitHub README, 3 outreach templates; copy buttons with animated Copied.
   - Job tracker: Kanban Wishlist → Applied → Interview → Offer/Rejected; spring drag on desktop, swipe + "Move to" sheet on mobile; weekly stats, interview rate; confetti on Offer.
   - Role guide: before-you-apply steps, where freshers find jobs, free certificates (official home pages only), 30-day timeline, CTC vs in-hand and negotiation tips.
   - Achievements: 9 badges with particle burst + flip unlock; shelf in Profile with silhouettes and conditions.

4. Master Prompt (/master-prompt, linked from Profile and Career)
   - Pure `buildMasterPrompt(state, { includeContact })` and `buildQuickPrompt(id, state)` in src/lib/masterPrompt.ts; sections skipped when data is missing.
   - UI: particles form a document shape on first open, then the card reveals; collapsible sections; real word count label; Copy, Download .txt, Share, open ChatGPT/Claude/Gemini (auto-copy + toast); 8 quick-prompt chips; contact toggle off by default.

## Technical details

- New data: src/data/interview/<category>.ts (each file holds the roles of that category, keyed by role id), src/data/aptitude/ (quant, logical, verbal), src/data/career.ts (checklist guides, job sites, certificates, coding ladders, timeline, salary tips, action verbs, role keywords), src/data/badges.ts.
- New pure logic with tests: src/lib/readiness.ts (score, next step), src/lib/resume.ts (prefill, writers, ATS checks, score), src/lib/badges.ts (unlock rules), src/lib/masterPrompt.ts; validation test that every MCQ has 4 options, 1 correct answer and a solution, and every one of the 28 roles has exactly 8/8/4 interview questions.
- Store: new persisted `career` slice (checklist, resume, interview practiced/mock results, aptitude history, coding counter, applications, badges seen) via src/lib/storage.ts.
- New particle shape "document" in src/lib/particles/shapes.ts.
- AGENTS.md rules added for the career data, readiness and master prompt modules.

## Notes
- Interview, aptitude and guide content is authored by me and should be reviewed for accuracy.
- No AI API; all "write for me" text is template-based.
