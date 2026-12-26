// The browser checker (agent-lab/ats.js) must print exactly what ats_check.py prints.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname;
const PY = process.env.PYTHON || "python3";
// ats.js is a browser script; loaded as a module it attaches itself to globalThis
await import(ROOT + "agent-lab/ats.js");
const ATS = globalThis.ATS;
const K = ROOT + "kit/resume-agent-kit/", S = K + "samples/";
const skills = JSON.parse(readFileSync(K + "ats_checker/skills.json", "utf8"));
const jd = readFileSync(S + "nimbus_jd.txt", "utf8");
const expected = { "rohan_before.txt": 20, "rohan_before.pdf": 20, "rohan_after.pdf": 81 };
let fail = 0;
for (const [f, want] of Object.entries(expected)) {
  const py = execFileSync(PY, [K + "ats_checker/ats_check.py", S + f, S + "nimbus_jd.txt"], { cwd: K + "ats_checker" }).toString().trim();
  const text = f.endsWith(".pdf")
    ? execFileSync(PY, ["-c", "import pdfplumber,sys;print('\\n'.join(p.extract_text() or '' for p in pdfplumber.open(sys.argv[1]).pages),end='')", S + f]).toString()
    : readFileSync(S + f, "utf8");
  const r = ATS.check(text, jd, skills);
  const same = ATS.report(r).trim() === py;
  const ok = same && r.score === want;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${f}: js ${r.score}/100, ${same ? "identical to Python" : "DIFFERS from Python"}`);
}
// the generated lab data must match the kit files (catches a forgotten tools/build_lab_data.py run)
const lab = readFileSync(ROOT + "agent-lab/data.js", "utf8");
const KIT = JSON.parse(lab.slice(lab.indexOf("{"), lab.lastIndexOf("}") + 1));
const fresh = KIT.jd === jd && KIT.beforeText === readFileSync(S + "rohan_before.txt", "utf8") && JSON.stringify(KIT.skills) === JSON.stringify(skills);
console.log(`${fresh ? "PASS" : "FAIL"} agent-lab/data.js is in sync with the kit`);
if (!fresh) fail++;
process.exit(fail ? 1 : 0);
