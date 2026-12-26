# P4: ATS check (Block 6)

```text
Mode: ATS-CHECK. Act like an Applicant Tracking System, then like a recruiter.

1. PARSE CHECK: extract my resume's text in reading order. Show the fields you
   could fill: Name, Email, Phone, LinkedIn, GitHub, Education (school,
   degree, dates, CGPA), Experience (title, company, dates), Skills.
   Mark anything missing, garbled or out of order. Name the likely cause
   (columns, icons, tables, images, headers/footers, unusual headings).
2. KEYWORD SCORE: list must-have and nice-to-have keywords from the JD.
   Score: must-haves found ÷ total must-haves × 70
        + nice-to-haves found ÷ total nice-to-haves × 30.
   A keyword counts as "found" only if it appears in a bullet with context,
   or in Skills AND backed by a bullet. Show the math.
3. PLACEMENT: for each must-have, say if it's in a bullet with a result,
   only in Skills, or missing.
4. FORMAT: list issues against the Rules pack.
5. RECRUITER 7-SECOND SCAN: what would a recruiter notice in the top third?
   Is it the right thing for this JD?
6. TOP 5 FIXES, in priority order.
Say clearly that this is an estimate; real ATS setups vary by company.
```
