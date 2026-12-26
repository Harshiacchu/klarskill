# The build video

`video/agent-build-mockup.mp4` (1:48, 1920×1080, H.264) shows the whole agent build once, so a student who got lost can catch up. It plays on the "The whole build, once" slide in Block 3, and goes in the take home kit.

## What it shows

| Starts at about | Step | Caption |
| --- | --- | --- |
| 0:00 | Intro card | How we build the Resume Agent |
| 0:05 | 1 · Settings | Switch on Code execution and file creation |
| 0:13 | 2 · New project | Projects › New project › Resume Agent |
| 0:22 | 3 · The brain | Paste P0; rules 1 to 3 and the 7 modes highlighted |
| 0:34 | 4 · Knowledge | rohan_before.pdf, nimbus_jd.txt, rules_pack.md |
| 0:40 | 5 · Test it | `start` → the 4 line plan and first question |
| 0:49 | 6 · Socratic interview | P1, the three questions, Rohan's honest answer, the drafted bullets |
| 1:08 | 7 · Interview protection | Kubernetes: "I only watched one video" → removed |
| 1:19 | 8 · Tailor | P2 requirement table, Missing skills not added |
| 1:27 | 9 · ATS check | P4, the score counts up from 20 to 81 with the math |
| 1:37 | 10 · Train it | P8, "leveraged" becomes a learned rule |
| 1:45 | Outro | agent = instructions + knowledge + workflow + learned rules, KlarSkill links |

## How it was made

It's a **scripted mockup**, and it says so on screen (the MOCKUP badge and the intro card). `video/recorder/mock.html` is a neutral "AI chat" page that plays the build by itself: a fake cursor clicks, text types and streams, captions explain each step. The P0 text is loaded live from `kit/resume-agent-kit/prompts/`, and the conversation uses the kit's own sample answers and the checker's real 20 → 81 scores.

`video/recorder/record.mjs` opens that page in **Brave** (headless, through Playwright) and captures it frame by frame with the DevTools screencast, then ffmpeg encodes the MP4. Captured this way the text stays sharp, unlike a lossy screen recording.

### Re record it (after changing the script)

```bash
cd klarskill
npm install                     # Playwright, once
python3 -m http.server 8642     # in another terminal
npm run record                  # → video/agent-build-mockup.mp4 and video/poster.png
```

Needs Brave and ffmpeg (`brew install ffmpeg`). Set `BROWSER=/path/to/chrome` to use another Chromium browser.

You can also play the mockup live in a browser: open `http://localhost:8642/video/recorder/mock.html` and press **Play the build**.

## Why it isn't a recording of a real Claude or ChatGPT session

Recording the real thing means logging in to a personal Claude or ChatGPT account and sending messages from it. An automated script shouldn't do that on someone's behalf. The mockup follows the same clicks and the same prompts, so it teaches the same steps. If you'd like the real version too, it takes about 10 minutes:

### Record the real build yourself (Brave + your own Claude account)

1. Open Brave, log in to claude.ai, and make the window 1920×1080 (or full screen). Close other tabs and hide your bookmarks bar.
2. Put `rohan_before.pdf`, `nimbus_jd.txt` and `rules_pack.md` on the desktop. Use the fictional Rohan files, never a real student's resume.
3. Press **Cmd + Shift + 5** › Record Selected Portion › select the Brave window › Options › Microphone if you want to narrate.
4. Follow the 10 steps in the table above, pasting the prompts from `kit/resume-agent-kit/prompts/`. For the interview answers, use the sample answers in `doc/SCRIPT.md` (Block 4).
5. Stop with the stop button in the menu bar. Trim the start and end in QuickTime (**Cmd + T**).
6. Save it as `video/agent-build-real.mp4`, then point the `<video src>` on the Block 3 slide at it.

Real answers from Claude will differ in wording from the mockup. That's fine, and it makes a good teaching point: the rules hold even when the words change.
