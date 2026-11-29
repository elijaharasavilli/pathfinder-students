/** Job Ready hub content. Links point to official home pages only — never invented deep links. */
import { roleById, type Role } from "./roles";
import { skillById } from "./skills";

export type ChecklistId = "github" | "linkedin" | "resume" | "projects" | "certs" | "interview" | "mock" | "aptitude" | "applications";
export type ChecklistItem = { id: ChecklistId; title: string; steps: string[]; auto?: string };

export const CHECKLIST: ChecklistItem[] = [
  { id: "github", title: "GitHub profile with README and 3 pinned projects", steps: [
    "Create a free account at github.com with a professional username (your name, not a nickname).",
    "Add a clear photo or avatar and a one-line bio with your target role.",
    "Make a repository with the same name as your username. Its README becomes your profile page — use the GitHub README builder in this hub.",
    "Upload 3 of your best projects, each with its own README: what it does, tech used, screenshots and a live link.",
    "Pin those 3 projects from your profile page (Customize your pins).",
  ] },
  { id: "linkedin", title: "LinkedIn profile completed", steps: [
    "Add a clear, friendly photo with a plain background.",
    "Write a headline with your target role and top skills — use the LinkedIn builder here.",
    "Fill the About section in 4–6 short lines: who you are, what you build, what you want.",
    "Add your education, projects (with links) and at least 5 skills.",
    "Set 'Open to work' for your target role and connect with classmates, alumni and recruiters.",
  ] },
  { id: "resume", title: "ATS-friendly resume ready", auto: "Ticks itself when your resume score reaches 80.", steps: [
    "Open the Resume builder in this hub and pick Classic or Modern (both are ATS-safe).",
    "Keep it to one page, single column, no photo or tables.",
    "Start every bullet with an action verb and add a number or result.",
    "Add the keywords from your 1st role that the ATS check shows as missing.",
    "Download as PDF and name it Firstname_Lastname_Role.pdf.",
  ] },
  { id: "projects", title: "3 role projects completed and deployed", auto: "Counts project days you finish in your plan.", steps: [
    "Finish the project days in your plan — each one is a portfolio piece.",
    "Push the code to GitHub with a clear README.",
    "Deploy for free: GitHub Pages for static sites, Vercel or Netlify for React/Next apps.",
    "Add the live link to your resume, LinkedIn and GitHub README.",
  ] },
  { id: "certs", title: "Free certificates earned", steps: [
    "Open the Role guide here to see free certificates for your role.",
    "Pick one or two that match your plan — quality beats quantity.",
    "Finish them and add them to LinkedIn's Licenses & certifications section.",
    "Add them to the Certificates section of your resume.",
  ] },
  { id: "interview", title: "20 interview questions practiced", auto: "Ticks itself at 20 practiced questions.", steps: [
    "Open Interview prep and choose your 1st role.",
    "Read each model answer outline, then say the answer out loud in your own words.",
    "Mark it Practiced only when you can answer without looking.",
    "Use Flashcard mode on the bus or before sleep for quick revision.",
  ] },
  { id: "mock", title: "1 mock interview completed", auto: "Ticks itself after your first mock interview.", steps: [
    "Open Interview prep → Mock interview.",
    "Sit somewhere quiet and answer each question out loud for up to 2 minutes.",
    "Check the answer outline and rate yourself honestly.",
    "Practise the 'need practice' questions again tomorrow.",
  ] },
  { id: "aptitude", title: "Aptitude: 3 practice sets done", auto: "Ticks itself after 3 different sets.", steps: [
    "Open Aptitude and start with Quantitative set 1.",
    "Use the timer — campus tests are about speed as well as accuracy.",
    "Read every solution, even for questions you got right, to learn shortcuts.",
    "Do one set from each track: Quantitative, Logical and Verbal.",
  ] },
  { id: "applications", title: "10 job applications sent", auto: "Counts cards in Applied or later in the tracker.", steps: [
    "Add companies to the Job tracker as Wishlist cards.",
    "Tailor your resume keywords for each role before applying.",
    "Apply on LinkedIn, Naukri, Internshala, Wellfound or the company's careers page.",
    "Move the card to Applied and add the date and link.",
    "Follow up politely after a week using the follow-up template.",
  ] },
];

