# Pathfinder Students

Build "PathFinder", a mobile-first PWA that helps CSE students choose a career role and follow a daily learning plan. FRONTEND ONLY with mock data in React context. No backend, no real auth (Firebase will be added later in code).



GOAL: this must feel extraordinary, like an award-winning (Awwwards-level) cinematic product, not a template. Students should feel excited to open it every day.



TECH: React + TypeScript + Tailwind + shadcn/ui + Framer Motion (UI motion) + Three.js via @react-three/fiber and @react-three/drei (particle visuals) + GSAP with ScrollTrigger (cinematic scroll reveals) + Lenis (smooth scrolling) + Lucide icons + canvas-confetti.



FIRST: create /DESIGN.md containing every rule below. All future screens must follow it.



=== ART DIRECTION (from my reference) ===

Cinematic dark interface: near-black canvas, ONE glowing hero visual made of thousands of living particles, huge confident typography with lots of negative space, small monospace labels, and big premium stat numbers (like "99.7%", "<50ms" style). Calm, expensive, alive.

Avoid: purple/blue AI gradients, glassmorphism, neon everywhere, emoji overload, stock images, cluttered screens.



COLORS

- Canvas #08090B, surface #111215, raised #18191D, border rgba(255,255,255,0.08), text #F4F2EE, muted #8A8E96.

- Signature glow (particles, hero accents): ember gradient #FF4D6D → #FF8A5B.

- Success/progress #2BD576, XP/streak #FFC23C, info #4C9EEB, primary action button #FF6B4A.

- Light mode (optional toggle): canvas #F6F4EF, surface #FFFFFF, text #121316; particles become darker ember tones.



TYPOGRAPHY

- Display: "Bricolage Grotesque" 600, very large (48–72px mobile hero, up to 120px desktop), letter-spacing -0.03em, line-height 0.95.

- Body: "Plus Jakarta Sans". Labels and numbers: "JetBrains Mono" uppercase 11px with letter-spacing 0.12em (e.g. "— STEP 02 / 04").

- Stats: big display numbers with tiny mono captions underneath.



LAYOUT

- Generous spacing, 8px scale, 20px card radius, pill buttons, 1px subtle borders with a faint top highlight.

- Background depth: soft radial ember glow behind hero visuals, 3% film-grain noise overlay, very faint grid lines.



=== SIGNATURE VISUAL: THE GROWTH TREE ===

Build a reusable <ParticleScene> with Three.js points (custom shader, additive blending, soft round glowing particles, gentle drift with simplex noise, slight mouse/touch/gyro parallax).

Modes:

1. "path" (Welcome): particles flow like a river of light, then gather into a glowing winding path.

2. "tree" (Progress): a particle tree whose size and leaf density grow with the student's completed days (mock: 12 of 60). Completed days = ember leaves, revision days = golden particles, projects = small bloom bursts.

3. "burst-to-icon" (Role chosen): particles explode outward and re-form into the chosen role's icon silhouette.

Smoothly morph particle positions between modes (GSAP tween on attribute buffers).

PERFORMANCE: detect device power; use ~12k particles on desktop, ~4k on mid phones, ~1.5k on low-end; cap pixel ratio at 1.5; pause rendering when off-screen or tab hidden; if WebGL is unavailable or prefers-reduced-motion is on, show a static glowing SVG version instead.



=== MOTION SYSTEM (create /lib/motion.ts) ===

Easing: enter cubic-bezier(0.22,1,0.36,1); move cubic-bezier(0.65,0,0.35,1); exit cubic-bezier(0.4,0,1,1).

Durations: micro 140ms, small 220ms, medium 320ms, large 480ms, cinematic 800–1200ms, celebration 700–900ms.

Springs: snappy {500,30}, smooth {260,26}, bouncy {380,14}.

Text reveals: headlines reveal line by line (mask slide-up per line, 80ms stagger); stat numbers count up when they enter view (GSAP ScrollTrigger).



Apply these 19 rules everywhere:

1. Exaggeration: only big moments get big motion (role chosen, day complete, plan ready).

2. Origin: sheets, modals and detail pages grow from the tapped element (shared layoutId).

