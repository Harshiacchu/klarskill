# Q&A: the hot seat

> Cards 1 to 12 are generated from `slides/hotseat-data.js` by `tools/build_docs.py`. The curveballs at the end live in `doc/qa_curveballs.md`.

## How it runs (about 4 minutes in Block 9, longer if time allows)

1. On the hot seat slide, the room shouts a number from 1 to 12, or Preethi presses **D** to draw a random card.
2. Press **N**: Preethi **asks one question back** (the Socratic step). The room answers in the chat first. Read two or three answers aloud.
3. Press **N** again: reveal the answer, and connect it to what the students said.
4. Used cards are crossed out on the grid, so nobody gets the same question twice.

Why it works: students hear their own reasoning confirmed (or gently corrected) before the answer arrives, so the answer sticks. It also keeps a quiet online room talking.

## The 12 cards

### 1. “Is it okay to use AI for my resume? Will companies know?”

**Preethi asks back:** If an interviewer pointed at any line on your resume, could you talk about it for two minutes? Then whose line is it?

**Answer:** Using AI as an editor is fine. The problem is AI invented content: generic lines and fake skills that fall apart in an interview. Our agent only uses your own answers, so every line is yours.

### 2. “Will this guarantee I clear the ATS?”

**Preethi asks back:** Earlier we voted on who rejects you: a robot, a search, or a knockout question. Which of those can a resume actually control?

**Answer:** No one can honestly promise that. Each company sets up its system differently, and many rejections come from knockout questions or a recruiter's filters. What we can do is make sure your resume is readable and shows the right proof.

### 3. “What score should I aim for?”

**Preethi asks back:** If you hit 100 by pasting every keyword into your skills list, would you be a better candidate, or just a riskier interview?

**Answer:** Treat our score as a checklist, not an exam. Aim for every must have to be proven. If a must have is missing, that's a learning task, not a wording task.

### 4. “I have no internship. What do I put under Experience?”

**Preethi asks back:** Think of a time someone depended on you to deliver something: a club, a freelance job, a fest, teaching juniors. Was that work?

**Answer:** Skip the section, or use it for real roles like freelancing, a club tech lead, or a teaching assistant job. Put Projects right after Education and make them strong.

### 5. “My projects are small college projects.”

**Preethi asks back:** Which sounds bigger to you: “a big library management system” or “500 books, 6 API routes, the backend was mine”?

**Answer:** Small is fine; vague is the problem. A 500 record library app with 6 API routes you built yourself is a real line. Let the agent dig out the details.

### 6. “Should I put my CGPA?”

**Preethi asks back:** What does the job description say about cutoffs? And if your CGPA isn't on the page, what will the recruiter look at instead?

**Answer:** If it's above about 7.5, yes. If not, you can leave it out unless the application asks; some companies have cutoffs, so check the JD.

### 7. “Do I need a photo? My college format has one.”

**Preethi asks back:** What does a photo tell a recruiter about how well you write code?

**Answer:** For most tech jobs in India and abroad, no. Some government or specific formats ask for one; follow those when required. For company applications, use the clean version.

### 8. “Can I use Canva templates?”

**Preethi asks back:** How could you check, in ten seconds and without any tool, whether a parser can read your Canva resume?

**Answer:** Many are two column with icons, which parsers struggle with. If you use one, do the copy paste test. Jake's format is the safe choice.

### 9. “How many resumes should I have?”

**Preethi asks back:** Same you, different job: what changes on the page, and what never changes?

**Answer:** One master resume with everything, plus a tailored one for each role type. The agent makes the tailored one in 15 minutes.

### 10. “What if I don't know LaTeX?”

**Preethi asks back:** Count the steps you actually did in Overleaf today. How many of them needed you to understand LaTeX?

**Answer:** You don't need to. The agent writes it and fixes errors. You only replace one block and click Recompile.

### 11. “Is it safe to upload my resume to an AI?”

**Preethi asks back:** To write a strong bullet about your library app, does the agent need your phone number and home address?

**Answer:** Remove your phone number and address before uploading if you prefer; add them back in Overleaf at the end.

### 12. “Can I use this for non tech roles?”

**Preethi asks back:** Look back at today's nine blocks. Which ones were really about tech, and which were about evidence?

**Answer:** Yes. Change the JD and the role profile. The interview and ATS steps work the same for marketing, finance or design.

## Curveballs (the questions that aren't on the cards)

These come up in almost every batch. Same Socratic pattern: ask back first, then answer.

### “Can't recruiters just detect AI writing?”

**Preethi asks back:** What usually gives AI writing away: the grammar, or lines like “spearheaded synergistic solutions” with no numbers behind them?

**Answer:** Detectors are unreliable, but recruiters are very good at spotting empty lines. Generic buzzwords and suspiciously perfect metrics are the giveaway. A bullet built from your own answer (“6 Flask routes, 500+ records, I added the index”) reads like a person because it came from one.

### “Everyone else inflates their resume. Why shouldn't I?”

**Preethi asks back:** What happens in the technical round when the interviewer picks the one skill you inflated?

**Answer:** Inflation gets you an interview you then fail, and it can follow you into background checks. The agent's job is to make true things sound as strong as they really are, which is usually much stronger than students think.

### “The JD lists 15 skills. I have 6. Should I even apply?”

**Preethi asks back:** If you look at the JD's own headings, how many of those 15 are under “must have” and how many under “nice to have”?

**Answer:** Job descriptions are wish lists. If you've proven most of the must haves, apply. The nice to haves go on your gap checklist, and one of them becomes your project for the next two weeks.

### “Is a Claude Project the same as training or fine tuning a model?”

**Preethi asks back:** When we fixed “leveraged” today, did the model change, or did the instructions it reads change?

**Answer:** The instructions changed. The model is exactly the same for everyone; your Project gives it standing rules, files and learned rules every time. That's why we say you train it like a teammate, not like a neural network.

### “Why not just pay for Jobscan or a resume builder?”

**Preethi asks back:** Which of those tools interviews you to find facts that aren't on your resume yet?

**Answer:** Scanners are fine for a second opinion, and our Python checker shows you how they work inside. But no scanner can dig out the 500 books or the index you added. The interview is the part that changes your resume; the score just measures it.

### “Will my agent remember me next month?”

**Preethi asks back:** Where does the agent's memory actually live: in the chat, or in the Project's files?

**Answer:** In the Project. Your instructions, the Rules pack (with your learned rules) and your files stay there. Long chats get forgotten, so start a fresh chat for each new job and let the Project carry the memory.
