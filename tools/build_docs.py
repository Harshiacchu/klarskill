"""Generates doc/SCRIPT.md (from the deck's speaker notes) and doc/QA_HOT_SEAT.md
(from slides/hotseat-data.js), so the docs never drift from the slides.
Run: python3 tools/build_docs.py   (standard library only)"""
import json, re
from html import unescape
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOC = ROOT / "doc"


class Deck(HTMLParser):
    """Collects chapters → slides → (title, notes)."""
    def __init__(self):
        super().__init__()
        self.chapters, self.depth, self.chapter_depth = [], 0, None
        self.slide, self.cap, self.buf, self.cap_depth = None, None, [], 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "section":
            self.depth += 1
            if "data-chapter" in a:
                self.chapters.append({"name": unescape(a["data-chapter"]), "clock": a.get("data-clock", ""), "slides": []})
                self.chapter_depth = self.depth
                self.slide = {"title": "", "notes": ""}  # single slide chapters
                self.chapters[-1]["slides"].append(self.slide)
            elif self.chapter_depth and self.depth == self.chapter_depth + 1:
                if self.chapters[-1]["slides"] and not self.chapters[-1]["slides"][0]["title"] and not self.chapters[-1]["slides"][0]["notes"]:
                    self.chapters[-1]["slides"].pop()
                self.slide = {"title": "", "notes": ""}
                self.chapters[-1]["slides"].append(self.slide)
        if self.slide is None or self.cap:
            if self.cap: self.cap_depth += 1
            return
        cls = a.get("class", "")
        if tag == "aside" and "notes" in cls:
            self.cap, self.buf, self.cap_depth = "notes", [], 1
        elif not self.slide["title"] and (tag in ("h1", "h2", "h3") or (tag == "p" and cls.split() and cls.split()[0] in ("q",)) or (tag == "p" and "kicker" in cls and False)):
            self.cap, self.buf, self.cap_depth = "title", [], 1

    def handle_endtag(self, tag):
        if self.cap:
            self.cap_depth -= 1
            if self.cap_depth == 0:
                text = re.sub(r"\s+", " ", "".join(self.buf)).strip()
                self.slide[self.cap] = text
                self.cap = None
        if tag == "section":
            self.depth -= 1

    def handle_data(self, data):
        if self.cap: self.buf.append(data)


def build_script():
    deck = Deck()
    deck.feed((ROOT / "slides" / "index.html").read_text(encoding="utf-8"))
    rows, body, total = [], [], 0
    for ch in deck.chapters:
        words = sum(len(s["notes"].split()) for s in ch["slides"])
        total += words
        rows.append(f"| {ch['clock']} | {ch['name']} | {len(ch['slides'])} | {words} | about {max(1, round(words / 140))} min spoken |")
        body.append(f"\n## {ch['clock']} · {ch['name']}\n")
        for s in ch["slides"]:
            title = s["title"] or "(divider)"
            body.append(f"**Slide: {title}**\n\n{s['notes'] or '_no notes_'}\n")
    out = [
        "# Workshop script: Build an AI Agent That Writes Your Resume, Then Tests It Like an ATS",
        "",
        "KlarSkill workshop · speaker: **Preethi** · Sunday 27 December 2026, 11:00 AM to 1:00 PM IST",
        "",
        "> Generated from the speaker notes in `slides/index.html` by `tools/build_docs.py`. Edit the notes, then re run the script.",
        "",
        "Everything Preethi says, slide by slide. Press **S** in the deck to see the same notes with a timer.",
        "",
        "**Cues:** `[click]` = right arrow (next fragment). `[click Run]` = press **R**. `[wait …]` = pause for the chat.",
        "Read it out loud once the day before, then talk from it. It doesn't have to be word for word.",
        "",
        "**Deck keys:** arrows move · click the clock rail on the right to jump to a block · **R** runs the demo on the slide (or starts the 7 second test) · **D** / **N** draw and advance hot seat cards · **O** overview · **S** speaker notes · **F** fullscreen.",
        "",
        "## Timing",
        "",
        "Spoken words are only part of each block: the hands on time (students typing, timers, the chat) fills the rest of the 120 minutes.",
        "",
        "| Starts (IST) | Block | Slides | Words spoken | Talk time |",
        "| --- | --- | --- | --- | --- |",
        *rows,
        f"| | **Total** | {sum(len(c['slides']) for c in deck.chapters)} | {total} | about {round(total / 140)} min of talk, plus hands on time |",
        *body,
    ]
    (DOC / "SCRIPT.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print("wrote doc/SCRIPT.md:", total, "words,", sum(len(c["slides"]) for c in deck.chapters), "slides")


def build_qa():
    js = (ROOT / "slides" / "hotseat-data.js").read_text(encoding="utf-8")
    arr = js[js.index("["): js.rindex("]") + 1]
    arr = re.sub(r"^\s*(q|back|a):", lambda m: f'"{m.group(1)}":', arr, flags=re.M)
    arr = re.sub(r",(\s*[}\]])", r"\1", arr)
    cards = json.loads(arr)
    extra = (DOC / "qa_curveballs.md").read_text(encoding="utf-8")
    out = [
        "# Q&A: the hot seat",
        "",
        "> Cards 1 to 12 are generated from `slides/hotseat-data.js` by `tools/build_docs.py`. The curveballs at the end live in `doc/qa_curveballs.md`.",
        "",
        "## How it runs (about 4 minutes in Block 9, longer if time allows)",
        "",
        "1. On the hot seat slide, the room shouts a number from 1 to 12, or Preethi presses **D** to draw a random card.",
        "2. Press **N**: Preethi **asks one question back** (the Socratic step). The room answers in the chat first. Read two or three answers aloud.",
        "3. Press **N** again: reveal the answer, and connect it to what the students said.",
        "4. Used cards are crossed out on the grid, so nobody gets the same question twice.",
        "",
        "Why it works: students hear their own reasoning confirmed (or gently corrected) before the answer arrives, so the answer sticks. It also keeps a quiet online room talking.",
        "",
        "## The 12 cards",
        "",
    ]
    for i, c in enumerate(cards, 1):
        out += [f"### {i}. “{c['q']}”", "", f"**Preethi asks back:** {c['back']}", "", f"**Answer:** {c['a']}", ""]
    out.append(extra.strip())
    (DOC / "QA_HOT_SEAT.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print("wrote doc/QA_HOT_SEAT.md:", len(cards), "cards")


if __name__ == "__main__":
    build_script()
    build_qa()
