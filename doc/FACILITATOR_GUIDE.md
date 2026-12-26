# Facilitator guide

For Preethi and the co host. Workshop: **Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS** · Sunday 27 December 2026, 11:00 AM to 1:00 PM IST · live online (Zoom or Google Meet).

Everything here comes from the KlarSkill teaching kit (`source/` holds the original PDF), turned into a run sheet you can follow live.

## The teaching method: Socratic, every block

Every block opens on a yellow **question slide** before anything is explained. The pattern is always the same:

1. **Ask.** Read the question. Students answer in the chat (a number, a vote, one line).
2. **Wait.** Give it 15 to 20 seconds. Read three answers aloud, by name if they're happy with that.
3. **Ask deeper** (the `↳ asking deeper` line). Push on the most common answer.
4. **Reveal** (next click), and connect it to what they said.

The interactive pieces carry the same idea: the 7 second test, myth or fact cards, spot the invented bullet, the Agent Lab switches ("predict first, then toggle"), and the hot seat Q&A, where Preethi always asks one question back before answering.

## Run sheet (120 minutes)

The clock rail on the right of the deck shows these times. Blocks 3 to 7 are the hands on core: 75 of the 120 minutes, and every block ends with students holding something.

| IST | Min | Block | Preethi does | Interactive moment | Students leave with |
| --- | --- | --- | --- | --- | --- |
| 11:00 | 8 | 1 · Hook | 7 seconds, before and after, the two honest words | Chat poll · 7 second test | A reason to stay |
| 11:08 | 12 | 2 · How an ATS reads you | Live parse demo, myths | Vote A/B/C · myth or fact flips | Knowing what breaks parsing |
| 11:20 | 15 | 3 · Build the agent | Project, P0, files, `start` | Agent Lab tab 1 · thumbs up check · build video | A working agent |
| 11:35 | 20 | 4 · Socratic interview | Question ladder, demo on Rohan | Spot the invented bullet · 12 min timer | 5 to 10 real, quantified facts |
| 11:55 | 5 | Break | Co host helps anyone stuck | 5 min timer | Everyone at the same step |
| 12:00 | 15 | 5 · Tailor to the JD | P2 table, P3 stuffing check | "Who just lost a skill?" | A tailored draft |
| 12:15 | 15 | 6 · ATS check + report | P4 score math, P5 gaps | Run the real checker (R) | ATS report + gap checklist |
| 12:30 | 15 | 7 · Export in Jake's Resume | Overleaf, P6, copy paste test | | Final single column PDF |
| 12:45 | 7 | 8 · Without Claude | Other AIs, Python checker | Agent Lab tab 3 | A backup method |
| 12:52 | 8 | 9 · Train it + wrap | LEARN loop, upgrades, homework, hot seat | Hot seat Q&A | A plan to reuse it |

**If running late:** cut Block 8 to a 2 minute show and share (send the notebook link) and move Overleaf to "homework with the prompt." **Never cut Blocks 4 to 6**: they are the product. The hot seat can shrink to two cards; the rest of the bank is in [`QA_HOT_SEAT.md`](QA_HOT_SEAT.md).

## Before the workshop

### Message to registered students (send Thursday 24 Dec and again Saturday 26 Dec)

> Hi! You're registered for **Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS** (Sun 27 Dec, 11 AM to 1 PM IST). Please have these ready before you join:
>
> 1. Your current resume as a PDF (any format, even a rough one).
> 2. One real job description you would genuinely apply to. Copy the full text into a note.
> 3. A free Claude account at claude.ai (sign up with Google, takes 1 minute).
> 4. A free Overleaf account at overleaf.com.
> 5. Optional, if you code: a Google account for Colab.
> 6. A laptop, not a phone. You'll be copying prompts and editing files.
>
> Before the session, write down 3 things you built or did that you're proud of, even small ones. We'll turn them into resume lines live.
>
> Privacy tip: you can remove your phone number and address from the resume you upload. We'll add them back at the end.
>
> See you Sunday! Team KlarSkill

A student who arrives without a resume and a JD loses half the value, so send it twice.

