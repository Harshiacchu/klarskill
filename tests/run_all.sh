#!/usr/bin/env bash
# Runs every check: Python checker, Python/JS parity, local links, browser end to end.
# PYTHON must have pdfplumber (pip install -r kit/resume-agent-kit/ats_checker/requirements.txt).
set -euo pipefail
cd "$(dirname "$0")/.."
PY="${PYTHON:-python3}"
echo "== 1. Python ATS checker =="
"$PY" kit/resume-agent-kit/ats_checker/test_ats_check.py
echo; echo "== 2. Browser checker matches Python =="
PYTHON="$PY" node tests/parity.mjs
echo; echo "== 3. Local links =="
"$PY" tests/check_links.py
echo; echo "== 4. End to end in the browser =="
node tests/e2e.mjs
