export type QuizOption = { id: string; label: string; roles: string[] };
export type QuizQuestion = { id: string; question: string; options: QuizOption[] };

/** Each option adds points to the roles it lists (1st answer ×2, 2nd ×1). */
export const QUIZ: QuizQuestion[] = [
  { id: "q1", question: "A free Saturday. What sounds fun?", options: [
    { id: "a", label: "Building a website or app", roles: ["frontend", "fullstack", "mobile", "backend"] },
    { id: "b", label: "Finding patterns in a spreadsheet", roles: ["data-analyst", "data-scientist", "business-analyst"] },
    { id: "c", label: "Designing a poster or app screen", roles: ["ui-ux", "product-manager", "tech-writer"] },
    { id: "d", label: "Setting up a home server or network", roles: ["cloud-engineer", "devops", "network-engineer", "it-support"] },
  ] },
  { id: "q2", question: "Which school subject did you enjoy most?", options: [
    { id: "a", label: "Maths & statistics", roles: ["data-scientist", "ml-engineer", "data-analyst"] },
    { id: "b", label: "Art & design", roles: ["ui-ux", "game-dev", "ar-vr"] },
    { id: "c", label: "Physics & electronics", roles: ["embedded", "ar-vr", "network-engineer"] },
    { id: "d", label: "English & communication", roles: ["tech-writer", "business-analyst", "product-manager"] },
  ] },
  { id: "q3", question: "How do you feel about writing code all day?", options: [
    { id: "a", label: "Love it, give me hard problems", roles: ["backend", "ml-engineer", "sre", "architect", "blockchain"] },
    { id: "b", label: "Fine, if I see results fast", roles: ["frontend", "mobile", "sdet", "game-dev"] },
    { id: "c", label: "Some scripts, not all day", roles: ["data-analyst", "cloud-engineer", "cyber-analyst", "dba"] },
    { id: "d", label: "I'd rather not code", roles: ["ui-ux", "manual-qa", "tech-writer", "it-support"] },
  ] },
  { id: "q4", question: "Something breaks. What do you do?", options: [
    { id: "a", label: "Dig into logs until I find it", roles: ["sre", "devops", "backend", "it-support"] },
    { id: "b", label: "Try to break it in new ways", roles: ["manual-qa", "sdet", "pentester"] },
    { id: "c", label: "Ask why it broke for the user", roles: ["ui-ux", "product-manager", "business-analyst"] },
    { id: "d", label: "Check if someone broke it on purpose", roles: ["cyber-analyst", "pentester", "network-engineer"] },
  ] },
  { id: "q5", question: "Which result would make you proudest?", options: [
    { id: "a", label: "A beautiful app thousands use", roles: ["frontend", "mobile", "ui-ux", "fullstack"] },
    { id: "b", label: "A smart model that predicts well", roles: ["ml-engineer", "data-scientist", "ai-engineer"] },
    { id: "c", label: "A system that never goes down", roles: ["sre", "cloud-engineer", "dba", "devops"] },
    { id: "d", label: "A game or 3D world people play", roles: ["game-dev", "ar-vr"] },
  ] },
  { id: "q6", question: "Pick a tool you'd like to master.", options: [
    { id: "a", label: "Figma", roles: ["ui-ux", "product-manager"] },
    { id: "b", label: "Python notebooks", roles: ["data-scientist", "data-analyst", "ml-engineer", "ai-engineer"] },
    { id: "c", label: "Docker & Kubernetes", roles: ["devops", "sre", "cloud-engineer"] },
    { id: "d", label: "Kali Linux", roles: ["pentester", "cyber-analyst"] },
  ] },
  { id: "q7", question: "How do you like to work?", options: [
    { id: "a", label: "Deep focus, alone", roles: ["backend", "ml-engineer", "embedded", "blockchain"] },
    { id: "b", label: "With people, lots of talking", roles: ["product-manager", "business-analyst", "it-support"] },
    { id: "c", label: "Mix of both", roles: ["fullstack", "frontend", "data-analyst", "ui-ux"] },
    { id: "d", label: "On call, solving live problems", roles: ["sre", "cyber-analyst", "devops"] },
  ] },
  { id: "q8", question: "Which news headline grabs you?", options: [
    { id: "a", label: "New AI model beats humans at…", roles: ["ai-engineer", "ml-engineer", "data-scientist"] },
    { id: "b", label: "Massive data breach at…", roles: ["cyber-analyst", "pentester"] },
    { id: "c", label: "Startup's app hits 1M users", roles: ["product-manager", "mobile", "fullstack", "frontend"] },
    { id: "d", label: "Smart devices take over homes", roles: ["embedded", "ar-vr", "network-engineer"] },
  ] },
  { id: "q9", question: "How fast do you want your first job?", options: [
    { id: "a", label: "As soon as possible", roles: ["it-support", "manual-qa", "data-analyst", "tech-writer"] },
    { id: "b", label: "Within a year", roles: ["frontend", "ui-ux", "cloud-engineer", "network-engineer"] },
    { id: "c", label: "I'll invest longer for a bigger role", roles: ["ml-engineer", "data-scientist", "sre", "architect"] },
    { id: "d", label: "Not sure yet", roles: ["fullstack", "business-analyst", "sdet"] },
  ] },
  { id: "q10", question: "What kind of thinker are you?", options: [
    { id: "a", label: "Visual: I think in pictures", roles: ["ui-ux", "frontend", "game-dev", "ar-vr"] },
    { id: "b", label: "Logical: I think in steps", roles: ["backend", "sdet", "dba", "blockchain", "architect"] },
    { id: "c", label: "Curious: I ask why", roles: ["data-scientist", "data-analyst", "cyber-analyst", "business-analyst"] },
    { id: "d", label: "Practical: I fix things", roles: ["it-support", "devops", "embedded", "data-engineer"] },
  ] },
];
