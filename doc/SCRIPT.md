# Workshop script: Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS

KlarSkill workshop · speaker: **Preethi** · Sunday 27 December 2026, 11:00 AM to 1:00 PM IST

> Generated from the speaker notes in `slides/index.html` by `tools/build_docs.py`. Edit the notes, then re run the script.

Everything Preethi says, slide by slide. Press **S** in the deck to see the same notes with a timer.

**Cues:** `[click]` = right arrow (next fragment). `[click Run]` = press **R**. `[wait …]` = pause for the chat.
Read it out loud once the day before, then talk from it. It doesn't have to be word for word.

**Deck keys:** arrows move · click the clock rail on the right to jump to a block · **R** runs the demo on the slide (or starts the 7 second test) · **D** / **N** draw and advance hot seat cards · **O** overview · **S** speaker notes · **F** fullscreen.

## Timing

Spoken words are only part of each block: the hands on time (students typing, timers, the chat) fills the rest of the 120 minutes.

| Starts (IST) | Block | Slides | Words spoken | Talk time |
| --- | --- | --- | --- | --- |
| 11:00 | Hook | 8 | 812 | about 6 min spoken |
| 11:08 | ATS | 5 | 447 | about 3 min spoken |
| 11:20 | Build | 6 | 606 | about 4 min spoken |
| 11:35 | Interview | 7 | 614 | about 4 min spoken |
| 11:55 | Break | 1 | 20 | about 1 min spoken |
| 12:00 | Tailor | 3 | 259 | about 2 min spoken |
| 12:15 | Check | 3 | 331 | about 2 min spoken |
| 12:30 | Export | 2 | 163 | about 1 min spoken |
| 12:45 | Backup | 2 | 192 | about 1 min spoken |
| 12:52 | Train | 4 | 336 | about 2 min spoken |
| 12:56 | Q&A | 3 | 155 | about 1 min spoken |
| | **Total** | 44 | 3935 | about 28 min of talk, plus hands on time |

## 11:00 · Hook

**Slide: Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS**

Good morning everyone, and welcome to KlarSkill! I'm Preethi, and for the next two hours we're going to build something together. Not just a better resume. A tool. By one o'clock, every one of you will have your own AI agent that interviews you, rewrites your resume for a specific job, checks it like an applicant tracking system, and tells you exactly what's missing. Keep your resume and your job description open in another tab. You'll need them in about twenty minutes.

**Slide: Learn by building something real**

Before we start, thirty seconds on who we are. KlarSkill is a practical learning platform. Our whole idea is that you learn technology by doing it, not by watching it. So every workshop ends with something you actually built. Today that's your own resume agent. More than two thousand four hundred learners across India have learned with us, with thirty eight practitioner mentors. If you like today's format, klarskill dot club has the other workshops, and the courses opening soon. Okay, here's the plan for the next two hours.

**Slide: Today, in nine blocks**

Here's our two hours. First we'll look at how software actually reads your resume, because that changes how you write it. Then we build the agent, and the best part, it interviews you. After a five minute break, we tailor your resume to a real job description, check it like an ATS, and export a clean PDF. I'll also show you a backup method that works without Claude, and we'll finish with how to keep training your agent, plus a hot seat Q and A. Keep your resume and your job description open in another tab. You'll need them soon.

**Slide: How long does a recruiter look at your resume the first time?**

Quick question before we start. Type in the chat: how long do you think a recruiter looks at your resume the first time? Just a number in seconds. [wait twenty seconds, read a few answers aloud] Okay, I see thirty, sixty, someone said two minutes, that's very generous. [click] A widely cited eye tracking study by Ladders found it's about seven seconds for the first pass. And before a human even sees it, at most companies your file goes through an applicant tracking system, an ATS. [click] So let me ask you something deeper. How many readers does your resume actually have? [let a few people answer] [click] Exactly. Two. Software first, and then a tired human for seven seconds. Everything we do today is about writing for both of them.

**Slide: Try it: the 7 second test**

Let's feel this ourselves. This is Rohan, our demo student for today. He's fictional, so we can be as honest as we like about his resume. I'll give you exactly seven seconds, like a recruiter. Ready? [click Start, stay silent for seven seconds] Okay. In the chat: what job is Rohan applying for? And name one thing he built. [read answers] Most of you remember the photo, the star ratings, maybe the blue sidebar. Almost nobody can name a project. [click] And that's the whole problem. The good stuff is in there, it just isn't where the eye goes.

**Slide: Where we're going: before → after**

