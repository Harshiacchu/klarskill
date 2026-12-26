"""Run: python -m pytest ats_checker  (or: python ats_checker/test_ats_check.py)
Locks in the numbers the workshop promises on the sample files."""
import contextlib, io, re, sys
from pathlib import Path

HERE = Path(__file__).parent
SAMPLES = HERE.parent / "samples"
sys.path.insert(0, str(HERE))
import ats_check  # noqa: E402


def run(resume):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        ats_check.main(str(SAMPLES / resume), str(SAMPLES / "nimbus_jd.txt"), str(HERE / "skills.json"))
    return buf.getvalue()


def score(out):
    return int(re.search(r"Score: (\d+)/100", out).group(1))


def test_before_text_scores_20():
    out = run("rohan_before.txt")
    assert score(out) == 20
    assert "must-haves proven 1/4" in out and "nice-to-haves proven 1/11" in out
    assert "MISS 'Experience' heading" in out  # it said INTERNSHIP
    assert "MISS LinkedIn" in out
    for icon in "📞✉📍★":
        assert icon in out


def test_before_pdf_scores_20():
    assert score(run("rohan_before.pdf")) == 20


def test_after_pdf_scores_81():
    out = run("rohan_after.pdf")
    assert score(out) == 81
    assert "must-haves proven 4/4" in out and "nice-to-haves proven 4/11" in out


def test_missing_skills_never_appear_in_after():
    out = run("rohan_after.pdf")
    for skill in ["LLM API", "AWS", "CI/CD"]:
        assert re.search(rf"{re.escape(skill)}\s+Missing", out), skill


def test_split_jd_sections():
    must, nice = ats_check.split_jd((SAMPLES / "nimbus_jd.txt").read_text())
    assert "REST API" in must and "Docker" not in must
    assert "Docker" in nice and "graduating" not in must + nice


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn(); print("PASS", name)
