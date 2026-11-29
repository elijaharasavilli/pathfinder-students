# PathFinder — Ranked preferences, roles and plan flow

Everything already built stays; new screens reuse the existing design system, motion constants and ParticleScene.

## New onboarding flow
```text
01 Video languages (ranked, up to 4)
02 Year  ->  03 Hours  ->  04 Code comfort  ->  05 What you know
06 Know your role?
   ├─ Yes -> Choose roles (ranked, up to 2)
   └─ No  -> 10-question quiz -> Top 3 results (rank up to 2)
        -> Compare (if 2) -> Learning mode Focus/Blend (if 2)
        -> Role chosen moment -> Programming languages (if code roles)
        -> Choose your days -> Plan generating -> /progress
```

## Screens
1. **RankedSelect** (one shared piece): tap order = rank, popping number badges, ember / gold / blue rank borders, tap to remove with re-numbering, "Swap 1 ⇄ 2" pill, max-limit dim + shake + toast, mono counter label, screen-reader rank announcements.
2. **Video languages**: RankedSelect, MAIN VIDEOS / BACKUP VIDEOS tags.
3. **Code comfort**: Love it / A little is fine / Prefer no code.
4. **What you know**: grouped skill chips cycling Not yet → Basics → Comfortable, "I'm a complete beginner", live "— 6 SKILLS · SAVES ~9 DAYS".
5. **Choose your roles**: search, category chips with sliding indicator, "Matches for you" toggle, level sections, 2-column cards with info button, sticky bar with both icons, swap pill and overlap ring.
6. **Role detail sheet**: grows from the card, draggable, stats count-up, day-in-role, skills (known ones green), tools, projects, certificates, growth timeline, "Set as 1st/2nd choice".
7. **Compare**: animated bars, shared skills in a glowing middle column, unique skills each side.
8. **Learning mode**: Focus or Blend with 90/10 … 50/50 split bars.
9. **Role chosen**: particles form 1st role icon large, 2nd smaller beside it, line-reveal sentence.
10. **Programming languages**: "Already know" checks + "Want to learn" ranked (up to 2), Recommended / Known tags.
11. **Quiz**: 10 questions, up to 2 ranked answers (2 pts / 1 pt), results reveal top 3 with match rings and a reason line.
12. **Choose your days**: huge number, slider 15–180, chips, reality-check card (green / yellow / ember with Apply) and mono breakdown.
13. **Plan generating**: path splitting into two branches, checklist lines using real top-2 language names, confetti, "Your plan is ready."
14. **/progress**: two-branch tree, golden shared-skill leaves, "Switch focus" morph + toast "Switched. Your progress is safe."

Welcome stats become computed from the data files.

## Technical details
- Data: `src/data/languages.ts`, `programmingLanguages.ts`, `skills.ts` (30), `roles.ts` (28 roles, all fields), `quiz.ts` (10 questions with role weights).
- Store (`app-store.tsx`): `preferences = { videoLanguages, roles:[{id,rank}], learnLanguages, knownLanguages, knownSkills:[{id,level}], codeComfort, roleMode, blendSplit, days }`; progress keyed by skill/topic id; `swapRoles()`.
- Pure TS rules in `src/lib/plan.ts`: skill overlap %, days saved by known skills, blended base days, hours scaling, reality-check state, quiz scoring, code-comfort match. Unit tests in `src/test/plan.test.ts`.
- Components in `src/components/pf/`: RankedSelect, RankBadge, SkillChip, RoleCard, RoleDetailSheet (layoutId), OverlapRing, CompareBars, SplitBars, Confetti.
- Particles (`shapes.ts`): `dualIcon` and `branchingPath` / two-branch `tree` modes; morph via existing GSAP tween. Density stays within the current device tiers.
- Routes: onboarding steps extended; new `/roles`, `/compare`, `/mode`, `/chosen`, `/languages`, `/quiz/$q`, `/quiz/results`, `/days`, `/generating`.
- Lucide icon per role mapped by name; particle icon shapes sampled from simple per-category SVG paths.
- AGENTS.md: record data folder as single source of truth and plan rules location.
