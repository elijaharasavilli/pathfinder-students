# PathFinder — New "Help me decide" role finder

The old 10-question role quiz is replaced by a 12-question finder written for students who know nothing about tech. The topic quizzes inside Day detail stay as they are. All quiz text is in simple English only.

## The six thinking types (shown only on results)
Builder (ember), Designer (pink #FF7AB6), Analyst (yellow #FFC23C), Guardian (green #2BD576), Architect (blue #4C9EEB), Leader (orange #FF9F43). Each gets an icon and a friendly one-line description. Type names never appear while students are answering.

## Role profiles
All 28 roles get trait weights from 0 to 1 for the six types. Your examples are used as given (Frontend {Build 0.8, Design 0.7}, Backend, Data Analyst, Cybersecurity, DevOps, UI/UX, Product Manager), and I'll give the other 21 roles realistic profiles. Each role also gets a plain-English line, e.g. "Builds the parts of apps and websites you see and tap".

## Questions
- The 12 questions and their answers use your exact wording, with the type mapping kept internal.
- Each question has options A–D plus "I'm not sure yet". Students pick up to 2 with RankedSelect: the 1st pick is worth 2 points and the 2nd is worth 1.
- "I'm not sure yet" scores 0 and, when picked, is the only answer for that question.
- In Q11, answers A and C split their points equally between two types.

## Scoring rules
- Points are added up per type. Each type is divided by the most points it could possibly earn, giving a fair 0–100% profile.
- A role's match % is a weighted similarity between that profile and the role's traits.
- Code-heavy roles lose 15% for "Prefer no code" and 5% for "A little is fine".
- The top two types are primary and secondary. If they are within 5 points of each other, the result is "balanced".
- Confidence depends on how many "not sure" answers there are: High for 0–1, Medium for 2–3, Low for 4 or more.
- Taster feedback moves a type by +10 (loved it), 0 (it was okay) or −10 (not for me), then the top 3 roles re-rank.

## Quiz screens
1. **Intro:** "Not sure what to do? That's completely normal." · "12 everyday questions · about 3 minutes · no right or wrong answers" · a "Let's begin" button.
2. **Questions (Q 01–12):** a mono "Q 04 / 12" label and an animated progress line. Each screen has a big friendly headline and option cards with everyday icons.
   - The helper text reads "Pick your favorite. Add a 2nd if you like."
   - "I'm not sure yet" is a softer ghost card at the bottom.
   - Questions slide in and out, and Back keeps your answers.
3. **Halfway card after Q6:** "Halfway there. Your profile is taking shape." over a softly blurred, unlabeled radar starting to form.

## Results (peak moment)
1. Particles gather into the primary type's icon. The headline reveals "You're a Builder, with a Designer side.", or "You're balanced between Builder and Designer." for a balanced result.
2. A hexagon radar of all six types draws itself, with percentages counting up and each type's description.
3. **"Why we think so":** 2–3 sentences built from the student's actual answers.
4. A muted note: "This shows your interests, not your ability. Every skill here can be learned."
5. **Low confidence:** a calm card offers all six taster tasks.
6. **Top 3 roles:** they reveal one by one, each with a match ring, a plain-English line, level, salary and a line linking it to the student's types. Each has a "Try it · 2 min" button.
7. **Choose roles:** RankedSelect for the 1st and 2nd role. The best role for the primary type is pre-suggested as 1st and the best for the secondary type as 2nd. "Continue" leads into the existing flow (compare → learning mode → role chosen → …).
8. "Share my result" and "Retake quiz". When there is an earlier result, a "what changed" row shows differences like "Designer +12%".

## Try it before you choose (2-minute tasters)
- **Builder:** snap 4 colorful blocks in order, then watch the character walk to the star.
- **Designer:** pick the easier-to-read of two posters, then tune spacing and color with sliders.
- **Analyst:** a 7-day tea shop sales chart; tap the best day and spot the sudden drop.
- **Guardian:** a fake prize message; tap its 3 warning signs.
- **Architect:** tap Phone → Internet → Server → Backup in the right order.
- **Leader:** drag 4 event tasks into order before the deadline.

Each task gives gentle feedback and a short "This is what a <type> does at work" line. It ends with "Did you enjoy this?" (Loved it / It was okay / Not for me).

## Share
A branded dark ember card (type icon, "I'm a Builder with a Designer side", top role, PathFinder logo) is saved as an image. It is shared with the phone's share sheet, or downloaded when sharing isn't available.

## Profile
- Profile gets a "Retake role quiz" entry.
- Answers, profile, confidence, taster feedback and past results are all saved, ready for the Master Prompt later.

## Technical details
- New `src/data/roleFinder.ts`: types, the 12 questions with internal type weights (Q11 split as 0.5/0.5), everyday Lucide icons, "why" phrases per option, and taster definitions. The old `src/data/quiz.ts` and `scoreQuiz` are removed, along with their test.
- `src/data/roles.ts`: add `traits: Partial<Record<TypeId, number>>` and `plain: string` to every role.
- New `src/lib/roleFinder.ts` (pure): `scoreAnswers`, `normalize` (per-type max over all questions), `matchRoles` (cosine-style weighted similarity × 100, minus the code-comfort penalty), `topTypes` with the balanced flag (≤5), `confidence`, `applyTaster`, `whyLines`, `diffProfiles`, `suggestRoles`.
- New `src/test/roleFinder.test.ts`: normalization, Q11 split, "not sure" = 0, tie detection, confidence levels, code-comfort adjustment, taster ±10, all 28 roles having traits.
- Store: `finder: { answers, tasters, history: Result[] }` persisted through `src/lib/storage.ts`. `quizAnswers` is replaced; the "not sure" exclusivity is enforced in the select handler.
- Routes: `quiz.$q.tsx` is rewritten (q = intro | 1–12 | half); `quiz.results.tsx` is rewritten. Tasters live in `src/components/pf/tasters/` (one file each) and open in BottomSheet. `RadarHex` is an SVG component with a pathLength draw.
- Particles: an `icon` shape using the type's glyph via the existing SVG-sample path.
- Share: add `html-to-image`, render an off-screen `ShareCard`, `toPng` → `navigator.share({ files })`, with an anchor download as the fallback. It runs client-only through a dynamic import.
- AGENTS.md: add rules for the role-finder data and scoring locations.