### Trainer checklist (day before)

- [ ] Free Claude account logged in, with the demo Project already built and a second empty one ready for the live build
- [ ] Settings › Capabilities: **Code execution and file creation** switched on
- [ ] `kit/resume-agent-kit/samples/` files on the desktop: `rohan_before.pdf`, `nimbus_jd.txt`, `rules_pack.md`
- [ ] Overleaf: Jake's Resume template opened once and copied to your account
- [ ] Colab notebook (`ats_checker/colab.ipynb`) run once end to end
- [ ] Deck open: `npx serve .` then `http://localhost:3000/slides/` (the Agent Lab and video load inside it)
- [ ] Prompt library (`kit/resume-agent-kit/prompts/`) open in a second window for copy paste
- [ ] One backup AI (ChatGPT or Gemini free) logged in, in case Claude hits a usage limit mid demo
- [ ] Co host assigned to the chat box: pastes prompts, answers setup questions, tracks who is stuck
- [ ] Registration list with a column for "finished ATS report" to track completion

## The co host's cue sheet

| When | Co host pastes in the chat |
| --- | --- |
| 11:20, Block 3 starts | P0 (whole block) and `rules_pack.md` |
| "Thumbs up if your agent replied" | Watches for 80% thumbs; DMs everyone else |
| 11:35 | P1 |
| 12:00 | P2, then P3 |
| 12:15 | P4, then P5 |
| 12:30 | P6 and the Overleaf link |
| 12:45 | Colab notebook link |
| 12:58 | Take home message (below) and the feedback form |

### Common snags

| Problem | Fix |
| --- | --- |
| Agent ignores the instructions | The chat was started outside the Project. Start a new chat from inside it. |
| Agent can't read the PDF | Switch on Code execution and file creation, or paste the resume as text. |
| Agent invents a number | Reply "Rule 1: never invent. Remove it or ask me." Then save it with P8. |
| Usage limit reached | Continue in another AI with P0 (Block 8, option A). |
| Overleaf shows 2 pages | Ask the agent to cut the least JD relevant bullets. |
| Student has no resume at all | Run P1 with "I don't have a resume; interview me from zero." |

### Take home message (paste at 12:58)

> Thanks for joining! Your toolkit:
>
> 1. Prompts P0 to P9, the Rules pack and the Python checker: [repo link]
> 2. Homework: run P7 on 2 more job descriptions this week.
> 3. Every time you fix something by hand, save it with P8. That's how your agent learns.
> 4. Work on one item from your gap checklist this week.
> 5. Post your before/after and tag KlarSkill. Feedback form (1 minute): [form link]
>
> Follow us: klarskill.club · instagram.com/klarskill · linkedin.com/company/klarskill

## Two corrections to the original kit (found while testing)

1. **The "after" LaTeX did not compile.** In the kit's Achievements section, `\resumeItemListStart` sits directly inside `\resumeSubHeadingListStart` with no `\item`, which raises *"Something's wrong, perhaps a missing \item."* Fixed in `kit/resume-agent-kit/samples/rohan_after.tex` with a plain itemize list. It now compiles to one page. Worth mentioning in Block 7: even the trainer's file needed "fix this."
2. **`\input{glyphtounicode}` only works in pdfLaTeX.** Overleaf's default is fine. The kit's copy guards it with `\ifdefined\pdfgentounicode` so it also compiles in XeLaTeX and Tectonic.

Everything else checked out: the checker scores the before file **20/100** (1 of 4 must haves, 1 of 11 nice to haves) and the after file **81/100** (4 of 4, 4 of 11), exactly as the kit says. The "before" PDF also gets flagged for icon characters, a missing LinkedIn and no Experience heading. One extra finding for the Overleaf block: the checker flags `ﬀ` in the compiled after PDF. It's a typographic ligature from "difficulty", harmless here, and a nice example of why the copy paste test matters.

## Open items for the organiser

- [ ] Add the public repo link and the feedback form link to the take home message.
- [ ] Optional: record the real build in your own Claude account (see [`RECORDING.md`](RECORDING.md)); the deck plays the mockup until then.
