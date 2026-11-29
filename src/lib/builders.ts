/** Template-based profile text (no AI). */
export type BuilderCtx = { name: string; role: string; role2?: string | undefined; skills: string[]; projects: string[]; year: string | null; tools: string[] };

const first = (n: string) => n.trim().split(/\s+/)[0] || "there";
const top = (xs: string[], n: number) => xs.slice(0, n).join(" | ");
const stage = (y: string | null) => (y === "Graduate" ? "CSE graduate" : y ? `${y}-year CSE student` : "CSE student");

export function linkedinHeadlines(c: BuilderCtx): string[] {
  return [
    `Aspiring ${c.role} | ${top(c.skills, 3) || "Learning every day"}`,
    `${stage(c.year)} | Building ${c.projects[0] ?? "real projects"} | Open to ${c.role} roles`,
    `${c.role}${c.role2 ? ` & ${c.role2}` : ""} in the making | ${top(c.tools, 2) || top(c.skills, 2)} | Fresher`,
  ];
}

export function linkedinAbout(c: BuilderCtx) {
  return [
    `Hi, I'm ${first(c.name)} — a ${stage(c.year)} working towards a ${c.role} role.`,
    "",
    `What I work with: ${c.skills.slice(0, 6).join(", ") || "core computer science fundamentals"}.`,
    c.projects.length ? `What I've built: ${c.projects.slice(0, 3).join("; ")}.` : "What I'm building: my first role projects, one step at a time.",
    "",
    `I learn something every day and enjoy turning ideas into working results${c.role2 ? `, with a growing interest in ${c.role2}` : ""}.`,
    `Open to ${c.role} internships and fresher roles. Happy to connect!`,
  ].join("\n");
}

export function githubReadme(c: BuilderCtx) {
  const badges = [...c.skills, ...c.tools].slice(0, 10).map((s) => `![${s}](https://img.shields.io/badge/${encodeURIComponent(s.replace(/-/g, "--"))}-informational?style=flat)`).join(" ");
  const projects = c.projects.length ? c.projects.slice(0, 3).map((p) => `- **${p}** — what it does, the tech used, and a live link.`).join("\n") : "- Coming soon — follow along!";
  return `# Hi, I'm ${first(c.name)}

${stage(c.year)} learning to become a **${c.role}**${c.role2 ? ` (and exploring ${c.role2})` : ""}.

## Skills
${badges || "Learning the fundamentals."}

## Pinned projects
${projects}

## Currently
- Learning: ${c.skills[0] ?? "the basics"}
- Open to: ${c.role} internships and fresher roles
`;
}

export function outreach(c: BuilderCtx) {
  const n = first(c.name), proj = c.projects[0] ?? "my latest project";
  return [
    { id: "recruiter", title: "To a recruiter", body: `Subject: ${c.role} fresher — ${n}\n\nHi [Recruiter name],\n\nI'm ${n}, a ${stage(c.year)} applying for the ${c.role} role at [Company]. I recently built ${proj}, which helped me practise ${c.skills.slice(0, 2).join(" and ") || "the core skills"} the role needs.\n\nMy resume is attached and my work is on GitHub: [link]. I'd be glad to share more or do a quick call.\n\nThank you for your time,\n${c.name || n}` },
    { id: "alumnus", title: "To an alumnus for a referral", body: `Hi [Name],\n\nI'm ${n}, a ${stage(c.year)} from [your college] — I saw you work at [Company] and I'd love to learn from you.\n\nI'm preparing for ${c.role} roles and built ${proj}. If you feel my profile fits, could you refer me for [Job ID / role]? I've attached my resume.\n\nEven a short tip about the interview would mean a lot. Thank you!\n${c.name || n}` },
    { id: "followup", title: "Follow-up after a week", body: `Hi [Name],\n\nI hope you're doing well. I'm following up on my application for the ${c.role} role (applied on [date]).\n\nSince then, I've also [one new thing you did, e.g. finished ${proj}]. I'm still very interested and happy to share anything else you need.\n\nThank you,\n${c.name || n}` },
  ];
}
