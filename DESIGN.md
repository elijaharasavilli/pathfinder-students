# PathFinder — Design System

Every screen follows these rules. Tokens live in `src/styles.css`, motion constants in `src/lib/motion.ts`.

## Art direction
Cinematic dark interface: near-black canvas, ONE glowing hero visual made of thousands of living particles, huge confident typography with lots of negative space, small monospace labels, big premium stat numbers. Calm, expensive, alive.
Avoid: purple/blue AI gradients, glassmorphism, neon everywhere, emoji overload, stock images, cluttered screens.

## Colors
- Canvas #08090B · Surface #111215 · Raised #18191D · Border rgba(255,255,255,0.08) · Text #F4F2EE · Muted #8A8E96
- Signature glow (particles, hero accents): ember gradient #FF4D6D → #FF8A5B
- Success/progress #2BD576 · XP/streak #FFC23C · Info #4C9EEB · Primary action #FF6B4A
- Light mode (toggle): canvas #F6F4EF, surface #FFFFFF, text #121316; particles become darker ember tones.

## Typography
- Display: Bricolage Grotesque 600, 48–72px mobile hero, up to 120px desktop, letter-spacing -0.03em, line-height 0.95.
- Body: Plus Jakarta Sans.
- Labels & numbers: JetBrains Mono, uppercase 11px, letter-spacing 0.12em (e.g. "— STEP 02 / 04").
- Stats: big display numbers with tiny mono captions underneath.

## Layout
- 8px spacing scale, generous whitespace, 20px card radius, pill buttons, 1px subtle borders with a faint top highlight.
- Background depth: soft radial ember glow behind hero visuals, 3% film-grain overlay, very faint grid lines.
- Phone first. Laptop: Welcome stays full-width cinematic; app screens sit in a centered 480px frame with the particle scene glowing behind it.

## Signature visual: the Growth Tree (`ParticleScene`)
Three.js points, custom shader, additive blending, soft round glowing particles, simplex-noise drift, mouse/touch/gyro parallax.
Modes: `path` (river of light gathers into a winding path), `tree` (size and leaf density grow with completed days; ember = completed, gold = revision, bloom bursts = projects), `icon` (burst-to-icon for the chosen role). Morph between modes by tweening attribute buffers with GSAP.
Performance: ~12k particles desktop, ~4k mid phones, ~1.5k low-end; pixel ratio ≤ 1.5; pause off-screen or when tab hidden; static glowing SVG when WebGL is missing or reduced motion is on.

## Motion system
Easing: enter cubic-bezier(0.22,1,0.36,1); move cubic-bezier(0.65,0,0.35,1); exit cubic-bezier(0.4,0,1,1).
Durations: micro 140ms, small 220ms, medium 320ms, large 480ms, cinematic 800–1200ms, celebration 700–900ms.
Springs: snappy {500,30}, smooth {260,26}, bouncy {380,14}.
Text reveals line by line (mask slide-up, 80ms stagger). Stat numbers count up on entering view.

1. Exaggeration: only big moments get big motion (role chosen, day complete, plan ready).
2. Origin: sheets, modals, detail pages grow from the tapped element (shared layoutId).
3. Stagger: lists/cards enter 45ms apart (fade + rise 14px).
4. Squash & stretch: buttons press to scaleX 1.03 / scaleY 0.94, spring back.
5. Rubber band: draggable sheets/carousels use dragElastic 0.18 and snap back.
6. Doherty threshold: feedback within 100ms; waits over 400ms show skeleton shimmer.
7. Anticipation: primary CTAs dip 2px for 80ms before launching.
8. Fitts's law: tap targets ≥ 48px; main CTA full-width in the bottom thumb zone on mobile.
9. Slow in, slow out: all movement uses the easing curves above.
10. Hick's law: one question per screen, max 4–6 options, details in sheets.
11. Follow-through: overshoot slightly and settle; icons wobble once after cards stop.
12. Arcs: flying elements (XP, confetti, chips) travel on curved paths.
13. Von Restorff: exactly ONE standout element per screen.
14. Timing: small things move fast, large surfaces slower.
15. Interruptible: springs only, never block the user.
16. Secondary action: lifted cards tilt their icon 6deg and brighten border; streak increase pops sparks.
17. Solid drawing: consistent light from top, consistent depth and borders.
18. Frequency: frequent actions subtle and fast; rare milestones rich and cinematic.
19. Peak-end: quiz results, plan reveal and day-complete are the most delightful; every session ends with "See you tomorrow" + tomorrow's topic.

Extras: magnetic primary buttons on desktop (≤6px), Lenis on scrollable pages, direction-aware page transitions, navigator.vibrate on task complete, soft UI sounds off by default. prefers-reduced-motion replaces movement with fades.

## Engagement
XP per task, levels Lv.1 Explorer → Lv.10 Architect, daily goal ring, streak with one weekly streak freeze, tomorrow-topic teaser, and the Growth Tree as the emotional core: "Your tree grows every day you learn."

## Components
ParticleScene, Button (primary/secondary/ghost, magnetic), OptionCard, RevealText, StatNumber, ProgressBar, ProgressRing, BottomSheet, PageTransition, Toast, Skeleton, ThemeToggle, StreakFlame, XPBurst — in `src/components/pf/`.
