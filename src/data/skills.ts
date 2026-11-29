export type SkillCategory = "Web" | "Programming" | "Data" | "Systems" | "Tools & work" | "AI & no-code" | "Creator & marketing";
export type Skill = { id: string; name: string; category: SkillCategory };

export const SKILL_CATEGORIES: SkillCategory[] = ["Web", "Programming", "Data", "Systems", "Tools & work", "AI & no-code", "Creator & marketing"];

export const SKILLS: Skill[] = [
  { id: "html", name: "HTML", category: "Web" },
  { id: "css", name: "CSS", category: "Web" },
  { id: "js", name: "JavaScript basics", category: "Web" },
  { id: "react", name: "React basics", category: "Web" },
  { id: "nodejs", name: "Node.js basics", category: "Web" },
  { id: "apis", name: "APIs / REST", category: "Web" },
  { id: "python", name: "Python basics", category: "Programming" },
  { id: "java", name: "Java basics", category: "Programming" },
  { id: "c", name: "C basics", category: "Programming" },
  { id: "cpp", name: "C++ basics", category: "Programming" },
  { id: "oop", name: "OOP", category: "Programming" },
  { id: "dsa", name: "DSA basics", category: "Programming" },
  { id: "sql", name: "SQL basics", category: "Data" },
  { id: "excel", name: "Excel", category: "Data" },
  { id: "stats", name: "Statistics basics", category: "Data" },
  { id: "powerbi", name: "Power BI / Tableau", category: "Data" },
  { id: "ml", name: "ML basics", category: "Data" },
  { id: "dbms", name: "DBMS concepts", category: "Data" },
  { id: "linux", name: "Linux basics", category: "Systems" },
  { id: "shell", name: "Shell scripting", category: "Systems" },
  { id: "os", name: "Operating systems", category: "Systems" },
  { id: "networking", name: "Networking basics", category: "Systems" },
  { id: "cloud", name: "Cloud basics", category: "Systems" },
  { id: "docker", name: "Docker basics", category: "Systems" },
  { id: "security", name: "Security basics", category: "Systems" },
  { id: "git", name: "Git & GitHub", category: "Tools & work" },
  { id: "figma", name: "Figma basics", category: "Tools & work" },
  { id: "testing", name: "Software testing", category: "Tools & work" },
  { id: "agile", name: "Agile & Jira", category: "Tools & work" },
  { id: "communication", name: "Writing & communication", category: "Tools & work" },
  // New-generation skills (AI era, creator economy, independent work)
  { id: "aitools", name: "AI tools for work", category: "AI & no-code" },
  { id: "prompting", name: "Prompt engineering", category: "AI & no-code" },
  { id: "vibecoding", name: "Vibe coding (AI app building)", category: "AI & no-code" },
  { id: "automation", name: "No-code automation", category: "AI & no-code" },
  { id: "agents", name: "AI agents & LLM APIs", category: "AI & no-code" },
  { id: "scripting", name: "Storytelling & scripting", category: "Creator & marketing" },
  { id: "videoedit", name: "Video editing", category: "Creator & marketing" },
  { id: "thumbs", name: "Thumbnails & Canva design", category: "Creator & marketing" },
  { id: "ytgrowth", name: "YouTube SEO & analytics", category: "Creator & marketing" },
  { id: "social", name: "Social media strategy", category: "Creator & marketing" },
  { id: "marketing", name: "Digital marketing (SEO & ads)", category: "Creator & marketing" },
  { id: "freelancing", name: "Freelancing & client work", category: "Creator & marketing" },
];

export const skillById = (id: string) => SKILLS.find((s) => s.id === id);
