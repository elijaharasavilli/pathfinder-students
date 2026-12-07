/** The first-time app guide: a short video, then these steps on Home. Pure data, unit-tested. */

/** Put the guide video in public/guide/first-time.mp4 (tall phone video). Until then the guide starts with a welcome card. */
export const GUIDE_VIDEO = "/guide/first-time.mp4";

export type GuideStep = { target: string | null; title: string; body: string };
export const GUIDE_STEPS: GuideStep[] = [
  { target: '[data-tour="today"]', title: "This is your day.", body: "Every day has 3 steps: watch the video, pass the quiz (3 of 5), and submit your practice. The day completes when all 3 are done." },
  { target: '[data-tour="nav-roadmap"], [data-tour="side-roadmap"]', title: "Your roadmap.", body: "See your whole plan day by day: learning days, revision every 7th day, and project days." },
  { target: '[data-tour="nav-videos"], [data-tour="side-videos"]', title: "Videos in your language.", body: "Hand-picked lessons in English, Telugu, Tamil or Hindi, starting at the exact useful part." },
  { target: '[data-tour="nav-career"], [data-tour="side-career"]', title: "Career hub.", body: "AI interview practice with Bunny, resume builder, portfolio page, certificate and expert prompts — all here." },
  { target: '[data-tour="bunny"]', title: "Stuck? Ask Bunny.", body: "Bunny explains in your style — English, Tenglish, Tanglish or Hinglish — and takes you to the right page. Drag Bunny anywhere." },
  { target: '[data-tour="nav-profile"], [data-tour="side-profile"]', title: "Profile.", body: "Settings, Lite mode, Send feedback, and Replay app guide if you want to see this tour again." },
  { target: null, title: "You're ready.", body: "Let's open Day 1 together. Watch the video first — the quiz and practice unlock as you go." },
];

/** Show the guide when the student hasn't finished it on any device. */
export const guideNeeded = (seen: string | null | undefined) => !seen;
