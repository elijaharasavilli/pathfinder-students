import { describe, expect, it } from "vitest";
import { projectReviewPrompt, resumeReviewPrompt, skillCheckPrompt, stuckPrompt, type Learner } from "@/lib/prompts";
import { analyzeResume, redactContact } from "@/lib/resumeAnalysis";
import { analyzeProject, type ProjectSource } from "@/lib/projectAnalysis";

const learner: Learner = { name: "Ravi Teja", year: "2nd year", hours: "1", role: "Data Analyst", videoLanguages: ["Telugu", "English"], known: ["Excel (basics)"], weak: ["Joins"] };
const RESUME = "Ravi Teja\nravi@x.com | 9876543210\n\nEDUCATION\nB.Tech CSE, 2027\n\nSKILLS\nExcel, SQL, Python\n\nPROJECTS\nSales dashboard\n• Built a sales dashboard in Power BI for 3 stores\n";

describe("task prompts", () => {
  it("I'm stuck: personal tutor with the topic, task and one-question start", () => {
    const t = stuckPrompt({ learner, topic: "SQL joins", skill: "SQL basics", why: "Most reports combine tables.", task: "Join orders with customers.", day: 9 });
    expect(t).toContain('stuck on "SQL joins" (SQL basics) — Day 9 of my Data Analyst');
    expect(t).toContain("Join orders with customers.");
    expect(t).toContain("Already know: Excel (basics)");
    expect(t).toMatch(/explain it a DIFFERENT way/);
    expect(t).toMatch(/hints, not the full answer/);
    expect(t).toContain("If I ask, explain in Telugu");
    expect(t).not.toContain("Teja"); // first name only
  });
  it("Resume review: recruiter role, checks, the resume, ordered tasks, no invented numbers", () => {
    const a = analyzeResume(RESUME, ["Excel", "SQL", "Power BI", "Tableau"]);
    const t = resumeReviewPrompt({ learner, resumeText: redactContact(RESUME), analysis: a, jobDescription: "Need SQL and Tableau." });
    expect(t).toContain("senior tech recruiter");
    expect(t).toContain("<pathfinder_checks>");
    expect(t).toContain("Role keywords missing: Tableau");
    expect(t).toContain("<job_description>");
    expect(t).toContain("[add number]");
    expect(t).not.toMatch(/ravi@x\.com|9876543210/);
    expect(t).toContain("[email]");
  });
  it("Project review: says the AI hasn't seen the code", () => {
    const src: ProjectSource = { name: "dash", url: "https://github.com/r/dash", description: "Sales dashboard", readme: "# Dash\nBuilt with Python and pandas.", languages: { Python: 900, HTML: 100 }, homepage: null, topics: [], pushedAt: "2026-11-01T00:00:00Z", fork: false };
    const t = projectReviewPrompt({ learner, project: src, analysis: analyzeProject(src, new Date("2026-11-29")) });
    expect(t).toContain("Python 90%");
    expect(t).toContain("<readme>");
    expect(t).toMatch(/You have NOT seen my code/);
    expect(t).toContain("Five questions interviewers will ask");
  });
  it("Skill check: tests before skipping", () => {
    const t = skillCheckPrompt(learner, ["SQL basics", "Python basics"]);
    expect(t).toContain("SQL basics, Python basics");
    expect(t).toMatch(/3 questions one at a time/);
    expect(t).toContain("Skip / Quick revision (1 day) / Learn properly");
  });
});
