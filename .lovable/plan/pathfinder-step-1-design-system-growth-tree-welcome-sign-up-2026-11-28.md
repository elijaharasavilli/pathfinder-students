# PathFinder — step 1: design system, Growth Tree, Welcome, Sign up, Onboarding

## What you'll get
- **/DESIGN.md** with every art-direction, typography, layout, motion (19 rules) and engagement rule from your brief, as the standard for all future screens.
- **Welcome (/)**: full-screen particle "river of light" gathering into a winding path, mono label, line-by-line headline "Find your path. / Grow it daily.", count-up stats (16 roles · 4 languages · 1 plan for you), "Get started" and "I already have an account".
- **Sign up (/signup)**: name, phone, email with floating labels, shake on error, green self-drawing check when valid, "Continue with Google" (look only), faint drifting particles.
- **Onboarding (/onboarding/1–4)**: one question per screen, "STEP 0X / 04", thin animated progress line, Back with reverse slide. Languages (multi-select with script tiles அ Aa ह తె), year, hours per day, "Do you know which role you want?". Answers kept in app-wide state.
- **Growth Tree preview (/progress)**: particle tree sized to 12 of 60 days, ember leaves, golden revision particles, bloom bursts for projects, with stats 12 days · 2,560 XP · 12-day streak, level badge, goal ring and streak flame.
- Laptop: Welcome stays full-width; other screens sit in a centered 480px frame with the particle glow behind it.
- Installable on the phone home screen (app name, icon, theme colour); no offline mode.

## Technical details
- Packages: three, @react-three/fiber@^9, @react-three/drei@^10, framer-motion, gsap (ScrollTrigger), lenis, canvas-confetti, zod.
- Tokens in src/styles.css (oklch versions of the given hex colours, light-mode set behind a ThemeToggle); fonts via <link> in __root head; grain overlay + faint grid as CSS utilities.
- src/lib/motion.ts: easings, durations, springs, stagger, press/anticipation variants, reduced-motion helpers.
- ParticleScene (client-only, ssr: false wrapper): one Points geometry, custom shader (soft round sprites, additive, simplex drift, pointer/gyro parallax); shape generators per mode (path, tree(progress), icon silhouettes sampled from an offscreen canvas) in plain TS; GSAP tweens a morph uniform between position buffers. Device tier → 12k / 4k / 1.5k particles, DPR ≤ 1.5, pause via IntersectionObserver + visibilitychange, static SVG fallback for no WebGL / reduced motion.
- Components: Button (variants, magnetic, squash/anticipation), OptionCard, RevealText, StatNumber, ProgressBar, ProgressRing, BottomSheet (drag, elastic 0.18), PageTransition (direction-aware AnimatePresence), Toast, Skeleton, ThemeToggle, StreakFlame, XPBurst (arc path).
- OnboardingContext + mock user/progress data (levels Explorer→Architect, XP, streak freeze) in React context; Lenis on scrollable pages; haptics helper with navigator.vibrate; sounds off by default.
- Manifest + icons in public/, head tags; no service worker.
- Unit tests for level/XP math and tree-size-from-days logic.
- Record architecture rules in AGENTS.md.

## Optional ideas
- Role picker and burst-to-icon reveal screen (the mode is built now, used in the next step).
