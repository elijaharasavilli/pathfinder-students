<div align="center">

<img src="public/icon.svg" width="88" alt="PathFinder icon" />

# PathFinder

**A free career and learning app for CSE students: pick a role, follow a daily plan, practise interviews with an AI, and prove what you know.**

[![Live app](https://img.shields.io/badge/live-pathfinderstudents.vercel.app-FF6B4A?style=flat-square)](https://pathfinderstudents.vercel.app)
[![Tests](https://github.com/elijaharasavilli/pathfinder-students/actions/workflows/tests.yml/badge.svg)](https://github.com/elijaharasavilli/pathfinder-students/actions/workflows/tests.yml)
![React 19](https://img.shields.io/badge/React-19-149ECA?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?style=flat-square)
![Cloudflare Workers AI](https://img.shields.io/badge/AI-Cloudflare%20Workers%20AI-F38020?style=flat-square)

[**Open the app**](https://pathfinderstudents.vercel.app) · [Demo video](#demo) · [How it works](#how-it-works) · [Run it locally](#run-it-locally)

</div>

## Demo

https://github.com/user-attachments/assets/48209a45-2e99-4357-97d8-bac34f1499be

![Home, AI interview, interview score and roadmap](docs/screens-1.jpg)
![Ask Bunny, ATS resume, verifiable certificate and videos in four languages](docs/screens-2.jpg)

**Look around first:** open the app and tap **Try it without an account**. You are Asha, an example student on day 10. Her data lives in that browser tab only and nothing is written online.

## The problem

Most students ask the same two questions: *what should I learn*, and *am I ready for interviews?* What they get instead is random YouTube videos, no plan, and nobody checking their work. Teachers can't see who is falling behind until it's too late.

## What it does

| For students | For teachers and mentors |
|---|---|
| **Role finder:** a short quiz matches you to 38 CSE career roles | **Mentor dashboard:** every student's progress, job readiness and activity. Teachers get a view-only login |
| **Daily plan:** your goal becomes day-by-day topics, and missed days are re-spread automatically | **Needs attention:** students who have gone quiet are flagged |
| **One day = 3 steps:** watch the useful part of a video, pass a quick quiz, submit your practice | **Practice review:** check and comment on submitted work |
| **Videos in English, Telugu, Tamil or Hindi** | **Feedback inbox and announcements** |
| **Bunny, the AI tutor:** explains in your own style, even Tenglish | **Charts:** role popularity, video languages, weekly active students |
| **AI interview:** Bunny asks 5 questions (typed or spoken) and scores technical knowledge, communication and problem solving out of 10 | **Try it without an account:** one tap opens the real app as an example student |
| **Interview from a job post:** paste a real post and practise for exactly that job. Bunny writes the questions; if it can't, they come from the question bank, picked by the skills in the post | |
| **Career proof:** ATS-ready resume, public portfolio, certificates anyone can verify, interview question bank, aptitude sets | |
| **Works like an app:** installable PWA, offline-friendly, phone-first with a full laptop layout | |

![Mentor dashboard with demo data](docs/mentor-dashboard.jpg)

## How it works

```mermaid
flowchart LR
  S[Student's phone or laptop] -->|React PWA| V[Vercel<br/>TanStack Start SSR]
  S -->|Google sign-in| A[Firebase Auth]
  S -->|progress, plans, submissions| F[(Cloud Firestore<br/>+ security rules)]
  S -->|ID token| B[Bunny worker<br/>Cloudflare Workers]
  B -->|verifies token| A
  B -->|daily limit per student| K[(Workers KV)]
  B -->|chat, practice review, interview scoring| M[Workers AI<br/>Gemma 4 → Qwen 3 → Llama 4 → Llama 3.1]
  T[Mentor] -->|admin-only routes| F
```

1. A student signs in with Google (Firebase Auth) and picks up to two roles with the role finder.
2. The plan engine turns the roles, the student's pace and the end date into a day-by-day plan, which is stored in Firestore. Missed days are spread over the remaining days.
3. Each day unlocks a video segment, a quiz and a practice task. Finishing steps earns XP, streaks and badges and grows the "growth tree".
4. **Bunny** is a separate Cloudflare Worker. The app sends the student's Firebase ID token, and the worker verifies it, checks a daily limit in KV (30 messages a day), and calls Workers AI. If one model is busy or returns something unreadable, it falls back to the next.
5. **AI interview:** the worker asks the model to score all five answers as strict JSON. If that fails, it scores each answer separately and combines the results, so a student always gets a score.
6. Firestore security rules make sure students can only read and write their own data, and only admins and teachers can see the mentor dashboard and feedback. Teachers can only look: the rules refuse every change they try.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript (strict), TanStack Start and Router, Tailwind CSS 4, shadcn/ui (Radix), Framer Motion |
| Data and auth | Firebase Authentication (Google), Cloud Firestore with security rules |
| AI | Cloudflare Workers AI (Gemma 4, Qwen 3, Llama 4 Scout, Llama 3.1) behind a custom worker, Workers KV for rate limits |
| Voice | Web Speech API for speaking answers and listening to questions |
| App | PWA with a service worker (vite-plugin-pwa / Workbox), installable on Android, iOS and desktop |
| Hosting | Vercel (app), Cloudflare Workers (Bunny AI) |
| Quality | Vitest + Testing Library (368 tests), ESLint, Prettier, GitHub Actions |
| Tooling | Bun, Vite 8, nitro |

## Run it locally

You need [Bun](https://bun.sh) and a Firebase project of your own.

```bash
git clone https://github.com/elijaharasavilli/pathfinder-students.git
cd pathfinder-students
bun install
bun run dev          # http://localhost:8080
```

The Firebase web config in `src/lib/firebase.ts` is public by design: security comes from the Firestore rules in `firestore.rules`, not from hiding the config. To use your own Firebase project, replace that config, turn on Google sign-in, and paste `firestore.rules` into Firebase console → Firestore → Rules.

**Bunny (AI worker), optional:**

```bash
cd bunny-worker
bunx wrangler login
bunx wrangler deploy --config wrangler.toml
```

Set `ALLOWED_ORIGINS` in `wrangler.toml` to the sites allowed to call it. The worker needs a Workers AI binding and a KV namespace for the daily limits; no paid API keys are used.

## Testing

```bash
bun run test         # 368 tests across the plan engine, scoring, parsers and UI
bun run lint
```

The tests cover the plan engine and missed-day re-spreading, role matching, readiness and ATS scoring, the Bunny response parsers (including broken or partial model output), the interview flow, the first-time guide, feedback, the teacher view, and the main screens. They run on every push with GitHub Actions.

## What I learned

- **LLMs don't always return clean JSON.** The interview scorer accepts several shapes, rejects incomplete answers, and falls back to scoring one answer at a time. That took it from "busy" errors to a score every time.
- **Free can still be reliable:** a chain of four free models, a per-student daily limit and token verification keep the AI usable without paying for an API.
- **Security lives in the rules, not the UI.** Firestore rules check ownership, field names, sizes and server timestamps, so a modified client can't write anything it shouldn't.
- **Design for the phone first, then the laptop:** a bottom bar on phones and a sidebar from 1024 px, built from the same screens.
- **Tests let me change things fast:** 300+ tests meant big changes, like a new build setup, could be checked in under a minute.

## How it was built

I prototyped the first UI screens with [Lovable](https://lovable.dev), then took the code over. Everything since (the plan engine, Firebase data and security rules, the Bunny AI worker, the AI interview, the mentor dashboard, the laptop layout, the tests and the deployment) I designed and built myself.

## Roadmap

- [x] Daily plans, quizzes, practice review, videos in 4 languages
- [x] Bunny AI tutor and AI interview with scoring
- [x] Mentor dashboard, feedback, first-time guide video, laptop layout
- [x] Teacher accounts (view only, added by the admin)
- [ ] Push reminders for streaks
- [ ] More roles and interview sets

## Author

**Elijah Arasavilli**, B.Tech CSE (AI & Data Science), Jeppiaar University
[GitHub](https://github.com/elijaharasavilli)

PathFinder is free for every student.

## License

All rights reserved. You can read the code and run it to learn from it, but not copy or reuse it without asking. See [LICENSE](LICENSE).