Here's where we're going. On the left, Rohan's resume as he sent it: two columns, a photo, star ratings. On the right, the same Rohan two hours later, in a single column format called Jake's Resume. Our checker scores the left one 20 out of 100 and the right one 81. And here's the important part: there is nothing on the right that Rohan didn't actually do. We didn't add a single fake skill. We just dug out what was already true.

**Slide: One promise, one warning**

One promise and one warning. The promise: every line on your new resume will be true and will come from your own answers. The warning: this agent will question you. If you claim a skill you can't explain, it will take it off. And honestly, that's the point. It's protecting you from the interview question you can't answer. Here's our route for today: we interview, we tailor, we check it like an ATS, we export a clean PDF, and then you reuse the agent for every job after today. The times on the clock rail on the right tell you where we are.

**Slide: When I say “AI agent” and “training”, what do you picture?**

Before we build anything, two words that get oversold a lot. When I say AI agent and training, what do you picture? Type it. [read a few: robots, coding, neural networks] Fair! Here's what they mean today. [click] An agent is just an AI with standing instructions, reference files and a fixed workflow it follows every time. Interview you, rewrite, check, report. We build it inside a Claude Project. It is not a robot that goes and applies to jobs for you. And training: nobody here is fine tuning a model. You train this agent the way you'd train a new teammate. Written rules, good and bad examples, and corrections that you save back into its instructions. I'm saying this plainly because most workshops oversell it.


## 11:08 · ATS

**Slide: Your first reader is software**

Block two. Let's meet your first reader: the software.

**Slide: Your application got rejected. Who most likely rejected it?**

Vote in the chat. Your application got rejected. Who most likely rejected it? A, a robot. B, a search. C, a knockout question. [wait for votes] Lots of A's. That's the story everyone hears. [click] But most of the time it's B or C. An ATS like Workday, Greenhouse, Lever or Taleo does three main jobs. It stores applications, it parses your file into fields like name, education and skills, and it lets recruiters search and filter. So it's usually not a robot rejecting you. It's a recruiter typing Python AND SQL, and your resume not showing up. Which raises the obvious question: what if the parser can't even read your file?

**Slide: What the parser actually sees**

Here's the live demo. On the left, Rohan's PDF. On the right, I've run the exact same text extraction a parser does, using a library called pdfplumber. This is real output, not a mock up. [click Run] Look at this. The two columns got mixed. The skills from the right sidebar are now stuck in the middle of his education line: ABC Institute of Technology, Pune, HTML CSS five stars. His internship bullet now says Learned Docker and GitHub, Machine Learning, four stars. The icons for phone and email became odd symbols. And there's no Experience heading, because he wrote Internship. If the parser can't read it, the recruiter's search can't find it. You can do this test yourself right now: open your PDF, Ctrl A, Ctrl C, paste into Notepad.

**Slide: Myth or fact? Vote, then flip**

Lightning round! I'll read a claim, you type M for myth or F for fact, then I flip it. Claim one: 75 percent of resumes are rejected by the ATS. [votes, flip] Myth. Nobody has ever produced the study behind that number. Claim two: hide keywords in white text. [flip] Myth. Parsers extract all the text, so the recruiter sees a pile of keywords. It looks dishonest. Claim three: one resume for everything. [flip] Myth. A data analyst job searches SQL and Power BI. A backend job searches REST APIs and Node. Same you, different words in front. Claim four: two column templates can scramble your resume. [flip] Fact, you just saw it. Claim five: star ratings show how good you are. [flip] Myth. And honestly, who decides you're four stars in Java? Claim six: using the JD's exact words for skills you really have. [flip] Fact. Translate, don't invent.

**Slide: So how do you honestly beat an ATS?**

So the honest way to beat an ATS is boring, and it's powerful. A readable format. The right words. And proof next to every claim. That's it. No tricks. And the agent we're about to build does all three, without ever inventing anything about you.


## 11:20 · Build

**Slide: Fifteen minutes to your own agent**

Block three. In fifteen minutes, you'll have your own agent.

**Slide: If you paste “fix my resume” into ChatGPT, what's missing that a good senior would have?**

Think about this one. If you paste fix my resume into ChatGPT, what's missing, compared to a good senior who's helping you? Type one thing. [read answers: it doesn't know me, it makes stuff up, it doesn't know the job] Great answers. [click] A good senior has rules, like never lie. They have context, your resume and the job. They have a process: they ask you questions before writing anything. And they remember what you told them last time. [click] So here's the question. What if we gave the AI exactly those four things? That's literally what an agent is.

