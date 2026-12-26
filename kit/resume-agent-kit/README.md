# resume-agent-kit

Everything a student needs from the KlarSkill workshop **Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS**.

## Set up your agent (10 minutes, free Claude account)

1. Go to claude.ai and sign up (Google sign in is fastest).
2. Settings › Capabilities: switch on **Code execution and file creation** so Claude can read PDFs.
3. Left sidebar › Projects › New Project. Name it `Resume Agent`.
4. Click **Set project instructions**, paste [`prompts/P0_project_instructions.md`](prompts/P0_project_instructions.md), save.
5. In the project files, upload your resume PDF, your JD as a `.txt`, and [`rules_pack.md`](rules_pack.md).
6. Start a chat **inside the Project** and type `start`.

No Claude? The same prompts work in ChatGPT or Gemini: paste P0 as the first message, the Rules pack as the second, then your resume and JD.

## The prompts

| Prompt | When | What it does |
| --- | --- | --- |
| [P0](prompts/P0_project_instructions.md) | Setup | The agent's standing instructions |
| [Rules pack](rules_pack.md) | Setup | Bullet formula, ATS rules, Jake's format, your learned rules |
| [P1](prompts/P1_interview.md) | Block 4 | Socratic interview |
| [P2](prompts/P2_tailor.md) | Block 5 | JD breakdown and tailored rewrite |
| [P3](prompts/P3_stuff_check.md) | Block 5 | Keyword stuffing check |
| [P4](prompts/P4_ats_check.md) | Block 6 | ATS parse check and keyword score |
| [P5](prompts/P5_report.md) | Block 6 | Match report, gap checklist, interview stories |
| [P6](prompts/P6_export_latex.md) | Block 7 | Jake's Resume LaTeX for Overleaf |
| [P7](prompts/P7_fast_rerun.md) | Homework | Fast re run for a new JD |
| [P8](prompts/P8_learn.md) | Block 9 | Train the agent: save feedback as a rule |
| [P9](prompts/P9_line_review.md) | Anytime | Line by line review |

## Samples (fictional student, Rohan Verma)

| File | What it is |
| --- | --- |
| `samples/rohan_before.pdf` | The flawed two column version, for the copy paste parse demo |
| `samples/rohan_before.txt` | Same content as text |
| `samples/rohan_after.tex` | Jake's Resume version, paste into Overleaf |
| `samples/rohan_after.pdf` | That file compiled (one page) |
| `samples/nimbus_jd.txt` | The sample job description |

## The no AI ATS checker

```bash
cd ats_checker
pip install -r requirements.txt
python ats_check.py ../samples/rohan_before.pdf ../samples/nimbus_jd.txt   # 20/100
python ats_check.py ../samples/rohan_after.pdf  ../samples/nimbus_jd.txt   # 81/100
python test_ats_check.py                                                    # locks those numbers in
```

Or open `ats_checker/colab.ipynb` in Google Colab: nothing to install.

It only knows the skills in `skills.json`, reads JD headings with simple rules and does basic layout checks. It's a learning tool that shows how keyword matching works, not a real ATS. "Train" it by editing `skills.json`, the same way you train the agent by editing its Rules pack.

## Your take home loop

1. **Use** the agent on a new JD with P7.
2. **Notice** anything you fixed by hand.
3. **Save** it as a rule with P8 and replace the Rules pack file.
4. **Re test** on a JD you already did.