export const JOB_SITES = [
  { name: "LinkedIn", url: "https://www.linkedin.com", tip: "Set 'Open to work', follow target companies, and message alumni with the referral template." },
  { name: "Naukri", url: "https://www.naukri.com", tip: "Fill your profile 100% and update it every week — recently updated profiles show higher to recruiters." },
  { name: "Internshala", url: "https://internshala.com", tip: "Great for internships and fresher jobs. Answer the screening questions carefully, not with copy-paste." },
  { name: "Wellfound", url: "https://wellfound.com", tip: "Startup jobs. Show projects and a live link — startups care about what you have built." },
  { name: "Company career pages", url: null, tip: "Search 'company name careers'. Many roles appear here first, and you avoid fake job agents." },
  { name: "Campus placements", url: null, tip: "Register with your placement cell early, keep your CGPA above the usual cut-off and practise aptitude weekly." },
  { name: "Off-campus drives", url: null, tip: "Service companies run national hiring drives. Watch their official careers pages — never pay anyone for a job." },
] as const;

export type Provider = { name: string; url: string };
export const PROVIDERS = {
  fcc: { name: "freeCodeCamp", url: "https://www.freecodecamp.org" },
  google: { name: "Grow with Google", url: "https://grow.google" },
  skillshop: { name: "Google Skillshop", url: "https://skillshop.withgoogle.com" },
  ms: { name: "Microsoft Learn", url: "https://learn.microsoft.com" },
  aws: { name: "AWS Skill Builder", url: "https://skillbuilder.aws" },
  cisco: { name: "Cisco Networking Academy", url: "https://www.netacad.com" },
  nptel: { name: "NPTEL", url: "https://nptel.ac.in" },
} satisfies Record<string, Provider>;

const CATEGORY_PROVIDERS: Record<Role["category"], (keyof typeof PROVIDERS)[]> = {
  "Support & Quality": ["google", "ms", "cisco", "nptel"],
  "Design & Product": ["google", "skillshop", "fcc", "nptel"],
  "Web & App": ["fcc", "ms", "nptel", "aws"],
  "Data & AI": ["google", "ms", "aws", "nptel"],
  "Cloud & Infra": ["aws", "ms", "cisco", "nptel"],
  Security: ["cisco", "ms", "google", "nptel"],
  Specialized: ["nptel", "fcc", "ms", "aws"],
  "New-Age Tech": ["google", "ms", "fcc", "aws"],
  "Creator & Media": ["skillshop", "google", "fcc", "nptel"],
  "Business & Freelance": ["skillshop", "google", "ms", "nptel"],
};
export const providersFor = (r: Role): Provider[] => CATEGORY_PROVIDERS[r.category].map((k) => PROVIDERS[k]);

export const PLATFORMS = {
  leetcode: { name: "LeetCode", url: "https://leetcode.com" },
  hackerrank: { name: "HackerRank", url: "https://www.hackerrank.com" },
  gfg: { name: "GeeksforGeeks", url: "https://www.geeksforgeeks.org" },
  codechef: { name: "CodeChef", url: "https://www.codechef.com" },
} satisfies Record<string, Provider>;

export type Rung = { level: string; topics: string[]; platforms: (keyof typeof PLATFORMS)[]; tip: string };
const LANG_NAME: Record<string, string> = { python: "Python", java: "Java", javascript: "JavaScript", typescript: "TypeScript", cpp: "C++", c: "C", sql: "SQL", kotlin: "Kotlin", swift: "Swift", csharp: "C#", go: "Go", dart: "Dart", solidity: "Solidity" };

