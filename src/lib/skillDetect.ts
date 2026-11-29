/**
 * Finds PathFinder skills mentioned in free text (a resume, a README).
 * Pure and unit-tested. Matching is whole-word and case-insensitive, with
 * care for tricky names: "Java" is not found inside "JavaScript", and the
 * one-letter language "C" is only matched in clear forms ("C language", "C programming").
 * Everyday words that are also tech words ("rest", "express", "node") are left out on purpose.
 */
import { SKILLS } from "@/data/skills";

/** Extra words that prove a skill. The skill's own name is always included too. */
const ALIASES: Record<string, string[]> = {
  html: ["html", "html5"],
  css: ["css", "css3", "tailwind", "tailwindcss", "bootstrap", "sass", "scss", "flexbox"],
  js: ["javascript", "js", "es6", "ecmascript", "typescript", "jquery", "dom"],
  react: ["react", "reactjs", "react.js", "next.js", "nextjs", "redux", "react native"],
  nodejs: ["nodejs", "node.js", "expressjs", "express.js", "nestjs"],
  apis: ["restful", "rest api", "rest apis", "api", "apis", "graphql", "postman", "fastapi", "flask", "django rest"],
  python: ["python", "python3", "django", "flask", "pandas", "numpy", "fastapi"],
  java: ["java", "spring", "spring boot", "springboot", "hibernate", "jdbc", "maven"],
  c: ["c language", "c programming", "programming in c", "ansi c"],
  cpp: ["c++", "cpp", "stl"],
  oop: ["oop", "oops", "object oriented", "object-oriented", "object oriented programming"],
  dsa: ["dsa", "data structures", "algorithms", "leetcode", "codechef", "hackerrank", "codeforces", "competitive programming"],
  sql: ["sql", "mysql", "postgresql", "postgres", "sqlite", "oracle sql", "pl/sql", "t-sql"],
  excel: ["excel", "ms excel", "microsoft excel", "spreadsheets", "google sheets", "vlookup", "pivot tables", "pivot table"],
  stats: ["statistics", "statistical", "probability", "hypothesis testing", "regression analysis"],
  powerbi: ["power bi", "powerbi", "tableau", "looker", "data visualization", "dashboards"],
  ml: ["machine learning", "ml", "scikit-learn", "sklearn", "tensorflow", "pytorch", "keras", "deep learning", "nlp", "computer vision"],
  dbms: ["dbms", "database management", "normalization", "mongodb", "nosql", "firebase", "firestore", "database design"],
  linux: ["linux", "ubuntu", "unix", "bash", "terminal"],
  shell: ["shell scripting", "bash scripting", "shell script", "powershell"],
  os: ["operating systems", "operating system", "process scheduling", "multithreading"],
  networking: ["networking", "computer networks", "tcp/ip", "tcp", "dns", "ccna", "osi model"],
  cloud: ["aws", "azure", "gcp", "google cloud", "cloud computing", "ec2", "s3", "lambda", "vercel", "netlify", "heroku"],
  docker: ["docker", "dockerfile", "containers", "kubernetes", "k8s"],
  security: ["cybersecurity", "cyber security", "owasp", "penetration testing", "pentesting", "ethical hacking", "burp suite", "wireshark", "nmap", "kali"],
  git: ["git", "github", "gitlab", "bitbucket", "version control"],
  figma: ["figma", "ui/ux", "ui ux", "wireframe", "wireframes", "wireframing", "prototyping", "adobe xd"],
  testing: ["testing", "unit testing", "selenium", "jest", "pytest", "junit", "test cases", "manual testing", "automation testing", "cypress"],
  agile: ["agile", "scrum", "jira", "kanban", "sprint"],
  communication: ["communication", "presentation", "technical writing", "documentation", "public speaking"],
  aitools: ["chatgpt", "claude", "gemini", "copilot", "perplexity", "notebooklm", "ai tools", "generative ai", "genai"],
  prompting: ["prompt engineering", "prompting", "prompt design"],
  vibecoding: ["vibe coding", "lovable", "bolt.new", "v0", "cursor", "ai app builder", "no-code app"],
  automation: ["n8n", "zapier", "make.com", "power automate", "workflow automation", "automation"],
  agents: ["ai agents", "ai agent", "langchain", "llamaindex", "rag", "function calling", "llm", "llms", "vector database", "embeddings"],
  scripting: ["scriptwriting", "script writing", "storytelling", "copywriting"],
  videoedit: ["video editing", "davinci resolve", "premiere pro", "capcut", "final cut", "after effects"],
  thumbs: ["canva", "thumbnail", "thumbnails", "graphic design", "photoshop"],
  ytgrowth: ["youtube seo", "youtube analytics", "youtube studio", "youtube channel"],
  social: ["social media", "instagram", "reels", "content calendar", "community management", "linkedin content"],
  marketing: ["digital marketing", "seo", "google ads", "meta ads", "google analytics", "email marketing", "content marketing", "sem"],
  freelancing: ["freelance", "freelancing", "freelancer", "upwork", "fiverr", "client management"],
};

/** Names in skills.ts end with " basics" — strip it so "Python basics" matches "Python". */
const baseName = (name: string) => name.replace(/\s+basics$/i, "").toLowerCase();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One regex per skill: any alias as a whole word (letters/digits/+/# on either side block a match). */
const PATTERNS: { id: string; re: RegExp }[] = SKILLS.map((s) => {
  const words = new Set([...(ALIASES[s.id] ?? []), ...(s.id === "c" ? [] : [baseName(s.name)])]);
  const alt = [...words].sort((a, b) => b.length - a.length).map(escape).join("|");
  return { id: s.id, re: new RegExp(`(?<![A-Za-z0-9+#.])(?:${alt})(?![A-Za-z0-9+#])`, "gi") };
});

export type SkillHit = { id: string; count: number; evidence: string };

/** Skills found in the text, most-mentioned first, with the first matching word as evidence. */
export function detectSkills(text: string): SkillHit[] {
  const hits: SkillHit[] = [];
  for (const { id, re } of PATTERNS) {
    re.lastIndex = 0;
    const found = text.match(re);
    if (found?.length) hits.push({ id, count: found.length, evidence: found[0]!.trim() });
  }
  return hits.sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
}
