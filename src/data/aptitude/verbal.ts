import type { RawSet } from "./types";

const P1 = "Passage: Ravi started a small tea stall near a college. At first he sold only tea, but students kept asking for snacks. He added samosas and biscuits, and his daily earnings doubled within two months. He now plans to accept UPI payments.";
const P2 = "Passage: A city library began staying open until 10 pm during exam months. Many students who work during the day started visiting at night. The library also added free Wi-Fi. Visits rose by 40%, and the city plans to keep the late hours all year.";
const P3 = "Passage: Many freshers think a long resume impresses recruiters. In reality, recruiters spend under a minute on the first read. A one-page resume with clear projects and numbers is more likely to be shortlisted than a three-page list of courses.";
const P4 = "Passage: Phishing messages often create urgency, like 'Your account will be blocked today.' They push people to click before thinking. Banks in India say they never ask for OTPs or passwords by message or call.";
const P5 = "Passage: A college placement cell found that students who practised aptitude tests every week scored 30% higher in company tests than those who practised only in the final month. Regular short practice builds speed and confidence.";

export const VERBAL: RawSet[] = [
  { title: "Words, grammar & reading", questions: [
    ["'The manager was reluctant to approve the leave.' The word closest in meaning to 'reluctant' is:", ["eager", "unwilling", "quick", "happy"], 1, "Reluctant means not wanting to do something, so 'unwilling'."],
    ["'The instructions were ambiguous, so everyone did it differently.' 'Ambiguous' means:", ["unclear", "short", "strict", "written"], 0, "Ambiguous means it can be understood in more than one way: unclear. The second half of the sentence is the clue."],
    ["'She gave a candid answer about her mistakes.' 'Candid' means:", ["honest", "rude", "short", "clever"], 0, "Candid means open and honest."],
    ["'The team made a meticulous plan.' 'Meticulous' means:", ["careless", "very careful", "quick", "costly"], 1, "Meticulous means paying great attention to detail."],
    ["Choose the correct sentence.", ["He don't like tea.", "He doesn't likes tea.", "He doesn't like tea.", "He not like tea."], 2, "With he/she/it use 'doesn't' + base verb: 'doesn't like'."],
    ["Fill in the blank: 'Neither the manager nor the employees ___ present.'", ["was", "were", "is", "has been"], 1, "With neither … nor, the verb agrees with the nearer subject. 'Employees' is plural, so 'were'."],
    ["Choose the correct sentence.", ["I have seen him yesterday.", "I saw him yesterday.", "I had see him yesterday.", "I seen him yesterday."], 1, "A finished past time like 'yesterday' needs the simple past: 'saw'."],
    ["Find the part with the error: 'Each of the students have submitted the form.'", ["Each of", "the students", "have submitted", "the form"], 2, "'Each' is singular, so it should be 'has submitted'."],
    [`${P1} Why did Ravi's earnings double?`, ["He raised tea prices", "He added the snacks students asked for", "He moved closer to the college", "He started UPI payments"], 1, "The passage says he added samosas and biscuits after students asked, and then earnings doubled."],
    [`${P1} What is Ravi planning next?`, ["Opening a second stall", "Selling only tea", "Accepting UPI payments", "Closing on weekends"], 2, "The last line says he plans to accept UPI payments."],
  ] },
  { title: "Context & usage", questions: [
    ["'The new rule will mitigate the traffic problem.' 'Mitigate' means:", ["worsen", "reduce", "explain", "start"], 1, "Mitigate means make something less severe: reduce."],
    ["'His explanation was concise.' 'Concise' means:", ["long", "brief and clear", "confusing", "loud"], 1, "Concise means giving a lot of meaning in few words."],
    ["'Success was inevitable after weeks of practice.' 'Inevitable' means:", ["certain to happen", "surprising", "unfair", "small"], 0, "Inevitable means sure to happen and impossible to avoid."],
    ["'She is diligent in her studies.' 'Diligent' means:", ["lazy", "hardworking", "lucky", "nervous"], 1, "Diligent means showing steady, careful effort."],
    ["Choose the correct sentence.", ["She is senior than me.", "She is senior to me.", "She is more senior than me.", "She is senior from me."], 1, "Senior, junior, superior and inferior take 'to', not 'than'."],
    ["Fill in the blank: 'I am looking forward to ___ you.'", ["meet", "meeting", "met", "be meeting"], 1, "'Look forward to' is followed by the -ing form: 'meeting'."],
    ["Find the part with the error: 'One of my friend is a doctor.'", ["One of", "my friend", "is", "a doctor"], 1, "'One of' needs a plural noun: 'one of my friends'."],
    ["Choose the correct sentence.", ["Please discuss about the plan.", "Please discuss the plan.", "Please discuss on the plan.", "Please discuss over the plan."], 1, "'Discuss' takes a direct object with no preposition."],
    [`${P2} Who gained most from the late hours?`, ["Retired readers", "Students who work during the day", "Library staff", "School children"], 1, "The passage says students who work during the day started visiting at night."],
    [`${P2} What is the main idea of the passage?`, ["Wi-Fi is costly", "Longer hours and Wi-Fi increased library visits", "Libraries should close early", "Exams are getting harder"], 1, "Late hours and free Wi-Fi led to 40% more visits."],
  ] },
  { title: "Error spotting", questions: [
    ["'The speaker tried to pacify the angry crowd.' 'Pacify' means:", ["provoke", "ignore", "calm", "count"], 2, "Pacify means make someone calm."],
    ["'The plan is feasible within our budget.' 'Feasible' means:", ["impossible", "expensive", "risky", "possible"], 3, "Feasible means possible and practical to do."],
    ["'He made a frank admission.' 'Frank' means:", ["open and honest", "secret", "polite", "late"], 0, "Frank means saying things directly and honestly."],
    ["'The data was obsolete.' 'Obsolete' means:", ["new", "accurate", "out of date", "missing"], 2, "Obsolete means no longer used or up to date."],
    ["Fill in the blank: 'He has been working here ___ 2021.'", ["for", "since", "from", "by"], 1, "Use 'since' with a point in time (2021) and 'for' with a length of time (3 years)."],
    ["Choose the correct sentence.", ["The news are good.", "The news is good.", "The news were good.", "The news have good."], 1, "'News' is uncountable and takes a singular verb."],
    ["Find the part with the error: 'If I was you, I would apply.'", ["If I was", "you", "I would", "apply"], 0, "For imaginary situations use 'If I were you'."],
    ["Fill in the blank: 'She is good ___ mathematics.'", ["in", "at", "on", "with"], 1, "We are 'good at' a subject or skill."],
    [`${P3} What helps a resume get shortlisted?`, ["Listing every course", "Three pages of detail", "One page with clear projects and numbers", "A colourful design"], 2, "The passage says a one-page resume with clear projects and numbers is more likely to be shortlisted."],
    [`${P3} In the passage, 'shortlisted' most nearly means:`, ["rejected", "selected for the next round", "printed", "shortened"], 1, "Being shortlisted means being picked for the next stage."],
  ] },
  { title: "Grammar in context", questions: [
    ["'The coach praised her tenacity.' 'Tenacity' means:", ["laziness", "determination", "speed", "kindness"], 1, "Tenacity means not giving up: determination."],
    ["'The two reports were identical.' 'Identical' means:", ["exactly the same", "very different", "incomplete", "late"], 0, "Identical means the same in every way."],
    ["'He tried to conceal the mistake.' 'Conceal' means:", ["hide", "report", "fix", "repeat"], 0, "Conceal means keep something hidden."],
    ["'The professor gave a lucid explanation.' 'Lucid' means:", ["boring", "long", "clear", "wrong"], 2, "Lucid means easy to understand: clear."],
    ["Choose the correct sentence.", ["Let's discuss tomorrow about it.", "He returned back home.", "He returned home.", "Repeat it again."], 2, "'Returned back' and 'repeat again' say the same thing twice. 'He returned home' is correct."],
    ["Fill in the blank: 'The number of applicants ___ increased.'", ["have", "has", "are", "were"], 1, "'The number of' is singular, so 'has'. ('A number of' would be plural.)"],
    ["Find the part with the error: 'She did not knew the answer.'", ["She", "did not", "knew", "the answer"], 2, "After 'did', use the base form: 'did not know'."],
    ["Fill in the blank: 'He is the ___ of the two brothers.'", ["tallest", "taller", "most tall", "more tall"], 1, "When comparing two people, use the comparative: 'taller'."],
    [`${P4} Why do phishing messages create urgency?`, ["To be polite", "To make people click without thinking", "To follow bank rules", "To save time"], 1, "The passage says urgency pushes people to click before thinking."],
    [`${P4} What do banks say they never do?`, ["Send statements", "Ask for OTPs or passwords by message or call", "Open on Sundays", "Use mobile apps"], 1, "The last line says banks never ask for OTPs or passwords by message or call."],
  ] },
  { title: "Placement mix", questions: [
    ["'The government will allocate funds for schools.' 'Allocate' means:", ["collect", "set aside for a purpose", "waste", "borrow"], 1, "Allocate means give or set aside for a particular use."],
    ["'Her response was prompt.' 'Prompt' means:", ["late", "rude", "quiet", "quick"], 3, "Prompt means done without delay."],
    ["'The task was arduous.' 'Arduous' means:", ["easy", "difficult and tiring", "boring", "short"], 1, "Arduous means needing a lot of effort."],
    ["'He remained optimistic despite failing.' 'Optimistic' means:", ["hopeful", "angry", "sad", "careless"], 0, "Optimistic means expecting good things."],
    ["Fill in the blank: 'Hardly had I reached the station ___ the train left.'", ["than", "when", "then", "while"], 1, "The correct pair is 'hardly … when' (and 'no sooner … than')."],
    ["Choose the correct sentence.", ["I prefer coffee than tea.", "I prefer coffee to tea.", "I prefer coffee over than tea.", "I prefer coffee from tea."], 1, "'Prefer' is followed by 'to': prefer A to B."],
    ["Find the part with the error: 'Everyone must bring their own laptop tomorrow, isn't it?'", ["Everyone must", "bring their own", "laptop tomorrow", "isn't it"], 3, "The question tag must match the verb 'must': 'mustn't they?'"],
    ["Fill in the blank: 'I will call you as soon as I ___ home.'", ["will reach", "reach", "reached", "am reaching"], 1, "After 'as soon as' about the future, use the simple present: 'reach'."],
    [`${P5} What does the passage suggest?`, ["Practise only in the final month", "Weekly practice improves test scores", "Aptitude tests do not matter", "Speed does not matter"], 1, "Weekly practisers scored 30% higher, so regular practice helps."],
    [`${P5} How much higher did weekly practisers score?`, ["10%", "20%", "30%", "40%"], 2, "The passage says 30% higher."],
  ] },
];
