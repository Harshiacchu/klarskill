# Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS

<img src="assets/brand/klarskill-logo-on-light.png" alt="KlarSkill" height="40" />

A complete, tested kit for a 2 hour live KlarSkill workshop. In two hours every student sets up a free, reusable resume agent, runs it on their own resume and one real job description, and leaves with a tailored resume, an ATS report and a gap checklist.

**Live site:** [klarskill-bice.vercel.app](https://klarskill-bice.vercel.app) · [slides](https://klarskill-bice.vercel.app/slides/) · [Agent Lab](https://klarskill-bice.vercel.app/agent-lab/)
**Speaker:** Preethi
**When:** Sunday 27 December 2026, 11:00 AM to 1:00 PM IST, live online
**Audience:** college students and freshers. No coding needed for the main track.
**Built from:** the KlarSkill workshop teaching kit by Harshitha Seetharaman ([`source/`](source/KlarSkill_workshop_teaching_kit.pdf))
**KlarSkill:** [klarskill.club](https://klarskill.club) · [Instagram](https://www.instagram.com/klarskill) · [LinkedIn](https://www.linkedin.com/company/klarskill/)

## What's in here

| Folder / file | What it is |
| --- | --- |
| [`slides/`](slides/) | The reveal.js deck: 44 slides across the kit's 9 blocks plus a break and Q&A. Same format and design system as *Follow the Data*, retuned to KlarSkill blue, with a **clock rail** on the right showing each block's IST start time. Full speaker notes on every slide. |
| [`agent-lab/`](agent-lab/) | **Creative piece: the Agent Lab.** (1) Switch the agent's four parts on and off and watch its answer change. (2) Step through the whole workflow on Rohan, answering his interview yourself (honest, vague or bluff). (3) A live ATS checker, a line by line JavaScript port of the Python one, with identical output. |
| [`video/`](video/) | `agent-build-mockup.mp4`: the whole agent build in 1:48, recorded frame by frame in Brave. Plays inside the deck. [How it was made](doc/RECORDING.md) |
| [`kit/resume-agent-kit/`](kit/resume-agent-kit/) | What students take home: prompts P0 to P9, the Rules pack, Rohan's sample files (two column PDF, Jake's format `.tex` and PDF, the JD) and the no AI Python ATS checker with tests and a Colab notebook. |
| [`doc/`](doc/) | [`SCRIPT.md`](doc/SCRIPT.md) (everything Preethi says, generated from the speaker notes) · [`FACILITATOR_GUIDE.md`](doc/FACILITATOR_GUIDE.md) (run sheet, co host cues, student messages, checklists) · [`QA_HOT_SEAT.md`](doc/QA_HOT_SEAT.md) · [`RECORDING.md`](doc/RECORDING.md) · [`SOCIAL_POST.md`](doc/SOCIAL_POST.md) |
| [`tests/`](tests/) | Python checker tests, Python ↔ JavaScript parity, link check, and a browser end to end suite. |
| [`tools/`](tools/) | Regenerate the Lab's data from the kit, and the script and Q&A docs from the deck. |

## The teaching method: Socratic, all the way through

The workshop never explains first. Every block opens on a **question slide**: the room answers in the chat, Preethi asks one question deeper, and only then does the answer appear. The interactive pieces follow the same rule:

- **The 7 second test:** Rohan's resume is shown for 7 seconds, then blurred. "What job is he applying for?"
- **Myth or fact:** six flip cards; the room votes before each flip.
- **Spot the invented bullet:** three bullets, one with a number Rohan never said.
- **Agent Lab:** "Predict first: switch off Instructions. What will a plain chatbot do?"
- **The hot seat (Q&A):** draw one of 12 question cards; Preethi asks a question back, the room answers, then she reveals the answer. Plus six curveballs in the doc.

The agent itself is Socratic too: its INTERVIEW mode asks before it writes, and removes any skill you can't explain.

## Run sheet

| IST | Block | Students leave with |
| --- | --- | --- |
| 11:00 | 1 · Hook | A reason to stay |
| 11:08 | 2 · How an ATS reads you | Knowing what breaks parsing |
| 11:20 | 3 · Build the agent | A working agent |
| 11:35 | 4 · Socratic interview | 5 to 10 real, quantified facts |
| 11:55 | Break | Everyone at the same step |
| 12:00 | 5 · Tailor to the JD | A tailored draft |
| 12:15 | 6 · ATS check + match report | ATS report + gap checklist |
| 12:30 | 7 · Export in Jake's Resume | Final single column PDF |
| 12:45 | 8 · Without Claude | A backup method |
| 12:52 | 9 · Train it + wrap, hot seat Q&A | A plan to reuse it |

## Running it

Everything is static. Serve the folder so the deck can embed the Lab and the video:

```bash
cd klarskill
npm run serve          # or: python3 -m http.server 8642
# deck:      http://localhost:8642/slides/
# Agent Lab: http://localhost:8642/agent-lab/
```

**Deck keys:** arrows move · click the clock rail to jump to a block · **R** runs the demo on the slide · **D** / **N** draw and advance hot seat cards · **S** speaker notes · **O** overview · **F** fullscreen.

The Python checker:

```bash
cd kit/resume-agent-kit/ats_checker
pip install -r requirements.txt
python ats_check.py ../samples/rohan_before.pdf ../samples/nimbus_jd.txt   # 20/100
python ats_check.py ../samples/rohan_after.pdf  ../samples/nimbus_jd.txt   # 81/100
```

## Tests

```bash
npm install            # Playwright, once
PYTHON=python3 npm test
```

| Check | What it proves |
| --- | --- |
| `ats_checker/test_ats_check.py` | The kit's promised numbers hold: before 20/100 (1/4, 1/11), after 81/100 (4/4, 4/11), and Missing skills never sneak into the after resume |
| `tests/parity.mjs` | The browser checker prints **byte for byte** the same report as Python on all three samples, and the Lab's data is in sync with the kit |
| `tests/check_links.py` | Every local link in every page and doc resolves |
| `tests/e2e.mjs` | In Brave: all 44 slides load with notes and no errors, the rail never overlaps, the parse demo, 7 second test, flips, spot the lie, timers and hot seat all work, the last slide shows the logo and the three social links, the video loads, and the Agent Lab behaves (switching parts changes the answer, interview choices, live score 20 → 81 → 84) |

Testing also caught two bugs in the original kit's LaTeX; both are fixed here and listed in the [facilitator guide](doc/FACILITATOR_GUIDE.md#two-corrections-to-the-original-kit-found-while-testing).

## Notes

- Rohan Verma and Nimbus Analytics are fictional, so no real person's details appear on screen.
- The ATS score is an estimate for learning. Real ATS setups vary by company, and the deck says so every time a score appears.
- The build video is a scripted mockup and is labeled as one. [`RECORDING.md`](doc/RECORDING.md) explains how to record the real build in your own account.
- The logo in `assets/brand/` is KlarSkill's own, taken from klarskill.club.

## License

MIT for the code. The KlarSkill name and logo belong to KlarSkill.
