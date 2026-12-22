import { createFileRoute, Link } from "@tanstack/react-router";
import { MonoLabel } from "@/components/pf/Bits";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy · PathFinder" }, { name: "description", content: "What PathFinder collects, why, and how to delete it." }] }),
  component: PrivacyPage,
});

const SECTIONS: { h: string; p: string[] }[] = [
  { h: "Who we are", p: ["PathFinder is a free learning app made by Elijah Arasavilli to help students plan careers and learn step by step."] },
  { h: "What we collect", p: [
    "Your account: name, email, and a phone number only if you choose to add it.",
    "Your learning: the role you chose, your plan, progress, XP, quiz scores, notes, and the practice work you submit.",
    "Things you add: resume text and project details you upload for analysis (files are read on your phone; only the text is saved).",
    "Chats with Bunny are kept only on your phone. To answer you, your message and a short summary of your plan are sent to an AI service.",
    "AI interview: your typed or spoken answers are sent to the same AI service to be scored. The scores and your answers are saved with your progress so you can see your history. Voice typing is done by your phone's browser.",
    "Feedback you send (Profile → Send feedback) is saved with your first name so it can be read and fixed.",
    "If the app crashes, a short error report (what broke and on which page) may be sent so it can be fixed. It never includes your work.",
  ] },
  { h: "Why we use it", p: ["To save your progress, build your daily plan, show your results, and improve the app. We do not sell your data or show ads."] },
  { h: "Who can see it", p: [
    "Only you can see your progress and practice work.",
    "The PathFinder admin can see student progress and practice work to help students and keep the app safe.",
    "Your portfolio page and certificates are public only if you create them, and never show your email or phone.",
  ] },
  { h: "Where it is stored", p: ["Your data is stored with Google Firebase (a database service). Bunny runs on Cloudflare. Both are well-known services with strong security."] },
  { h: "Students under 18", p: ["If you are under 18, a parent or guardian must agree before you create an account. Parents can ask us to see or delete their child's data."] },
  { h: "How long we keep it", p: ["Your data stays while your account exists. When you delete your account, your progress and practice work are deleted. Feedback and crash reports are removed once they are dealt with."] },
  { h: "Changes", p: ["If this policy changes in an important way, the app will tell you in the Info box before the change applies."] },
  { h: "Your choices", p: [
    "Download your data any time: Profile → Export my data.",
    "Delete your account and all your data any time: Profile → Delete my account.",
    "Questions or a request to see or delete data: Profile → Send feedback, or contact the PathFinder admin through your college.",
  ] },
];

function PrivacyPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-[720px] px-6 pb-16 pt-12">
      <MonoLabel>— Privacy</MonoLabel>
      <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.06] tracking-[-0.02em]">Your data, in plain words.</h1>
      <p className="mt-3 text-[13px] text-muted-foreground">Version 1.0 · Last updated December 2026</p>
      {SECTIONS.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-[18px] font-semibold">{s.h}</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-muted-foreground">{s.p.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      ))}
      <p className="mt-10 text-center text-[13px]"><Link to="/" className="text-ember">Back to PathFinder</Link></p>
    </main>
  );
}
