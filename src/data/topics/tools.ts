import type { RawSkillTopics } from "./types";

export const TOOLS: RawSkillTopics = {
  git: [
    ["git-basics", "Git basics: init, add, commit", 40, "Every software team uses Git; clean commits show recruiters you work like a professional.", "Create a repo, make 3 commits with clear messages and view them with git log --oneline.", [
      ["Which command starts a new repository?", ["git init", "git start", "git new", "git create"], 0],
      ["Which stages changes for commit?", ["git add", "git stage-all", "git push", "git save"], 0],
      ["Which shows changed files?", ["git status", "git info", "git list", "git diff --files only"], 0],
      ["A commit is…", ["A saved snapshot of changes", "A branch", "A remote", "A merge conflict"], 0],
      ["Which shows commit history?", ["git log", "git history", "git show-all", "git past"], 0],
    ]],
    ["git-branches", "Branches and merging", 45, "Branches let many people work at once without breaking the main code.", "Create a feature branch, change a file, merge it into main, and resolve a small conflict on purpose.", [
      ["Which creates and switches to a branch?", ["git switch -c feature", "git branch -go", "git new feature", "git move feature"], 0],
      ["A merge conflict happens when…", ["Two branches change the same lines", "You push", "You clone", "A file is new"], 0],
      ["Which merges a branch into the current one?", ["git merge feature", "git join feature", "git add feature", "git pull feature only"], 0],
      ["The default branch is often called…", ["main", "root", "base", "head"], 0],
      ["HEAD points to…", ["The current commit/branch", "The first commit", "The remote", "The last tag"], 0],
    ]],
    ["git-github", "GitHub: push, pull requests and README", 45, "Your GitHub profile is your portfolio; recruiters check it before interviews.", "Push a project to GitHub with a README (what, how to run, screenshot) and open a pull request from a branch.", [
      ["Which uploads commits to GitHub?", ["git push", "git upload", "git send", "git commit -r"], 0],
      ["Which downloads and merges remote changes?", ["git pull", "git fetch only", "git get", "git sync"], 0],
      ["A pull request is…", ["A request to merge changes after review", "A download", "A bug", "A fork only"], 0],
      ["Which copies a remote repo to your PC?", ["git clone", "git copy", "git download", "git fork"], 0],
      ["Which file hides files from Git?", [".gitignore", ".gitkeep", ".hidden", "git.config"], 0],
    ]],
  ],
  figma: [
    ["figma-basics", "Frames, shapes and auto layout", 45, "Figma is the industry tool for UI design and collaboration with developers.", "Design a mobile login screen in a 360×800 frame using auto layout for the form.", [
      ["A frame in Figma is like…", ["A screen or container", "A font", "A plugin", "A colour"], 0],
      ["Auto layout helps elements…", ["Resize and space automatically", "Animate", "Export", "Comment"], 0],
      ["Which shortcut creates a frame?", ["F", "R", "T", "P"], 0],
      ["Which shortcut adds text?", ["T", "X", "F", "L"], 0],
      ["Developers inspect designs in…", ["Dev Mode / Inspect", "Prototype only", "Plugins only", "Version history"], 0],
    ]],
    ["figma-components", "Components, styles and design systems", 50, "Components keep designs consistent and fast to update, just like code components.", "Create a button component with primary/secondary variants and use it on 2 screens.", [
      ["A component in Figma is…", ["A reusable element", "A page", "A frame only", "A file"], 0],
      ["An instance is…", ["A copy linked to the main component", "A new file", "A layer group", "A style"], 0],
      ["Variants are used for…", ["States like hover or disabled", "Exporting", "Fonts", "Comments"], 0],
      ["Colour styles help…", ["Keep colours consistent", "Add animation", "Compress files", "Share links"], 0],
      ["A design system includes…", ["Components, tokens and rules", "Only logos", "Only icons", "Code only"], 0],
    ]],
    ["figma-prototype", "Prototyping and handoff", 45, "Clickable prototypes let you test ideas with users before anyone writes code.", "Link your login and home screens into a clickable prototype with a smart animate transition.", [
      ["Prototype mode is used to…", ["Link screens with interactions", "Draw icons", "Write code", "Export PDFs only"], 0],
      ["Smart animate…", ["Animates matching layers between frames", "Adds sound", "Creates code", "Imports images"], 0],
      ["User testing a prototype helps find…", ["Usability problems early", "Server bugs", "SQL errors", "Typos only"], 0],
      ["Handoff means…", ["Giving specs and assets to developers", "Deleting files", "Publishing a site", "Printing"], 0],
      ["Which format is best for icons?", ["SVG", "BMP", "GIF", "TIFF"], 0],
    ]],
  ],
  testing: [
    ["test-basics", "Testing basics and test cases", 40, "Testing catches bugs before users do, and good test cases are a QA tester's main output.", "Write 8 test cases (positive and negative) for a login form with steps and expected results.", [
      ["A test case includes…", ["Steps, data and expected result", "Only the bug", "Only code", "A screenshot only"], 0],
      ["A negative test checks…", ["Invalid input is handled", "Happy path only", "Speed", "Colours"], 0],
      ["Boundary value testing checks…", ["Edges like min and max", "Random values", "Middle values only", "Text only"], 0],
      ["A bug report should have…", ["Steps to reproduce", "Only a title", "The tester's name only", "No details"], 0],
      ["Severity describes…", ["Impact of the bug", "When to fix it", "Who found it", "Test count"], 0],
    ]],
    ["test-levels", "Test levels and types", 45, "Knowing unit, integration and system testing helps you plan where to test what.", "For a shopping cart, write one example each of a unit, integration, system and acceptance test.", [
      ["Unit tests check…", ["Small pieces of code in isolation", "The full system", "Only UI", "Only APIs"], 0],
      ["Regression testing checks…", ["Old features still work after changes", "New features only", "Speed only", "Security only"], 0],
      ["UAT is done by…", ["End users or clients", "Compilers", "Only developers", "Servers"], 0],
      ["Black-box testing means…", ["Testing without seeing the code", "Testing the code line by line", "Testing in the dark", "Testing hardware"], 0],
      ["Smoke testing is…", ["A quick check that the build basically works", "A full test cycle", "Load testing", "Security testing"], 0],
    ]],
    ["test-automation", "Intro to test automation", 50, "Automation runs hundreds of tests in minutes on every release; it's the step from QA to SDET.", "Write 3 automated tests for a login page using Selenium, Playwright or Cypress.", [
      ["Which tool automates browser tests?", ["Selenium", "Photoshop", "Excel", "Figma"], 0],
      ["Locators are used to…", ["Find elements on the page", "Store data", "Send emails", "Draw charts"], 0],
      ["Flaky tests are…", ["Tests that pass and fail randomly", "Fast tests", "Manual tests", "Unit tests"], 0],
      ["Automation is best for…", ["Repetitive regression tests", "One-time exploratory tests", "Design reviews", "Interviews"], 0],
      ["Tests run automatically on each commit in…", ["CI pipelines", "Email", "Word", "Slack only"], 0],
    ]],
  ],
  agile: [
    ["agile-basics", "Agile and Scrum basics", 40, "Almost every Indian IT company runs Agile; knowing the words helps you fit in from day one.", "Write the Scrum roles, events and artifacts on one page with one line each.", [
      ["A sprint is usually…", ["1–4 weeks", "1 day", "6 months", "1 year"], 0],
      ["Who owns the product backlog?", ["Product Owner", "Scrum Master", "Tester", "CEO"], 0],
      ["The daily stand-up is about…", ["Progress and blockers", "Long design talks", "Salaries", "Holidays"], 0],
      ["The Scrum Master…", ["Removes blockers and guides the process", "Writes all code", "Owns budget", "Approves leave"], 0],
      ["A retrospective reviews…", ["How the team can improve", "Only bugs", "Customer contracts", "Server logs"], 0],
    ]],
    ["agile-stories", "User stories and estimation", 45, "Clear user stories prevent rework; estimation helps teams promise only what they can deliver.", "Write 5 user stories for a food delivery app with acceptance criteria and story points.", [
      ["A user story format is…", ["As a…, I want…, so that…", "Given-when-then only", "If-else", "Title only"], 0],
      ["Acceptance criteria define…", ["When a story is done", "Who wrote it", "Its priority", "Its colour"], 0],
      ["Story points estimate…", ["Relative effort", "Exact hours", "Salary", "Lines of code"], 0],
      ["An epic is…", ["A large story split into smaller ones", "A bug", "A sprint", "A release note"], 0],
      ["Planning poker is used for…", ["Team estimation", "Testing", "Deployment", "Hiring"], 0],
    ]],
    ["agile-jira", "Jira boards and workflows", 40, "Jira is where your daily work lives; using it well makes you look reliable.", "Create a free Jira project, add 5 issues, move them across a Kanban board and link one bug to a story.", [
      ["A Kanban board shows…", ["Work moving through stages", "Code diffs", "Salaries", "Server health"], 0],
      ["WIP limits help…", ["Avoid too much work at once", "Add more tasks", "Hide bugs", "Skip reviews"], 0],
      ["In Jira, a bug is a type of…", ["Issue", "Sprint", "Board", "Filter"], 0],
      ["A burndown chart shows…", ["Remaining work over the sprint", "Team mood", "Budget", "Code coverage"], 0],
      ["The backlog holds…", ["Work not yet started", "Finished work only", "Deleted issues", "User passwords"], 0],
    ]],
  ],
  communication: [
    ["comm-writing", "Clear professional writing", 35, "Clear emails and messages save time and build trust with managers and clients.", "Rewrite a long, messy email into 5 lines: context, ask, deadline and next step.", [
      ["A good work email starts with…", ["The main point or ask", "A long story", "Jokes", "Your full CV"], 0],
      ["Bullet points help…", ["Readers scan quickly", "Hide details", "Look informal", "Add length"], 0],
      ["Active voice example:", ["\"I fixed the bug\"", "\"The bug was fixed by me\"", "\"Bug fixing occurred\"", "\"It was fixed\""], 0],
      ["Before sending, you should…", ["Re-read for clarity and typos", "Add more CCs", "Use all caps", "Remove the subject"], 0],
      ["A clear subject line is…", ["Specific about the topic", "Empty", "\"Hi\"", "Very long"], 0],
    ]],
    ["comm-docs", "Writing documentation and READMEs", 40, "Good docs make your projects usable by others and stand out to recruiters.", "Write a README for one of your projects with purpose, setup steps, usage and screenshots.", [
      ["A README should first explain…", ["What the project does", "Your hobbies", "License text", "Changelog"], 0],
      ["Setup steps should be…", ["Numbered and testable", "Vague", "Hidden", "In images only"], 0],
      ["Docs are written for…", ["The reader's goal", "The writer only", "Search engines only", "Nobody"], 0],
      ["Markdown uses # for…", ["Headings", "Bold", "Links", "Lists"], 0],
      ["Code examples in docs should be…", ["Copyable and working", "Screenshots only", "Pseudocode only", "Missing"], 0],
    ]],
    ["comm-speaking", "Presenting, stand-ups and interviews", 40, "How you explain your work decides interviews, promotions and client trust.", "Record a 2-minute video explaining one project with the STAR method: situation, task, action, result.", [
      ["STAR stands for…", ["Situation, Task, Action, Result", "Skill, Talent, Ability, Role", "Start, Try, Aim, Review", "Story, Topic, Answer, Rest"], 0],
      ["In a stand-up you share…", ["Yesterday, today and blockers", "Your full plan for a month", "Personal news only", "Nothing"], 0],
      ["Explaining to non-tech people, avoid…", ["Unnecessary jargon", "Examples", "Simple words", "Pauses"], 0],
      ["When you don't know an answer in an interview…", ["Say so and explain how you'd find out", "Make something up", "Stay silent", "Change the topic"], 0],
      ["A good presentation slide has…", ["One main idea", "Paragraphs of text", "Ten charts", "No title"], 0],
    ]],
  ],
};