3. Stagger: lists and cards enter 45ms apart (fade + rise 14px).

4. Squash & stretch: buttons press to scaleX 1.03 / scaleY 0.94, then spring back.

5. Rubber band: draggable sheets and carousels have elastic edges (dragElastic 0.18) and snap back.

6. Doherty threshold: visual feedback within 100ms of any tap; waits over 400ms show skeleton shimmer.

7. Anticipation: primary CTAs dip 2px for 80ms before launching forward.

8. Fitts's law: tap targets ≥ 48px; main CTA full-width at the bottom thumb zone on mobile.

9. Slow in, slow out: all movement uses the easing curves above.

10. Hick's law: one question per screen, max 4–6 options, details hidden in sheets.

11. Follow-through: elements overshoot slightly and settle; icons wobble once after cards stop.

12. Arcs: flying elements (XP to counter, confetti, task chips) travel on curved paths.

13. Von Restorff: exactly ONE standout element per screen.

14. Timing: small things move fast, large surfaces move slower.

15. Interruptible: springs only, never block the user during animations.

16. Secondary action: lifted cards tilt their icon 6deg and brighten their border; streak increase pops small sparks.

17. Solid drawing: consistent light from top, consistent depth and borders everywhere.

18. Frequency: frequent actions are subtle and fast; rare milestones are rich and cinematic.

19. Peak-end rule: quiz results, plan reveal and day-complete endings are the most delightful moments; every session ends with "See you tomorrow" and a preview of tomorrow's topic.

Extras: magnetic primary buttons on desktop (up to 6px toward cursor), Lenis smooth scrolling on scrollable pages, page transitions with AnimatePresence (slide by direction), Android vibration on task complete (navigator.vibrate), optional soft UI sounds (off by default). Respect prefers-reduced-motion (replace movement with fades).



=== ENGAGEMENT (healthy motivation) ===

XP per task, levels (Lv.1 "Explorer" to Lv.10 "Architect"), daily goal ring, streak with 1 weekly "streak freeze", tomorrow-topic teaser, and the Growth Tree as the emotional core: "Your tree grows every day you learn."



=== REUSABLE COMPONENTS ===

ParticleScene, Button (primary/secondary/ghost, magnetic), OptionCard (single/multi select, self-drawing SVG check, glowing ember border when selected), RevealText, StatNumber (count-up with mono caption), ProgressBar, ProgressRing, BottomSheet (draggable, rubber band), PageTransition, Toast, Skeleton, ThemeToggle, StreakFlame (animated SVG), XPBurst (arc to counter).



=== SCREENS IN THIS STEP ===

1. Welcome (cinematic): full-screen ParticleScene in "path" mode. Mono label "— CAREER & LEARNING PATHS FOR CSE STUDENTS". Huge headline revealing line by line: "Find your path. / Grow it daily." Three stats counting up at the bottom: "16 roles", "4 languages", "1 plan for you". Buttons: "Get started" (primary) and "I already have an account" (ghost).

2. Sign up: dark minimal form (name, phone, email) with floating labels, inline validation (shake on error, green check when valid), "Continue with Google" button (UI only). Faint particles drifting in the background.

3. Onboarding, one question per screen with mono step label ("STEP 01 / 04"), thin animated progress line, Back button with reverse transition:

   a. Video language (multi-select): Tamil (அ), English (Aa), Hindi (ह), Telugu (తె), each with its script letter in a colored tile.

   b. Year of study: 1st, 2nd, 3rd, 4th, Graduate.

   c. Hours per day: 1, 2, 3, 4+.

   d. "Do you know which role you want?" → "Yes, I know" / "No, help me decide".

   Store all answers in global context.

4. Preview page /progress showing the Growth Tree in "tree" mode with stats beside it (12 days done, 2,560 XP, 12-day streak), so I can see the signature visual now.



RESPONSIVE: phone first. On laptop, keep the cinematic full-width Welcome; for app screens show a centered 480px app frame with the particle scene glowing softly behind it.

Quality bar: every screen should look like it won a design award.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pathfinder-students.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/70575537-1519-4498-8076-17bb77bdd424).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
