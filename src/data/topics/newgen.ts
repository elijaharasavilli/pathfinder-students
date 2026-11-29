import type { RawSkillTopics } from "./types";

/**
 * New-generation skills: AI-era work, the creator economy and independent work.
 * Written to stay true over time — skills and principles, not prices or app menus.
 * Each quiz: the first option is correct (options are shuffled per question at runtime).
 */
export const NEWGEN: RawSkillTopics = {
  aitools: [
    ["ai-what-llm", "What AI chat tools are (and aren't)", 35, "Every job now uses AI assistants; knowing their limits keeps your work correct.", "Ask ChatGPT, Claude and Gemini the same question about your field; note where they agree, differ, or are wrong.", [
      ["An AI chatbot like ChatGPT mainly works by…", ["Predicting likely next words from patterns it learned", "Searching a database of correct answers", "Copying the first Google result", "Thinking like a human expert"], 0],
      ["\"Hallucination\" means the AI…", ["States something false confidently", "Refuses to answer", "Answers too slowly", "Uses images"], 0],
      ["The safest habit with AI answers is…", ["Check important facts with a reliable source", "Trust them if they sound confident", "Use them only at night", "Ask the same question 10 times"], 0],
      ["What should you NOT paste into a public AI chat?", ["Passwords and private personal data", "A grammar question", "A public news headline", "Your study timetable"], 0],
      ["AI tools are best used to…", ["Speed up your work while you stay in control", "Replace learning completely", "Avoid ever reading anything", "Make decisions you don't understand"], 0],
    ]],
    ["ai-research", "AI for research, notes and learning", 40, "Using AI to learn faster is a superpower — if you verify sources.", "Use an AI research tool that cites sources to summarise one topic; open 3 of the cited sources and check them.", [
      ["A good AI research answer should include…", ["Sources you can open and check", "Only confident wording", "No links at all", "Emojis"], 0],
      ["Best way to learn a hard topic with AI:", ["Ask it to explain simply, then quiz you", "Copy its whole answer into notes", "Ask for the answer to homework only", "Ask it to be brief and never ask questions"], 0],
      ["Uploading your own notes to an AI note tool helps because…", ["Answers come from YOUR material", "It makes the AI faster", "It removes all mistakes", "It shares your notes publicly"], 0],
      ["If two AI tools disagree on a fact, you should…", ["Check a trusted primary source", "Pick the longer answer", "Pick the newer tool", "Ignore the topic"], 0],
      ["Asking AI to \"explain like I'm 12, then give an example\" improves…", ["Understanding", "Internet speed", "Typing speed", "Exam marks directly"], 0],
    ]],
    ["ai-daily-work", "AI for everyday work: writing, sheets and slides", 40, "Employers expect freshers to use AI for emails, reports and data — responsibly.", "Use AI to draft a professional email, a 5-slide outline and one spreadsheet formula; edit each in your own words.", [
      ["When AI drafts an email for you, you should…", ["Read and edit it before sending", "Send it immediately", "Add more exclamation marks", "Remove your name"], 0],
      ["AI can help with spreadsheets by…", ["Explaining and writing formulas", "Guaranteeing correct numbers", "Deleting old data automatically", "Replacing the spreadsheet app"], 0],
      ["A good use of AI for presentations is…", ["Outlining slides and simplifying text", "Inventing statistics", "Copying another company's deck", "Making 50 slides of text"], 0],
      ["Using AI output as your own work in exams usually…", ["Breaks academic rules", "Is always allowed", "Gets extra marks", "Is invisible to everyone"], 0],
      ["\"Human in the loop\" means…", ["A person reviews and approves AI work", "AI works fully alone", "Humans type every word", "AI checks humans"], 0],
    ]],
  ],
  prompting: [
    ["prompt-basics", "Prompt basics: role, context, task, format", 40, "Better prompts give better answers — this is the core AI skill every job values.", "Rewrite one vague prompt into a 4-part prompt (role, context, task, format) and compare the two answers.", [
      ["Which prompt is strongest?", ["\"You are a tutor. I'm a beginner. Explain loops in 5 lines with one example.\"", "\"loops\"", "\"Tell me everything\"", "\"Explain\""], 0],
      ["Giving the AI a role (\"You are a recruiter…\") helps because…", ["It sets the expertise and tone", "It makes the AI faster", "It unlocks paid features", "It hides your data"], 0],
      ["Specifying the output format (table, bullets, word limit)…", ["Makes the answer easier to use", "Confuses the AI", "Is never useful", "Doubles the cost"], 0],
      ["Adding your context (level, goal, constraints)…", ["Makes the answer personal and relevant", "Is a privacy risk always", "Has no effect", "Makes answers shorter only"], 0],
      ["If the answer is wrong or vague, the best next step is…", ["Give feedback and refine the prompt", "Give up", "Repeat the same prompt angrily", "Switch off the computer"], 0],
    ]],
    ["prompt-techniques", "Techniques: examples, steps and checking", 45, "Advanced prompting turns AI into a reliable assistant for real projects.", "Solve one problem three ways: plain prompt, prompt with 2 examples (few-shot), and 'think step by step then check your answer'.", [
      ["\"Few-shot\" prompting means…", ["Including a few examples of what you want", "Using very short prompts", "Asking few questions", "Using a small model"], 0],
      ["Asking the AI to work step by step helps most with…", ["Reasoning and multi-step problems", "Spelling", "Image colours", "Internet speed"], 0],
      ["Putting your data inside clear tags like <resume>…</resume>…", ["Separates instructions from data clearly", "Encrypts the data", "Is required by law", "Breaks the AI"], 0],
      ["\"Ask me 3 questions before you start\" is useful when…", ["Your request is missing details", "You want a faster answer", "You need images", "You are offline"], 0],
      ["To reduce made-up facts, tell the AI to…", ["Say \"I don't know\" and ask when unsure", "Always sound confident", "Never ask questions", "Use more adjectives"], 0],
    ]],
    ["prompt-systems", "Reusable prompts and templates", 40, "Saved prompt templates make you consistent and fast — like PathFinder's own prompts.", "Create 3 reusable templates (study plan, email reply, code review) with blanks like [topic]; test each twice.", [
      ["A prompt template is…", ["A reusable prompt with blanks to fill", "A paid AI plan", "A type of chatbot", "An app store"], 0],
      ["Good templates always include…", ["Clear role, inputs, steps and output format", "Only one word", "Random examples", "Your password"], 0],
      ["Why test a template with different inputs?", ["To make sure it works reliably", "To use more credits", "It's not useful", "To change the AI model"], 0],
      ["A \"system prompt\" is…", ["Standing instructions that guide every reply", "The first user message only", "A computer error", "A keyboard shortcut"], 0],
      ["Version-naming your templates (v1, v2) helps you…", ["Track what improved results", "Hide them", "Make them longer", "Share passwords"], 0],
    ]],
  ],
  vibecoding: [
    ["vibe-what", "Vibe coding: building apps by describing them", 40, "AI app builders let you ship real products fast — a hot skill for startups and freelancers.", "Use an AI app builder to create a simple to-do app from a written description; note 3 things it got wrong.", [
      ["\"Vibe coding\" means…", ["Building software by describing it to AI and iterating", "Coding while listening to music", "Writing code without testing", "Copying apps from the internet"], 0],
      ["The most important skill in vibe coding is…", ["Clearly describing what you want and checking the result", "Typing fast", "Memorising syntax", "Using dark mode"], 0],
      ["Why should you still understand the generated code?", ["To fix bugs, keep data safe and explain it in interviews", "You shouldn't — never read it", "Only for fun", "To make the app slower"], 0],
      ["A good first vibe-coding project is…", ["A small app with one clear purpose", "A full banking system", "A new operating system", "A copy of a famous app with real logins"], 0],
      ["Before giving an AI tool access to real user data, you must…", ["Understand where data is stored and who can see it", "Do nothing special", "Post the data publicly", "Remove the login"], 0],
    ]],
    ["vibe-iterate", "Iterating: plan, build, test, fix", 45, "Great vibe coders work in small steps and test everything — just like PathFinder was built.", "Build one feature in 3 small prompts; after each, test it on your phone and write what broke.", [
      ["Best way to ask AI for a big feature:", ["Break it into small steps and test each", "Ask for everything in one huge prompt", "Never test", "Ask it to guess"], 0],
      ["When the AI breaks something that worked before, you should…", ["Describe the exact bug and what you expected", "Start a new project", "Accept it", "Delete the app"], 0],
      ["Why use Git/GitHub with AI-built apps?", ["To save versions and undo bad changes", "To make AI smarter", "It's only for teams", "To hide code"], 0],
      ["A \"plan first\" mode in AI builders is useful to…", ["Review what will change before it's built", "Skip testing", "Use fewer screens", "Avoid writing prompts"], 0],
      ["Automated tests help AI-built apps because…", ["They catch mistakes the AI introduces", "They make apps prettier", "They replace users", "They're required by app stores"], 0],
    ]],
    ["vibe-ship", "Shipping: deploy, secure and share", 45, "A deployed app with real users is the best portfolio item a fresher can have.", "Deploy your app on a free host, add login with a free service, and get 3 friends to use it and give feedback.", [
      ["Secret API keys in an app should be…", ["Kept on a server, never in public front-end code", "Put in the README", "Shown in the app", "Shared on social media"], 0],
      ["Free hosting for web apps includes…", ["Vercel, Netlify or GitHub Pages", "Only paid servers", "Your phone gallery", "Email attachments"], 0],
      ["Database security rules are important because…", ["They stop users reading others' data", "They make the app faster", "They change colours", "They are optional"], 0],
      ["Real user feedback is valuable because…", ["It shows what actually confuses people", "It replaces testing", "It always praises you", "It's required to deploy"], 0],
      ["For your portfolio, the best proof of a vibe-coded app is…", ["A live link + GitHub + what you learned", "A screenshot only", "Saying \"AI made it\"", "Nothing"], 0],
    ]],
  ],
  automation: [
    ["auto-basics", "Automation basics: triggers and actions", 40, "Companies pay well to remove boring manual work — automation is a fast-growing skill.", "Map one boring task (e.g. saving form replies to a sheet) as Trigger → Steps → Result on paper.", [
      ["In automation, a trigger is…", ["The event that starts the workflow", "The final result", "A paid plan", "An error message"], 0],
      ["Which is a good automation candidate?", ["A repetitive task done the same way every time", "A one-time creative decision", "A personal conversation", "A task done once a year"], 0],
      ["Tools like Zapier, Make and n8n let you…", ["Connect apps without much code", "Design logos", "Edit videos", "Host websites"], 0],
      ["An \"action\" step is…", ["Something the workflow does, like sending an email", "The start event", "A bug", "A user"], 0],
      ["Before automating, you should…", ["Write down the manual steps clearly", "Buy every tool", "Skip planning", "Delete the old process"], 0],
    ]],
    ["auto-build", "Build a workflow: forms, sheets, email", 50, "Your first working automation is a portfolio piece and a freelance service you can sell.", "Build: new Google Form reply → add row to Sheet → send a thank-you email. Test it 3 times.", [
      ["Testing an automation with sample data helps…", ["Catch mistakes before real use", "Make it slower", "Use up storage", "Nothing"], 0],
      ["\"Mapping fields\" means…", ["Connecting data from one app to the right place in another", "Drawing a map", "Changing fonts", "Deleting columns"], 0],
      ["If a workflow step fails, good automations…", ["Alert someone and log the error", "Delete everything", "Hide the error", "Run forever"], 0],
      ["Filters/conditions in workflows let you…", ["Run steps only when rules match", "Change colours", "Speed up the internet", "Skip triggers"], 0],
      ["Which is a privacy risk in automation?", ["Sending personal data to apps that don't need it", "Using a filter", "Testing", "Naming steps"], 0],
    ]],
    ["auto-ai", "AI-powered automations", 50, "Adding AI steps (summarise, classify, reply) is what clients now ask for most.", "Add an AI step that classifies each form reply as Question/Complaint/Praise and routes it to a different sheet tab.", [
      ["An AI step in a workflow can…", ["Summarise, classify or draft replies", "Guarantee correct answers", "Replace all triggers", "Pay invoices"], 0],
      ["Why keep a human check on AI-drafted customer replies?", ["AI can be wrong or rude by mistake", "Humans are faster", "It's illegal to automate", "AI can't write"], 0],
      ["To get consistent AI output in workflows, ask for…", ["A fixed format like JSON or one label", "Long creative essays", "Emojis only", "No instructions"], 0],
      ["AI steps usually cost…", ["Per use, so limit unnecessary runs", "Nothing ever", "One fee forever", "More when the screen is bigger"], 0],
      ["A good AI automation project for your portfolio is…", ["Auto-sorting and summarising support emails", "A random joke bot", "A copy of someone's private data", "A virus"], 0],
    ]],
  ],
  agents: [
    ["agents-api", "Calling an LLM API", 50, "Building with AI APIs is the core of AI engineering and FDE roles.", "Call an LLM API from a small Python or JavaScript script, send a prompt, and print the reply. Keep the key in an environment variable.", [
      ["An API key should be stored…", ["In environment variables or a secret store", "In your public GitHub repo", "In the app's HTML", "In a screenshot"], 0],
      ["A \"system\" message in a chat API usually…", ["Sets instructions for the model", "Is the user's question", "Is the model's error", "Ends the chat"], 0],
      ["Tokens are…", ["Small pieces of text the model reads and writes", "Passwords", "Coins", "Images only"], 0],
      ["Why handle API errors and rate limits in code?", ["Calls can fail or be limited; the app must recover", "They never happen", "To use more money", "For design"], 0],
      ["Lower \"temperature\" generally makes answers…", ["More focused and repeatable", "More random", "Longer", "Faster to type"], 0],
    ]],
    ["agents-tools", "Tools and function calling", 55, "Agents become useful when they can call your functions safely — the heart of agent development.", "Give a model one tool (get_weather or search_notes); let it decide when to call it, run the function, and return the result.", [
      ["\"Function/tool calling\" lets a model…", ["Request that your code run a defined function", "Run any code on your PC freely", "Browse privately", "Train itself"], 0],
      ["Who actually runs the tool?", ["Your application code", "The model's brain directly", "The user's keyboard", "The internet"], 0],
      ["Why validate tool inputs from the model?", ["The model can produce wrong or unsafe arguments", "It's not needed", "To slow things down", "For colours"], 0],
      ["An \"agent\" usually means…", ["A model that plans and uses tools in a loop toward a goal", "A customer support person", "A web browser", "A database"], 0],
      ["A safety rule for agents that take actions:", ["Require confirmation for risky actions", "Let them do anything", "Hide all logs", "Remove limits"], 0],
    ]],
    ["agents-rag", "RAG: answering from your own documents", 55, "Most company AI projects are 'chat with our documents' — RAG is the standard way.", "Split 3 documents into chunks, find the most relevant chunk for a question, and ask the model to answer only from it with a citation.", [
      ["RAG stands for…", ["Retrieval-Augmented Generation", "Random AI Generator", "Rapid App Graph", "Read And Guess"], 0],
      ["RAG reduces made-up answers by…", ["Giving the model relevant source text to answer from", "Making it faster", "Using bigger fonts", "Removing the prompt"], 0],
      ["\"Chunking\" documents means…", ["Splitting them into smaller pieces for search", "Deleting them", "Encrypting them", "Translating them"], 0],
      ["Embeddings are used to…", ["Find text with similar meaning", "Compress images", "Store passwords", "Style web pages"], 0],
      ["A good RAG answer should…", ["Cite which source it used", "Never mention sources", "Be as long as possible", "Ignore the question"], 0],
    ]],
  ],
  scripting: [
    ["story-hook", "Hooks: the first 5 seconds", 35, "Viewers decide in seconds whether to stay — strong hooks decide your growth.", "Write 10 different hooks for one video idea; read them aloud and pick the 2 strongest.", [
      ["A hook is…", ["The opening that makes viewers keep watching", "The video's ending", "A thumbnail colour", "A hashtag"], 0],
      ["Which is a strong hook?", ["\"I tried studying 6 hours a day for 30 days — here's what happened\"", "\"Hi guys, welcome back, so today…\"", "\"Please subscribe first\"", "\"This video is long\""], 0],
      ["A hook should match…", ["What the video actually delivers", "Any trending topic", "A random clickbait claim", "Another creator's title"], 0],
      ["Long introductions usually cause…", ["Viewers to leave early", "More watch time", "Higher quality", "Better sound"], 0],
      ["Testing hooks aloud helps because…", ["You hear what sounds natural and exciting", "It's required by YouTube", "It fixes audio", "It saves data"], 0],
    ]],
    ["story-structure", "Story structure for videos", 40, "Structure keeps viewers watching to the end, which platforms reward.", "Outline a 3-minute video: hook → problem → 3 key points → payoff → call to action.", [
      ["A simple video structure is…", ["Hook, problem, points, payoff, call to action", "Ending, middle, start", "Only talking", "Only music"], 0],
      ["\"Open loops\" (teasing what's coming) help…", ["Keep viewers curious until later", "Shorten videos", "Fix lighting", "Lower views"], 0],
      ["The payoff should…", ["Deliver what the hook promised", "Introduce a new topic", "Be skipped", "Be hidden"], 0],
      ["A call to action works best when it's…", ["Short and tied to the value given", "Repeated every 10 seconds", "At the very start only", "Rude"], 0],
      ["Cutting unnecessary sentences from a script…", ["Improves pacing", "Reduces quality", "Breaks the video", "Is never needed"], 0],
    ]],
    ["story-script", "Writing scripts that sound human", 40, "Natural scripts build trust — the base of every successful channel.", "Write a 60-second script, record it once, then rewrite any line that felt unnatural to say.", [
      ["Scripts should be written…", ["The way you talk, in short sentences", "Like a formal essay", "With long paragraphs", "Only in bullet points you never read"], 0],
      ["Using AI for scripts is best for…", ["Ideas and drafts you rewrite in your voice", "Copying exact text unchanged", "Faking facts", "Avoiding research"], 0],
      ["Facts in educational videos should be…", ["Checked with reliable sources", "Guessed", "Taken from comments", "Made dramatic"], 0],
      ["Reading a script aloud before recording helps you…", ["Find awkward lines", "Edit video", "Add music", "Choose thumbnails"], 0],
      ["A good script for Shorts is usually…", ["Very tight, one idea, no filler", "10 ideas packed in", "Mostly greetings", "Silent"], 0],
    ]],
  ],
  videoedit: [
    ["edit-basics", "Editing basics: cuts, timeline, export", 45, "Clean editing is the most in-demand skill in the creator economy.", "In a free editor (CapCut or DaVinci Resolve), cut a 2-minute clip to 60 seconds, remove pauses and export in 1080p.", [
      ["A \"jump cut\" is…", ["A cut that removes pauses within the same shot", "A transition effect", "A colour filter", "A sound effect"], 0],
      ["The timeline is where you…", ["Arrange and trim clips in order", "Upload to YouTube", "Write the script", "Pick fonts only"], 0],
      ["Vertical videos for Shorts/Reels use the ratio…", ["9:16", "16:9", "4:3", "1:1 only"], 0],
      ["Removing pauses and filler words usually…", ["Improves pace and retention", "Makes videos worse", "Breaks audio", "Isn't allowed"], 0],
      ["A common export resolution for YouTube is…", ["1080p (1920×1080)", "240p", "50×50", "Only 8K"], 0],
    ]],
    ["edit-audio", "Audio, captions and music", 45, "Viewers forgive average video but not bad audio — sound quality keeps people watching.", "Clean the audio of a clip (reduce noise, balance volume), add captions and royalty-free background music at low volume.", [
      ["Background music should usually be…", ["Quieter than the voice", "Louder than the voice", "Copyrighted chart songs", "Removed always"], 0],
      ["Captions help because…", ["Many people watch without sound", "They make files smaller", "They're decoration", "They replace audio"], 0],
      ["Using copyrighted music without permission can…", ["Get your video blocked or demonetised", "Increase views safely", "Improve audio", "Do nothing"], 0],
      ["Noise reduction removes…", ["Background hum and hiss", "The speaker's voice", "Captions", "Colours"], 0],
      ["Consistent volume between clips matters because…", ["Sudden jumps annoy viewers", "It's illegal otherwise", "It changes resolution", "It adds captions"], 0],
    ]],
    ["edit-retention", "Editing for retention: pacing, B-roll, effects", 50, "Retention-focused editing is what creators pay editors for.", "Re-edit a talking-head clip: add B-roll every few seconds, a zoom on key lines, and on-screen text for the main point.", [
      ["B-roll is…", ["Extra footage that illustrates what's being said", "The main camera only", "Background music", "A file format"], 0],
      ["Pattern interrupts (zooms, cuts, graphics) help…", ["Keep attention by changing what's on screen", "Lower quality", "Increase file size only", "Remove audio"], 0],
      ["Too many effects can…", ["Distract from the message", "Always improve videos", "Fix bad audio", "Add subscribers automatically"], 0],
      ["Audience retention graphs show…", ["Where viewers stop watching", "Your income", "Number of comments", "Upload speed"], 0],
      ["A strong editor's portfolio shows…", ["Before/after clips and retention improvements", "Only software certificates", "Random effects", "Nothing"], 0],
    ]],
  ],
  thumbs: [
    ["thumb-design", "Thumbnail design principles", 40, "Thumbnails decide clicks — a great one can multiply your views.", "Design 3 thumbnail options for one video in Canva using one face/subject, 3–4 words max, high contrast.", [
      ["A strong thumbnail usually has…", ["One clear subject, few words, high contrast", "Long sentences", "Ten small images", "Low contrast colours"], 0],
      ["Thumbnail text should be…", ["Short and readable on a phone", "A full paragraph", "Tiny", "The same as the title word-for-word"], 0],
      ["Faces with clear emotion often…", ["Attract attention", "Reduce clicks", "Break uploads", "Are not allowed"], 0],
      ["The thumbnail and title should…", ["Work together without repeating each other", "Say exactly the same words", "Contradict each other", "Be random"], 0],
      ["Why check a thumbnail at small size?", ["Most viewers see it small on phones", "YouTube requires it", "It saves storage", "To add music"], 0],
    ]],
    ["thumb-canva", "Canva and AI design tools", 40, "Fast, good-looking design is a skill every creator, marketer and freelancer needs.", "Create a reusable brand kit in Canva (2 colours, 2 fonts, logo) and make a thumbnail, a post and a story with it.", [
      ["A brand kit keeps your designs…", ["Consistent and recognisable", "Random", "Larger", "Private"], 0],
      ["Using AI image tools, you should avoid…", ["Copying other creators' characters or logos", "Trying new ideas", "Editing results", "Saving drafts"], 0],
      ["Templates are useful because they…", ["Save time while keeping quality", "Must never be changed", "Are illegal", "Remove creativity entirely"], 0],
      ["Good contrast means…", ["Text clearly stands out from the background", "All colours are similar", "Using only grey", "Tiny text"], 0],
      ["Exporting images for social media should keep…", ["The right size/ratio for each platform", "One size for everything", "Maximum file size", "No text"], 0],
    ]],
    ["thumb-test", "Testing and improving click-through rate", 35, "Measuring CTR turns design from guessing into a skill clients pay for.", "Compare two of your thumbnails' click-through rates (or ask 10 friends which they'd click) and write why one won.", [
      ["CTR (click-through rate) means…", ["The % of people who saw the thumbnail and clicked", "Total views", "Comments per video", "Watch time"], 0],
      ["A high CTR with very low watch time may mean…", ["The thumbnail/title over-promised", "Perfect video", "Bad internet", "Too many captions"], 0],
      ["A/B testing thumbnails compares…", ["Two versions to see which performs better", "Two cameras", "Two channels", "Two languages"], 0],
      ["Changing a thumbnail on an older video can…", ["Help it get new clicks", "Delete the video", "Remove views", "Break comments"], 0],
      ["Honest thumbnails matter because…", ["Misleading ones lose viewer trust", "Platforms require clickbait", "They load faster", "They earn more always"], 0],
    ]],
  ],
  ytgrowth: [
    ["yt-seo", "YouTube SEO: titles, descriptions, search", 40, "Search brings steady views for years — especially for educational videos.", "Research 10 search phrases for your niche using YouTube's search suggestions; write a title and description for one.", [
      ["YouTube search suggestions are useful for…", ["Finding what people actually search", "Buying views", "Editing videos", "Copyright checks"], 0],
      ["A good title is…", ["Clear, specific and matches the content", "Very long with many hashtags", "In all caps", "Misleading"], 0],
      ["Chapters (timestamps) in descriptions help…", ["Viewers find parts and search understand topics", "Hide the video", "Lower watch time always", "Remove ads"], 0],
      ["Keyword stuffing (repeating keywords many times)…", ["Looks spammy and doesn't help", "Guarantees ranking", "Is required", "Improves audio"], 0],
      ["Evergreen videos are…", ["Useful for a long time, not just this week", "Green-screen videos", "Only trending topics", "Live streams"], 0],
    ]],
    ["yt-analytics", "Reading analytics: views, CTR, retention", 45, "Creators who read analytics improve every video; this is also a valuable job skill.", "Open YouTube Studio analytics (or a sample report) and write 3 insights: best traffic source, best video's CTR, where viewers drop off.", [
      ["Audience retention shows…", ["How long viewers keep watching", "Number of subscribers", "Ad income only", "Upload date"], 0],
      ["Traffic sources tell you…", ["Where viewers found your video", "Your camera model", "Comment quality", "Video length"], 0],
      ["If many viewers leave in the first 30 seconds, improve…", ["The hook and intro", "The ending screen", "The channel banner", "The upload time only"], 0],
      ["Comparing your videos to each other helps you…", ["Repeat what works and drop what doesn't", "Delete old videos", "Buy subscribers", "Change your name"], 0],
      ["Vanity metrics (likes alone) are less useful than…", ["Watch time and returning viewers", "Profile colour", "Video file size", "Upload speed"], 0],
    ]],
    ["yt-growth", "Consistency, niches and monetisation", 40, "A clear niche and steady schedule turn a hobby into a career path.", "Pick a niche, plan 8 video ideas for one month, and write the milestones for monetisation on your platform (check official requirements).", [
      ["A niche is…", ["A focused topic and audience for your channel", "A camera", "A video format only", "A sponsor"], 0],
      ["Posting on a steady schedule helps…", ["Build habits for you and your viewers", "Reduce quality always", "Lower views", "Nothing"], 0],
      ["Monetisation requirements should be checked…", ["On the platform's official help pages (they change)", "From random comments", "Never", "Only once in 2015"], 0],
      ["Buying fake subscribers…", ["Breaks rules and hurts your channel", "Is a safe growth trick", "Increases watch time", "Is required"], 0],
      ["Other income for creators includes…", ["Sponsorships, affiliate links and services", "Only ads", "Selling viewers' data", "Nothing"], 0],
    ]],
  ],
  social: [
    ["social-platforms", "How each platform works", 40, "Each platform rewards different content — strategy starts with understanding them.", "Compare Instagram, YouTube Shorts, LinkedIn and X for one brand: audience, best format, posting frequency.", [
      ["LinkedIn is usually best for…", ["Professional and career content", "Gaming streams", "Long movies", "Memes only"], 0],
      ["Short vertical video works well on…", ["Reels, Shorts and similar feeds", "Email only", "Printed posters", "PDFs"], 0],
      ["A content pillar is…", ["A main theme you post about regularly", "A camera stand", "A paid ad", "A hashtag only"], 0],
      ["Posting the exact same thing everywhere without adapting it…", ["Often performs worse", "Always works best", "Is banned", "Improves reach"], 0],
      ["Knowing your target audience helps you…", ["Choose topics, tone and platform", "Get free followers", "Avoid writing", "Skip analytics"], 0],
    ]],
    ["social-calendar", "Content calendars and batching", 40, "Planning and batching is how social media managers handle many brands.", "Make a 2-week content calendar for a local shop: 3 pillars, 6 posts, captions and posting times.", [
      ["A content calendar is…", ["A planned schedule of posts", "A phone app for dates only", "A paid ad", "A logo"], 0],
      ["Batching content means…", ["Creating several posts in one session", "Posting all at once", "Deleting posts", "Buying likes"], 0],
      ["Captions should usually…", ["Add value and include a clear call to action", "Be empty", "Use 30 random hashtags only", "Repeat the image text exactly"], 0],
      ["Community management means…", ["Replying to comments and messages helpfully", "Ignoring followers", "Deleting all comments", "Only posting"], 0],
      ["A brand voice is…", ["A consistent personality in how a brand writes", "A voice-over artist", "A podcast", "A slogan only"], 0],
    ]],
    ["social-metrics", "Measuring results and reporting", 40, "Clients keep managers who prove results with clear reports.", "Make a one-page monthly report for an account: reach, engagement rate, top 3 posts, and next month's actions.", [
      ["Engagement rate is roughly…", ["Interactions divided by reach or followers", "Total followers", "Number of posts", "Ad spend"], 0],
      ["Reach means…", ["How many unique accounts saw content", "Number of comments", "Posting time", "Profile views only"], 0],
      ["A good report ends with…", ["Clear next actions", "Only numbers", "Excuses", "Emojis"], 0],
      ["Comparing month to month helps show…", ["Trends and progress", "Nothing", "Only bad results", "Ad prices"], 0],
      ["Saves and shares are strong signals because…", ["They show people found it valuable", "They're easy to fake", "They don't matter", "They cost money"], 0],
    ]],
  ],
  marketing: [
    ["mkt-funnel", "Marketing funnel and customers", 40, "Every business needs customers — marketing skills are useful in any career.", "Draw the funnel (awareness → interest → decision → action) for a local business and list one activity per stage.", [
      ["The marketing funnel describes…", ["Stages a customer goes through before buying", "A kitchen tool", "A website layout", "An ad price"], 0],
      ["A target persona is…", ["A profile of your ideal customer", "A celebrity", "A logo", "A competitor"], 0],
      ["\"Conversion\" means…", ["A visitor doing the action you want (buy, sign up)", "Changing currency", "A video edit", "A new font"], 0],
      ["A unique value proposition explains…", ["Why customers should choose you", "Your office address", "Ad budget", "Company history"], 0],
      ["Talking to real customers helps marketers…", ["Understand problems and language to use", "Avoid work", "Get free ads", "Skip data"], 0],
    ]],
    ["mkt-seo", "SEO basics for websites", 45, "Free traffic from Google is valuable to every business — SEO is a long-lasting skill.", "Audit one small business website: title tags, page speed, mobile-friendliness and 5 keywords it should target.", [
      ["SEO stands for…", ["Search Engine Optimisation", "Social Engagement Online", "Sales Email Outreach", "Site Edit Order"], 0],
      ["A page's title tag matters because…", ["It appears in search results and signals the topic", "It changes colours", "It hosts the page", "It's hidden from Google"], 0],
      ["Backlinks are…", ["Links from other websites to yours", "Broken links", "Internal menus", "Ads"], 0],
      ["Mobile-friendly sites matter because…", ["Most searches happen on phones", "Desktops are banned", "It's decoration", "It reduces traffic"], 0],
      ["Good SEO content is…", ["Genuinely helpful for the searcher", "Stuffed with keywords", "Copied from others", "Very short always"], 0],
    ]],
    ["mkt-ads", "Paid ads and measuring ROI", 45, "Running small, measured ad tests is a skill businesses hire for.", "Plan a small ad test: audience, 2 ad versions, budget limit, and what success looks like (cost per lead).", [
      ["ROI means…", ["Return on investment — what you earn vs spend", "Rate of images", "Reach of influencers", "Run of ads"], 0],
      ["Testing two ad versions helps…", ["Find which one performs better", "Double cost with no learning", "Avoid targeting", "Remove budget"], 0],
      ["CPC means…", ["Cost per click", "Clicks per customer", "Content per channel", "Cost per campaign"], 0],
      ["A daily budget limit protects…", ["You from overspending while testing", "Your password", "Ad quality", "Your followers"], 0],
      ["Ads should send people to…", ["A relevant page that matches the ad", "The homepage always", "A broken link", "Another company"], 0],
    ]],
  ],
  freelancing: [
    ["free-offer", "Choosing a service and pricing", 40, "Freelancing lets anyone earn with skills — clarity on your offer gets you hired.", "Write a one-line offer (who you help + result + how), and 3 packages (basic, standard, premium) with clear deliverables.", [
      ["A clear freelance offer says…", ["Who you help, what result, and how", "Only your name", "That you can do everything", "Your exam marks"], 0],
      ["Packages help clients because…", ["They make choosing and pricing simple", "They confuse clients", "They hide prices", "They're required by law"], 0],
      ["Starting with very low prices forever…", ["Can trap you; raise prices as you prove results", "Is always best", "Is required", "Guarantees success"], 0],
      ["Deliverables are…", ["The exact things the client will receive", "Your hobbies", "Payment methods", "Tools you like"], 0],
      ["A niche (e.g. editing for fitness creators) helps you…", ["Stand out and become an expert faster", "Get fewer good clients", "Avoid work", "Charge less"], 0],
    ]],
    ["free-clients", "Finding clients and proposals", 45, "Getting your first clients is the hardest step — a good process makes it repeatable.", "Make 3 portfolio samples, then write 5 personalised proposals that mention each client's specific need.", [
      ["A strong proposal starts with…", ["The client's problem and how you'll solve it", "Your life story", "A price only", "A copied template"], 0],
      ["Portfolio samples are important because…", ["Clients want proof you can do the work", "They're decoration", "They replace contracts", "Clients never check"], 0],
      ["Cold outreach works best when…", ["It's personal, short and offers value", "It's copied to 500 people", "It's long and pushy", "It demands payment"], 0],
      ["Asking happy clients for testimonials…", ["Builds trust with future clients", "Is rude", "Is never useful", "Breaks contracts"], 0],
      ["Where can freelancers find clients?", ["Platforms, LinkedIn, communities and referrals", "Only newspapers", "Nowhere online", "Only in person abroad"], 0],
    ]],
    ["free-business", "Contracts, payments and safety", 40, "Professional habits protect your money and reputation.", "Write a simple project agreement: scope, timeline, revisions, price, payment terms (e.g. 50% upfront).", [
      ["A clear scope prevents…", ["Endless extra work you're not paid for", "Getting paid", "Communication", "Good reviews"], 0],
      ["Asking for part payment upfront…", ["Reduces the risk of not being paid", "Is always rude", "Is illegal", "Means no contract"], 0],
      ["A common freelancing scam asks you to…", ["Pay a fee first or share bank/OTP details", "Send a portfolio", "Sign a simple agreement", "Ask questions"], 0],
      ["Limiting revisions in your agreement…", ["Keeps projects on time and fair", "Annoys every client", "Is impossible", "Removes payment"], 0],
      ["Keeping records of income helps with…", ["Taxes and understanding your business", "Nothing", "Social media", "Design"], 0],
    ]],
  ],
};