/** 4-level ladder; only for roles that write code (codeLevel low/high). */
export function codingLadder(r: Role): Rung[] | null {
  if (r.codeLevel === "none") return null;
  const lang = LANG_NAME[r.languages.find((l) => l !== "sql") ?? r.languages[0] ?? "python"] ?? "Python";
  if (r.codeLevel === "low") {
    const sqlFirst = r.languages.includes("sql") || r.skillIds.includes("sql");
    return [
      { level: "Basics", topics: sqlFirst ? ["SELECT, WHERE, ORDER BY", "Aggregate functions", "Basic " + lang + " syntax"] : [lang + " syntax", "Loops and conditions", "Reading files"], platforms: ["hackerrank", "gfg"], tip: "Do the language or SQL basics track until it feels easy." },
      { level: "Easy problems", topics: sqlFirst ? ["GROUP BY and HAVING", "INNER and LEFT JOIN", "String and date functions"] : ["Strings and lists", "Dictionaries / maps", "Simple automation scripts"], platforms: ["hackerrank", "leetcode"], tip: "Filter by Easy. Aim for 3 a week." },
      { level: "Medium problems", topics: sqlFirst ? ["Subqueries", "Window functions (RANK, ROW_NUMBER)", "CTEs"] : ["Functions and modules", "Working with APIs / JSON", "Error handling"], platforms: ["leetcode", "gfg"], tip: "Write the solution first on paper, then type it." },
      { level: "Interview patterns", topics: sqlFirst ? ["Top-N per group", "Running totals", "Finding duplicates and gaps"] : ["Log parsing", "Small automation tasks", "Basic arrays and strings questions"], platforms: ["leetcode", "hackerrank"], tip: "Practise explaining your query or script out loud." },
    ];
  }
  return [
    { level: "Basics", topics: [lang + " syntax", "Loops, conditions, functions", "Arrays and strings"], platforms: ["hackerrank", "gfg"], tip: "Finish one language track fully before moving on." },
    { level: "Easy problems", topics: ["Arrays and hashing", "Two pointers", "Strings", "Basic maths"], platforms: ["leetcode", "codechef"], tip: "Filter by Easy; solve without hints for 20 minutes first." },
    { level: "Medium problems", topics: ["Recursion", "Sorting and binary search", "Linked lists, stacks, queues", "Trees"], platforms: ["leetcode", "gfg"], tip: "Re-solve problems you failed after 3 days." },
    { level: "Interview patterns", topics: ["Sliding window", "BFS / DFS on graphs", "Dynamic programming basics", "Heaps"], platforms: ["leetcode", "codechef"], tip: "Learn the pattern, then solve 3 problems with it." },
  ];
}

