"""Every local href/src in the pages and every relative link in the Markdown must exist."""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
bad = []
files = [p for p in ROOT.rglob("*") if p.suffix in (".html", ".md") and "node_modules" not in p.parts]
for f in files:
    text = f.read_text(encoding="utf-8")
    links = re.findall(r'(?:href|src)="([^"#?]+)', text) if f.suffix == ".html" else re.findall(r"\]\(([^)#\s]+)\)", text)
    for link in links:
        if re.match(r"^(https?:|mailto:|data:)", link):
            continue
        target = (f.parent / link).resolve()
        if not target.exists():
            bad.append(f"{f.relative_to(ROOT)} → {link}")
print(f"checked {len(files)} files")
for b in bad: print("BROKEN", b)
print("PASS all local links resolve" if not bad else f"FAIL {len(bad)} broken links")
sys.exit(1 if bad else 0)
