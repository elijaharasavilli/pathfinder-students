/**
 * "Go to roadmap", "open home", "roadmap open cheyyi", "resume page kholo" → open the page directly.
 * Runs on the phone: instant, and doesn't use any of the student's 30 daily Bunny messages.
 */
const PAGES: [RegExp, string, string][] = [
  [/\b(home|homepage|home page|dashboard|main page|today)\b/, "/home", "Home"],
  [/\b(road ?map|plan|my plan)\b/, "/roadmap", "Roadmap"],
  [/\b(videos?)\b/, "/videos", "Videos"],
  [/\b(resume|cv)\b/, "/career/resume", "Resume builder"],
  [/\b(interview)\b/, "/career/interview", "Interview prep"],
  [/\b(aptitude)\b/, "/career/aptitude", "Aptitude"],
  [/\b(analy[sz]e|upload)\b/, "/career/analyze", "Analyze resume & projects"],
  [/\b(portfolio)\b/, "/career/portfolio", "My portfolio"],
  [/\b(certificate)\b/, "/career/certificate", "Certificate"],
  [/\b(milestones?)\b/, "/career/milestones", "Milestones"],
  [/\b(checklist)\b/, "/career/checklist", "Job checklist"],
  [/\b(career|jobs?)\b/, "/career", "Career hub"],
  [/\b(master ?prompt|prompts?)\b/, "/master-prompt", "Master Prompt"],
  [/\b(roles?)\b/, "/roles", "Roles"],
  [/\b(progress|stats)\b/, "/progress", "Progress"],
  [/\b(inbox|info ?box|announcements?|notifications?)\b/, "/inbox", "Info box"],
  [/\b(profile|settings?|account)\b/, "/profile", "Profile"],
];

// "go to", "open", "take me", "show me", "navigate" + Tenglish/Tanglish/Hinglish: vellu, po, poga, jao, kholo, thira, open cheyyi/pannu/karo
const INTENT = /\b(go( to)?|open|take me|show me|navigate|vellu|vellandi|po|ponga|poga|jao|chalo|kholo|thira|thirakka|cheyyi|pannu|karo|le chalo)\b/;
const QUESTION = /\b(what|why|how|explain|enti|enna|kya|kaise|ela|epdi)\b|\?/;

/** Returns the page to open, or null when the message is a real question for the AI. */
export function navTarget(text: string): { to: string; name: string } | null {
  const t = text.toLowerCase().trim();
  if (t.length > 60 || !INTENT.test(t) || QUESTION.test(t)) return null;
  for (const [re, to, name] of PAGES) if (re.test(t)) return { to, name };
  return null;
}