/** ATS keywords per role: only skills and tools a recruiter for that role would scan for. */
export const ROLE_KEYWORDS: Record<string, string[]> = {
  "it-support": ["Windows", "Linux", "Active Directory", "Networking", "TCP/IP", "DNS", "Troubleshooting", "ServiceNow", "Ticketing", "Hardware", "Customer support"],
  "manual-qa": ["Manual testing", "Test cases", "Bug reporting", "Jira", "TestRail", "Regression testing", "SDLC", "STLC", "Postman", "SQL", "Agile"],
  sdet: ["Java", "Selenium", "Playwright", "TestNG", "API testing", "Postman", "OOP", "Git", "CI/CD", "SQL", "Agile"],
  "ui-ux": ["Figma", "Wireframing", "Prototyping", "User research", "Usability testing", "Design systems", "Information architecture", "Accessibility", "HTML", "CSS"],
  "tech-writer": ["Technical writing", "Markdown", "API documentation", "Docusaurus", "Git", "Swagger", "Style guides", "Editing", "HTML"],
  "business-analyst": ["Requirements gathering", "Excel", "SQL", "Power BI", "Stakeholder management", "User stories", "Jira", "Confluence", "Process mapping", "Agile"],
  "product-manager": ["Product roadmap", "User research", "PRD", "Agile", "Scrum", "Jira", "Figma", "SQL", "A/B testing", "Metrics", "Stakeholder management"],
  frontend: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Tailwind CSS", "Responsive design", "REST APIs", "Git", "Accessibility", "Chrome DevTools"],
  backend: ["Node.js", "Express", "REST APIs", "SQL", "PostgreSQL", "DBMS", "OOP", "DSA", "Git", "Docker", "Linux", "Authentication"],
  fullstack: ["HTML", "CSS", "JavaScript", "React", "Node.js", "Express", "REST APIs", "SQL", "PostgreSQL", "Git", "Vercel"],
  mobile: ["Kotlin", "Java", "Flutter", "Dart", "Android Studio", "Firebase", "REST APIs", "OOP", "Git", "Material Design"],
  "game-dev": ["C++", "C#", "Unity", "Unreal Engine", "Blender", "OOP", "DSA", "Git", "Game physics", "Shaders"],
  "ar-vr": ["Unity", "C#", "ARCore", "ARKit", "Meta XR SDK", "Blender", "3D math", "OOP", "Git", "Shaders"],
  "data-analyst": ["Excel", "SQL", "Power BI", "Tableau", "Python", "pandas", "Statistics", "Data cleaning", "Dashboards", "Data visualization"],
  "data-engineer": ["Python", "SQL", "ETL", "Apache Spark", "Airflow", "BigQuery", "dbt", "Data modeling", "Linux", "Docker", "Git"],
  "data-scientist": ["Python", "pandas", "NumPy", "scikit-learn", "Statistics", "Machine learning", "SQL", "Jupyter", "Data visualization", "Tableau"],
  "ml-engineer": ["Python", "PyTorch", "TensorFlow", "scikit-learn", "Machine learning", "Deep learning", "MLflow", "Docker", "REST APIs", "Git", "Linux"],
  "ai-engineer": ["Python", "LLMs", "Prompt engineering", "LangChain", "RAG", "Vector databases", "FastAPI", "REST APIs", "OpenAI API", "Git"],
  "cloud-engineer": ["AWS", "Azure", "Linux", "Networking", "Terraform", "Docker", "IAM", "CloudWatch", "Bash", "Git"],
  devops: ["Linux", "Bash", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Jenkins", "Terraform", "AWS", "Git", "Python"],
  sre: ["Linux", "Kubernetes", "Docker", "Prometheus", "Grafana", "Monitoring", "Incident response", "Networking", "Python", "Bash", "SLOs"],
  "network-engineer": ["Networking", "TCP/IP", "Routing", "Switching", "CCNA", "Cisco Packet Tracer", "Wireshark", "VLAN", "Firewalls", "Linux"],
  dba: ["SQL", "PostgreSQL", "MySQL", "Oracle", "DBMS", "Backup and recovery", "Indexing", "Query optimization", "Linux", "Database security"],
  "cyber-analyst": ["SIEM", "Splunk", "Incident response", "Wireshark", "Nmap", "Networking", "Linux", "Threat analysis", "Vulnerability assessment", "Python"],
  pentester: ["Penetration testing", "Kali Linux", "Burp Suite", "Metasploit", "Nmap", "OWASP Top 10", "Networking", "Linux", "Python", "Bash"],
  blockchain: ["Solidity", "Ethereum", "Smart contracts", "Hardhat", "ethers.js", "JavaScript", "React", "Web3", "Git", "Security"],
  embedded: ["C", "C++", "Embedded C", "Arduino", "ESP32", "STM32", "Microcontrollers", "MQTT", "IoT", "RTOS", "Linux"],
  architect: ["System design", "Microservices", "REST APIs", "DSA", "OOP", "Design patterns", "AWS", "Kafka", "Kubernetes", "Docker", "DBMS"],
  // New-generation roles
  fde: ["Python", "LLMs", "REST APIs", "RAG", "Prompt engineering", "SQL", "Docker", "Cloud", "Customer-facing", "Prototyping", "Git"],
  "vibe-coder": ["AI app builders", "Prompt engineering", "React", "JavaScript", "HTML", "CSS", "Firebase", "Supabase", "Vercel", "Git", "Deployment"],
  "ai-automation": ["n8n", "Zapier", "Make", "Workflow automation", "LLM APIs", "Prompt engineering", "Google Sheets", "Webhooks", "REST APIs", "Process mapping"],
  "ai-agent-dev": ["Python", "LLM APIs", "AI agents", "Function calling", "RAG", "Vector databases", "Embeddings", "FastAPI", "Prompt engineering", "Evaluation", "Git"],
  "youtube-creator": ["YouTube", "Scriptwriting", "Video editing", "Thumbnails", "YouTube SEO", "YouTube Analytics", "Storytelling", "Canva", "Audience retention", "Content strategy"],
  "shortform-creator": ["Reels", "YouTube Shorts", "Short-form video", "Hooks", "Video editing", "CapCut", "Captions", "Trends", "Instagram", "Content strategy"],
  "video-editor": ["Video editing", "DaVinci Resolve", "Premiere Pro", "CapCut", "Color correction", "Sound design", "Motion graphics", "Captions", "B-roll", "Storytelling"],
  "social-media-manager": ["Social media marketing", "Content calendar", "Instagram", "LinkedIn", "Canva", "Copywriting", "Community management", "Analytics", "Engagement rate", "Brand voice"],
  "digital-marketer": ["Digital marketing", "SEO", "Google Analytics", "Google Ads", "Meta Ads", "Content marketing", "Email marketing", "Keyword research", "Conversion rate", "ROI"],
  "ai-freelancer": ["Freelancing", "Client communication", "Prompt engineering", "AI tools", "Automation", "Proposals", "Project management", "Canva", "Portfolio", "Upwork"],
};

/** ATS keywords for a role (curated list; falls back to its tools). */
export function keywordsFor(r: Role): string[] {
  return ROLE_KEYWORDS[r.id] ?? r.tools;
}

export function beforeYouApply(r: Role): string[] {
  return [
    `Finish the core skills for ${r.name}: ${r.skillIds.slice(0, 4).map((id) => skillById(id)?.name ?? id).join(", ")}.`,
    `Build and deploy at least 2 projects, for example: ${r.projects[0]}.`,
    `Earn one free certificate, such as ${r.certificates[0] ?? "a provider below"}.`,
    "Make your resume score 80+ in the Resume builder, with your role's keywords.",
    "Practise 20 interview questions and one mock interview for this role.",
    "Complete your GitHub and LinkedIn using the profile builders.",
  ];
}

export const JOB_PLAN = [
  { week: 1, title: "Profile", tasks: ["Finish resume (score 80+)", "Complete LinkedIn and GitHub", "Pin 3 projects with live links"] },
  { week: 2, title: "Applications", tasks: ["Shortlist 20 companies in the tracker", "Send 10 tailored applications", "Practise 1 aptitude set every 2 days"] },
  { week: 3, title: "Networking", tasks: ["Message 5 alumni for referrals", "Post one project on LinkedIn", "Follow up on week 2 applications"] },
  { week: 4, title: "Interviews", tasks: ["Do 2 mock interviews", "Revise weak topics and HR answers", "Keep applying: 5 more every week"] },
];

export const SALARY_TIPS = {
  ctc: [
    "CTC (cost to company) is everything the company spends on you in a year — not what reaches your bank.",
    "In-hand pay = CTC minus employer PF, gratuity, insurance, variable bonus and income tax.",
    "A quick rule for freshers: monthly in-hand is often about 70–80% of CTC ÷ 12. Ask HR for the exact breakup.",
    "Check joining bonus, notice period, bond or service agreement and work location before you accept.",
  ],
  negotiate: [
    "Thank them first and show you are excited about the role.",
    "Ask politely: 'Is there any flexibility in the offered CTC?'",
    "Give a reason: a competing offer, a skill they need, or relocation cost.",
    "Mass-hiring fresher offers are usually fixed — then ask about learning budget or location instead.",
    "Never lie about another offer, and get the final numbers in writing.",
  ],
};

export const ACTION_VERBS = [
  "Built", "Developed", "Designed", "Created", "Implemented", "Automated", "Improved", "Optimized", "Reduced", "Increased",
  "Analyzed", "Led", "Organized", "Launched", "Deployed", "Tested", "Integrated", "Migrated", "Researched", "Wrote",
  "Configured", "Secured", "Streamlined", "Visualized", "Delivered", "Resolved", "Documented", "Trained", "Collaborated", "Engineered",
];

export const roleOrDefault = (id: string | undefined) => (id ? roleById(id) : undefined);
