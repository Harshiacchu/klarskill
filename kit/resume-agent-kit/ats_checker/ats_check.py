"""Mini ATS checker: parse a resume, match it to a job description, score it.
Usage: python ats_check.py resume.pdf jd.txt   (resume can also be .txt)
"""
import json, re, sys
from pathlib import Path


def read_resume(path):
    if path.lower().endswith(".pdf"):
        import pdfplumber
        with pdfplumber.open(path) as pdf:
            return "\n".join(page.extract_text() or "" for page in pdf.pages)
    return Path(path).read_text(encoding="utf-8")


def split_jd(jd):
    """Return (must_text, nice_text) based on the JD's section headings."""
    must, nice, mode = [], [], "must"
    for line in jd.splitlines():
        low = line.lower()
        if "nice to have" in low or "preferred" in low or "bonus" in low:
            mode = "nice"
        elif "must have" in low or "requirements" in low or "qualifications" in low:
            mode = "must"
        elif "what you'll do" in low or "responsibilities" in low:
            mode = "nice"   # duties: useful words, weighted like nice-to-haves
        elif "eligibility" in low or "about" in low:
            mode = "skip"
        if mode == "must": must.append(line)
        elif mode == "nice": nice.append(line)
    return "\n".join(must), "\n".join(nice)


def found(skill, aliases, text):
    for term in [skill] + aliases:
        if re.search(r"(?<![a-z0-9])" + re.escape(term.lower()) + r"(?![a-z0-9])", text.lower()):
            return True
    return False


def bullet_lines(text):
    """Lines that give a skill context: bullets, and project headings like 'App | Python, Flask'."""
    lines = []
    for l in text.splitlines():
        s = l.strip()
        if s.startswith(("-", "•", "*", "–", "●")) or ("|" in s and "@" not in s):
            lines.append(l)
    return lines


def parse_check(text):
    checks = {
        "Email": bool(re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", text)),
        "Phone": bool(re.search(r"\+?\d[\d\s-]{8,}\d", text)),
        "LinkedIn": "linkedin" in text.lower(),
        "GitHub": "github" in text.lower(),
    }
    for h in ["education", "experience", "projects", "skills"]:
        checks[f"'{h.title()}' heading"] = bool(re.search(rf"^\s*(technical\s+|work\s+)?{h}\s*$", text, re.I | re.M))
    odd = sorted(set(ch for ch in text if ord(ch) > 0x2000 and ch not in "–—‘’“”•…"))
    return checks, odd


def main(resume_path, jd_path, skills_path="skills.json"):
    resume = read_resume(resume_path)
    jd = Path(jd_path).read_text(encoding="utf-8")
    skills = json.loads(Path(skills_path).read_text(encoding="utf-8"))
    must_text, nice_text = split_jd(jd)
    bullets = "\n".join(bullet_lines(resume))

    rows, must_hit, must_all, nice_hit, nice_all = [], 0, 0, 0, 0
    for skill, aliases in skills.items():
        in_must, in_nice = found(skill, aliases, must_text), found(skill, aliases, nice_text)
        if not (in_must or in_nice):
            continue
        tier = "Must" if in_must else "Nice"
        if found(skill, aliases, bullets): status = "Proven (in a bullet)"
        elif found(skill, aliases, resume): status = "Weak (listed only)"
        else: status = "Missing"
        hit = status.startswith("Proven")
        if tier == "Must": must_all += 1; must_hit += hit
        else: nice_all += 1; nice_hit += hit
        rows.append((tier, skill, status))

    score = (must_hit / must_all * 70 if must_all else 70) + (nice_hit / nice_all * 30 if nice_all else 30)
    checks, odd = parse_check(resume)

    print("=== PARSE CHECK ===")
    for k, v in checks.items(): print(f"{'OK  ' if v else 'MISS'} {k}")
    if odd: print("Unusual characters (icons/symbols an ATS may drop):", " ".join(odd))
    print(f"Words extracted: {len(resume.split())}")
    print("\n=== KEYWORD MATCH ===")
    for tier, skill, status in sorted(rows):
        print(f"{tier:<5} {skill:<20} {status}")
    print(f"\nScore: {score:.0f}/100  (must-haves proven {must_hit}/{must_all} x70, "
          f"nice-to-haves proven {nice_hit}/{nice_all} x30)")
    print("Note: an estimate for learning. Real ATS setups vary by company.")


if __name__ == "__main__":
    main(*sys.argv[1:3])