**Slide: An agent is four parts. Switch them off and watch.**

This is our Agent Lab. On the left, the four parts: instructions, knowledge, workflow and learned rules. On the right, what the agent says. Let's start with the Kubernetes message. With all four on, it asks Rohan for proof. Now watch. I switch off instructions. [click Instructions] It happily adds Kubernetes, and it even invents AWS and Microservices. That's a chatbot, not an agent. Switch it back on, switch off knowledge, and now it says I don't have your resume yet. Try the third message: rewrite my library bullet. Switch off learned rules, and the word leveraged comes back. Every part does a job. Remove one, and you can see exactly what breaks.

**Slide: Build it: 6 clicks**

Okay, let's build. Open claude.ai. On the left, click Projects, then New Project. Name it Resume Agent. A Project is like a room where Claude always remembers your rules and your files. On the free plan you can make up to five. [screen share each click; co host pastes P0 in the chat] Before that, one setting: Settings, Capabilities, switch on Code execution and file creation. That's what lets Claude read your PDF properly. Now click Set project instructions, and paste the long prompt our co host just shared. That's P0, the brain of your agent. Then in the project files, click plus and add three things: your resume PDF, the job description as a text file, and the Rules pack file. And finally, start a new chat inside the Project and type start.

**Slide: P0, the brain: four lines matter most**

Let me read you the important bits of P0. Rule one: never invent facts, numbers, tools, employers, dates or results. If it doesn't know a number, it has to ask you. Rule two: if the job wants a skill you don't have, it does not add it. It goes on a gap checklist instead. Rule three, the stuffing rule: every skill in your skills section has to be proven in a bullet, or you have to be able to explain it in two sentences. Then the workflow: seven modes, interview, tailor, stuff check, ATS check, report, export and learn. And at the bottom, what to do when you type start. Quick check now: type start in a new chat inside your project. If your agent replies with a short plan and its first question, give me a thumbs up in the chat. [wait for about 80 percent thumbs] Common snags: if the PDF isn't reading, switch on code execution, or paste your resume as text. And if the agent ignores the rules, you probably opened a normal chat instead of one inside the project.

**Slide: The whole build, once, in under 2 minutes**

If you got lost at any step, here's the entire build in under two minutes: the settings switch, the new project, pasting P0, adding the three files, typing start, the first interview questions, the Kubernetes moment, the tailor table and the score going from 20 to 81. The link is in the take home kit, so you can rewatch it later at your own pace.


## 11:35 · Interview

**Slide: The best lines aren't written. They're dug out.**

Block four, and this is my favourite part. Here's the secret of good resumes: the best lines aren't written, they're dug out. Most of you have done more than your resume says. You just never counted it.

**Slide: Why would an agent that asks you questions beat one that just writes for you?**

Here's a question for you. Why would an agent that asks you questions beat one that just writes for you? [answers] [click] Because you hold the facts. The AI doesn't know you added an index to make search faster. Socrates, two and a half thousand years ago, never lectured. He just kept asking questions until people discovered what they already knew. That's exactly what we told our agent to do. [click] And think about this: what happens in a real interview if a line on your resume came from the AI and not from you? [let them answer] Right. You get asked about it, and you freeze.

**Slide: The question ladder it climbs for every project**

This is the question ladder. For every project, the agent climbs it. [click] First: what did you build, versus your teammates? [click] Scale: how many users, records, endpoints, people? [click] The problem: what broke, and how did you fix it? Interviewers love this one. [click] Hidden tools: what did you use that isn't even on your resume? [click] And the outcome: who used it, what improved, what did you learn. On the right is prompt P1, which tells the agent to do exactly this, one project at a time, and to mark any number you haven't confirmed.

**Slide: Watch it work on Rohan's library app**

Let me show you on Rohan. Here's what his resume said: made a library management system, has login, add books, search books. [click] Paste P1, and see what it asks: how many records or users did it handle? What did you build personally versus your teammates? What broke, and how did you fix it? [click] And I'll answer honestly, even with small numbers: around 500 books, three of us, I did the backend and login, search was slow so I added an index, I wrote six Flask routes. [click] Look at the line it drafted. Built six REST API routes in Flask, including login and search, for a three person app storing 500 plus book records. Small project, honest numbers, but now it sounds like engineering.

**Slide: Game: spot the invented bullet**

