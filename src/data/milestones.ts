/** Real-world milestones for creator and independent paths (self-reported, celebrated in the app). */
export type Milestone = { id: string; title: string; hint: string };
export type MilestoneSet = { id: "creator" | "editor" | "business"; title: string; items: Milestone[] };

const CREATOR: MilestoneSet = { id: "creator", title: "Creator milestones", items: [
  { id: "c-first", title: "Publish your first video", hint: "Done is better than perfect. Ship it." },
  { id: "c-ten", title: "Publish 10 videos", hint: "Consistency teaches you more than any course." },
  { id: "c-100", title: "Reach 100 subscribers / followers", hint: "Your first real audience." },
  { id: "c-1k", title: "Reach 1,000", hint: "A big signal that your niche works." },
  { id: "c-collab", title: "First collaboration or brand deal", hint: "Always disclose paid promotions." },
  { id: "c-money", title: "Unlock monetisation", hint: "Check the platform's official requirements — they change." },
  { id: "c-10k", title: "Reach 10,000", hint: "You're now a creator brands notice." },
] };
const EDITOR: MilestoneSet = { id: "editor", title: "Editor milestones", items: [
  { id: "e-reel", title: "Make a before/after showreel", hint: "Your #1 sales tool." },
  { id: "e-client", title: "First paid editing client", hint: "Agree scope and revisions in writing." },
  { id: "e-testimonial", title: "First testimonial", hint: "Ask right after a happy delivery." },
  { id: "e-five", title: "5 happy clients", hint: "Referrals start here." },
  { id: "e-retainer", title: "First monthly retainer", hint: "Steady income for steady work." },
] };
const BUSINESS: MilestoneSet = { id: "business", title: "Independent work milestones", items: [
  { id: "b-samples", title: "3 portfolio samples ready", hint: "Proof beats promises." },
  { id: "b-client", title: "First paying client", hint: "Small is fine. Deliver brilliantly." },
  { id: "b-testimonial", title: "First testimonial", hint: "Put it on your portfolio page." },
  { id: "b-10k", title: "Earn your first ₹10,000", hint: "Keep records for taxes." },
  { id: "b-retainer", title: "First monthly retainer client", hint: "Your business is real now." },
] };

/** Which milestone list fits the student's roles (or null for job-seeking paths). */
export function milestoneSetFor(roleIds: string[]): MilestoneSet | null {
  if (roleIds.some((r) => r === "youtube-creator" || r === "shortform-creator")) return CREATOR;
  if (roleIds.includes("video-editor")) return EDITOR;
  if (roleIds.some((r) => r === "social-media-manager" || r === "digital-marketer" || r === "ai-freelancer")) return BUSINESS;
  return null;
}