Let's play a game. Rohan's agent drafted three bullets, and one of them has something Rohan never said. Vote one, two or three in the chat. [wait for votes, then click any bullet to reveal] It's number two. Rohan's real answer was: linear regression baseline gave R squared 0.35, my random forest got 0.52. Ninety four percent accuracy, and cutting teacher grading time by forty percent? Completely made up. And it sounds great, right? That's exactly why it's dangerous. [click] So if your agent ever writes a number you didn't give it, reply: Rule one, never invent, remove it or ask me. And later we'll save that as a permanent rule.

**Slide: What if you bluff?**

And what if you bluff? Rohan's skills say Kubernetes, two stars. So the agent asks: what did you run on it? [click] And Rohan, to his credit, says: honestly, I only watched one video. [click] Watch what it does. It removes Kubernetes and puts it on his gap checklist instead. [click] That's your interview protection. If the agent asks about something you didn't really do, just say so. Better the agent catches it today than an interviewer next month.

**Slide: Your turn: answer at least 5 questions**

Your turn. You have twelve minutes. Paste P1 into your project chat and answer at least five questions. If you don't know a number, say about, or say you don't know. The agent is told never to make numbers up. [click Start; walk the chat; read out one great student answer, with permission, to energise the room]


## 11:55 · Break

**Slide: (divider)**

Five minute break. Anyone stuck, type stuck in the chat and our co host will reach you. [Start the timer]


## 12:00 · Tailor

**Slide: Same you, different job. What should change on your resume, and what must never change?**

Welcome back! Block five. Here's the question: same you, different job. What should change on your resume, and what must never change? Type it. [answers] [click] The order changes, and the words in front change. The facts never change. Tailoring is translation, not invention. Now paste P2. The agent first breaks the job description into must haves, nice to haves and hidden keywords, then rewrites your resume using only facts from your interview.

**Slide: P2 breaks the JD into evidence**

Here's the requirement table it produces for the sample JD. Every requirement, whether it's a must have, Rohan's evidence, and the status. [click] Notice REST APIs is a must have. Rohan built an API, but he wrote backend. The agent changed it to built six REST API routes in Flask. That's not lying. That's translating your work into the recruiter's search words. And look at the bottom: LLM API, CI CD and cloud are missing, so the agent did not add them. They go to the gap checklist.

**Slide: P3, the stuffing check: who just lost a skill?**

Now prompt P3, the stuffing check. Every skill in your skills section must appear in at least one bullet, or you must be able to explain it in two sentences. If not, it's gone. Watch Rohan's list. [click] Kubernetes, gone, one video. [click] Blockchain, gone. [click] Deep Learning, [click] TensorFlow, no project uses them. [click] MS Office, [click] Teamwork, [click] Leadership. Soft skills don't belong in a list; show teamwork inside a bullet instead. [click] So, who just lost a skill? Type it in the chat. Don't feel bad. You just saved yourself from an awkward interview question.


## 12:15 · Check

**Slide: A tool says your resume scores 81/100. What does that 81 actually mean?**

Block six. A tool says your resume scores 81 out of 100. What does that 81 actually mean? [answers: 81 percent chance, I pass] [click] Honestly? It's an estimate from one set of rules. Every company's ATS is set up differently, and no tool can promise you'll pass. What it's great at is showing you gaps. Let's look at how the score is made, so it stops being magic.

**Slide: How the score is made: show the math**

Here's the math. Paste P4, and it does three things: it parses your text the way a system would and shows what it can't read, it scores keyword coverage against the job, and it lists format problems. The score is simple. Must haves found, divided by all must haves, times seventy, plus nice to haves found, divided by all nice to haves, times thirty. [click Run] Rohan after: four of four must haves, four of eleven nice to haves. Seventy plus 10.9 is 81. And here's the catch: a keyword only counts if it appears in a bullet with context. If Python is only in your skills list, that's weak. Important: this is our agent's estimate. If you see Docker missing and Docker is a must have, that's either a resume fix, because you've used it, or a learning task, because you haven't.

**Slide: P5: missing isn't a wording task. It's a learning task.**

Now prompt P5 gives you your match report and gap checklist. Look at Rohan's. LLM API is missing. The fix isn't to write LLM on his resume. The fix is to add a small AI feature to his library app, maybe a summarize this book button using the Claude or Gemini API, and then write that bullet honestly. Tests and CI: write pytest tests for his six routes and run them with GitHub Actions. Cloud: deploy it on a free tier. P5 also gives you three to five interview stories in STAR format, built only from your answers, and a two line answer to tell me about yourself. Screenshot it. This is your study plan for the next month.


## 12:30 · Export

**Slide: Why do so many software students use the same plain template?**

Block seven. Why do so many software students use the same plain template? [answers] [click] Because parsers love it, and recruiters can scan it. It's called Jake's Resume. One column, standard headings, clean text. It's free on Overleaf. Open Overleaf, search Jake's Resume in templates, and click Open as Template.

**Slide: Overleaf in 5 steps, no LaTeX knowledge needed**

Paste P6 into your agent. It gives you the LaTeX for your sections. In Overleaf, replace the content between begin document and end document, click Recompile, and download the PDF. If you see a red error, copy the error message back to your agent and say fix this. Most errors are a missing backslash before a percent or an ampersand sign. Fun fact: when we tested this kit, the sample file itself had a perhaps a missing item error, a list with nothing inside it. The fix took one line. Final check: open the downloaded PDF, Ctrl A, Ctrl C, paste in Notepad. Text should come out in order. That's your parse test.


## 12:45 · Backup

**Slide: Claude hits its limit in the middle of your application. Is your agent dead?**

Block eight. Claude hits its limit right in the middle of your application. Is your agent dead? [answers] [click] No! The method matters more than the tool. Our prompts work in ChatGPT, Gemini or any free AI. Paste P0 as your first message, the Rules pack as the second, and say remember these rules for this chat. One difference: without a Project, the AI forgets between chats, so keep P0, the Rules pack and your interview answers in one Google Doc.

**Slide: Backup two: a 60 line ATS checker, no AI at all**

Backup two, for the coders: a sixty line Python ATS checker. It reads your PDF, pulls the job's keywords, and gives you a match score. No AI needed. Here's the heart of it. A word boundary search for every skill and its aliases. And the key idea: a skill only counts as proven if it appears in a bullet. If it's only listed, it's weak. You can run it in Google Colab with nothing to install. And you train it the same way you train the agent: you edit its knowledge, the skills file, not its code. It's also inside our Agent Lab, ported to JavaScript, giving exactly the same output.


## 12:52 · Train

**Slide: How do you train an AI without writing a single line of code?**

Last block. How do you train an AI without writing a single line of code? [answers] [click] The same way you'd train a teammate. Every time the agent writes a line you don't like, don't just fix it. Tell it why, and then ask it to update its rules with P8. Next time, it won't repeat that mistake. That's what makes this an agent and not a one time chat.

**Slide: The loop: use · notice · save · re test**

Here's the loop you repeat after every application. Use it on a new job with P7. Notice anything you had to fix by hand. Save it as a rule with P8. And re test on a job you already did. Here's an example. Mode learn: you keep using leveraged, I hate it. The agent turns that into a general rule, and gives you the updated my learned rules section. You replace the Rules pack file in your project, and from then on, every new chat follows it.

**Slide: Take it further, and turn today into a resume line**

And if you want to go further, here are upgrades from easy to advanced. Add your best and worst bullets as examples. Keep an application log and ask which version got callbacks. Add a cover letter mode, a mock interview mode, or package the whole thing as a Claude Skill so it works in any chat. And the advanced one: build your own app with an LLM API, using P0 as the system prompt. Here's the point I love: that last upgrade turns this workshop itself into a resume bullet. Built a resume tailoring tool using an LLM API and a Python keyword matcher. And it closes the exact gap Rohan had.

**Slide: Your homework, and your toolkit**

Your homework: run the agent on two more job descriptions this week. You'll see tailoring takes fifteen minutes instead of two hours. Every time you fix something by hand, save it with P8. Work on one item from your gap checklist. And please fill the one minute feedback form in the chat. Share your before and after on LinkedIn and tag KlarSkill; we'll repost the best ones.


## 12:56 · Q&A

**Slide: Q&A: the hot seat**

Okay, the hot seat! These are the twelve questions students ask most. Shout a number from one to twelve, or I'll draw one at random. But here's the rule: before I answer, I ask you one question back, and the room answers first. Then I reveal my answer. Press D to draw, N to move from the question, to my question back, to the answer. [Draw 3 or 4 cards, depending on time; the full bank with answers is in QA_HOT_SEAT.md]

**Slide: Stuck? Troubleshooting**

Backup slide for the most common problems. Leave it up while the co host helps anyone who's stuck.

**Slide: Thank you, and all the best for your applications!**

Thank you so much for spending your Sunday morning with us. You came in with a resume, and you're leaving with a tool. Scan any of these to follow KlarSkill: our website, klarskill dot club, our Instagram, and our LinkedIn. Tag us when you post your before and after. And all the best for your applications!

