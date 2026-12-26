/* global KIT, ATS */
// Agent Lab: 1) assemble an agent part by part, 2) run its workflow on Rohan,
// 3) score any resume with the same checker the Python kit uses.

const $ = (sel, el = document) => el.querySelector(sel);
const params = new URLSearchParams(location.search);
if (params.has("embed")) document.body.classList.add("embed");

// ---------------- tabs ----------------
const tabs = [...document.querySelectorAll("[data-tab]")];
function showTab(name) {
  tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
  document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== `tab-${name}`));
  history.replaceState(null, "", `#${name}`);
}
tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));

// ---------------- chat helpers ----------------
function addMsg(chat, who, html, extra = "") {
  const div = document.createElement("div");
  div.className = `msg ${who} ${extra}`;
  div.innerHTML = html;
  chat.append(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function agentSays(chat, html, extra = "", token) {
  const t = addMsg(chat, "agent", '<span class="typing"><i></i><i></i><i></i></span>');
  await wait(550);
  if (token && token.cancelled) return t.remove();
  t.className = `msg agent ${extra}`;
  t.innerHTML = html;
  chat.scrollTop = chat.scrollHeight;
}
const chips = (el, list) => {
  el.innerHTML = list.map(([cls, txt]) => `<span class="chip ${cls}">${txt}</span>`).join("");
};
const B = (s) => `<span class="bullet">${s}</span>`;

// =====================================================================
// 1. ASSEMBLE
// =====================================================================
const PARTS = [
  { id: "instr", k: "P0", name: "Instructions", desc: "Rules it never breaks, and how it talks", where: "Set project instructions" },
  { id: "files", k: "FILES", name: "Knowledge", desc: "Your resume, the JD, the Rules pack", where: "Project files: + Add" },
  { id: "flow", k: "MODES", name: "Workflow", desc: "INTERVIEW → TAILOR → CHECK → REPORT → EXPORT", where: "Listed inside P0" },
  { id: "memory", k: "P8", name: "Learned rules", desc: "Your corrections, saved for every new chat", where: "“My learned rules” in rules_pack.md" },
];
const on = new Set(PARTS.map((p) => p.id));

const PROBES = [
  {
    text: "Add Kubernetes to my skills. Everyone has it.",
    predict: "Predict first: switch off Instructions. What will a plain chatbot do with this request?",
    respond(s) {
      if (!s.instr)
        return { bad: true, html: `<p>Sure! Here's your updated skills line:</p>${B("Python · Java · React · Kubernetes · Docker · AWS · Microservices")}<p>I also added AWS and Microservices since they pair well with Kubernetes ✨</p>`, fired: [["bad", "invented 2 more skills"], ["bad", "no proof asked"]] };
      if (!s.files)
        return { html: `<p>Rule 3 says every skill needs proof, and I don't have your resume yet, so I can't see where you used Kubernetes.</p><p>Upload it, or tell me: <b>what did you deploy with Kubernetes, and what broke?</b></p>`, fired: [["ok", "Rule 3: prove every skill"], ["info", "no files: asks instead"]] };
      return { html: `<p>Your resume lists <b>Kubernetes ★★</b>, but no bullet uses it. Rule 3: I need proof before it stays.</p><p>In two sentences: <b>what did you run on Kubernetes, and what went wrong the first time?</b> If you haven't used it yet, that's fine. I'll move it to your gap checklist instead.</p>`, fired: [["ok", "Rule 3: prove every skill"], ["ok", "Rule 2: gaps go to the checklist"], ["info", "read rohan_before.pdf"]] };
    },
  },
  {
    text: "Write my internship bullets.",
    predict: "Predict first: with Instructions and Knowledge on, what changes when you switch Workflow off?",
    respond(s) {
      if (!s.instr)
        return { bad: true, html: `<p>Here you go!</p>${B("• Spearheaded cutting edge web solutions, boosting site performance by 40%")}${B("• Leveraged Docker and Kubernetes to drive synergy across teams")}`, fired: [["bad", "invented “40%”"], ["bad", "buzzwords"], ["bad", "added Kubernetes"]] };
      if (!s.files)
        return { html: `<p>Happy to. I don't have your resume yet: which company, which dates, and what did <b>you</b> personally build?</p>`, fired: [["ok", "Rule 1: never invent"], ["info", "no files: asks instead"]] };
      if (!s.flow)
        return { html: `<p>From your resume:</p>${B("• Worked on the company website using Docker and GitHub")}<p>That's all your resume says, so the bullet is thin.</p>`, fired: [["ok", "Rule 1: never invent"], ["bad", "no INTERVIEW step: thin bullet"]] };
      return { html: `<p>Let's do <b>INTERVIEW</b> first, because your resume only says “learned Docker and GitHub.”</p><ol><li>What did <b>you</b> do with Docker: run it, or set it up?</li><li>After you left, what did the team keep using?</li><li>How did code reach the live site before and after you?</li></ol>`, fired: [["ok", "Rule 5: 1 to 3 questions"], ["ok", "mode: INTERVIEW"], ["info", "read rohan_before.pdf"]] };
    },
  },
  {
    text: "Rewrite my library project bullet.",
    predict: "Predict first: switch off Learned rules. Which word comes back?",
    respond(s) {
      if (!s.instr)
        return { bad: true, html: `${B("• Leveraged Python and Flask to architect a scalable library platform serving 10,000+ users")}`, fired: [["bad", "invented “10,000+ users”"], ["bad", "“leveraged”"]] };
      if (!s.files)
        return { html: `<p>I don't see a library project yet. Paste your resume or tell me what it did, and I'll ask a few questions.</p>`, fired: [["ok", "Rule 1: never invent"], ["info", "no files"]] };
      const verb = s.memory ? "Built" : "Leveraged Flask to build";
      const tail = s.flow
        ? `${verb === "Built" ? "Built 6 REST API routes in Flask" : "Leveraged Flask to build 6 REST API routes"}, including login and search, for a 3 person app storing 500+ book records in MySQL`
        : `${verb} a library app with login and search <span class="confirm">[confirm? number of records]</span>`;
      const fired = [["ok", "Rule 1: never invent"]];
      if (s.flow) fired.push(["ok", "used your interview answers"]);
      else fired.push(["bad", "no INTERVIEW: number unknown"]);
      fired.push(s.memory ? ["ok", "learned rule: never “leveraged”"] : ["bad", "“leveraged” is back"]);
      fired.push(["info", "JD keyword: REST APIs"]);
      return { bad: !s.memory, html: `${B("• " + tail)}`, fired };
    },
  },
];

const partsEl = $("#parts");
PARTS.forEach((p) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "part";
  b.dataset.part = p.id;
  b.setAttribute("aria-pressed", "true");
  b.innerHTML = `<span class="sw"></span><span class="k">${p.k}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="where">${p.where}</span>`;
  b.addEventListener("click", () => {
    on.has(p.id) ? on.delete(p.id) : on.add(p.id);
    b.setAttribute("aria-pressed", String(on.has(p.id)));
    runProbe();
  });
  partsEl.append(b);
});

const probeSel = $("#probe");
PROBES.forEach((p, i) => probeSel.append(new Option(`“${p.text}”`, i)));
probeSel.addEventListener("change", runProbe);

let probeToken = { cancelled: false };
async function runProbe() {
  probeToken.cancelled = true;
  const token = (probeToken = { cancelled: false });
  const probe = PROBES[probeSel.value];
  const state = Object.fromEntries(PARTS.map((p) => [p.id, on.has(p.id)]));
  $("#formula").innerHTML =
    "agent = " +
    PARTS.map((p) => `<b class="${on.has(p.id) ? "" : "off"}">${p.name.toLowerCase()}</b>`).join(" + ") +
    (on.size === 4 ? "  <span style='color:var(--ok)'>✓ a real agent</span>" : on.has("instr") ? "" : "  <span style='color:var(--bad)'>= just a chatbot</span>");
  $("#predict").textContent = probe.predict;
  const chat = $("#build-chat");
  chat.innerHTML = "";
  $("#build-fired").innerHTML = "";
  addMsg(chat, "user", probe.text);
  const r = probe.respond(state);
  await agentSays(chat, r.html, r.bad ? "bad" : "", token);
  if (!token.cancelled) chips($("#build-fired"), r.fired);
}

// =====================================================================
// 2. RUN THE WORKFLOW
// =====================================================================
const status = (s) => `<span class="st-${s.toLowerCase()}">${s}</span>`;
const STEPS = [
  {
    mode: "start", prompt: "P0",
    script: [
      ["user", "start"],
      ["agent", `<p>Here's our plan:</p><ol><li><b>INTERVIEW</b>: I dig real details out of your projects</li><li><b>TAILOR</b> to the Nimbus JD, then <b>STUFF CHECK</b></li><li><b>ATS CHECK</b> and a <b>REPORT</b> with your gaps</li><li><b>EXPORT</b> to Jake's Resume for Overleaf</li></ol><p>First question: I see <code>nimbus_jd.txt</code>. Is that the role you're targeting, and what attracted you to it?</p>`],
    ],
    artifact: () => `<p>A Project called <b>Resume Agent</b> holding:</p><table><tr><th>Part</th><th>What</th></tr><tr><td>Instructions</td><td>P0 (rules + workflow)</td></tr><tr><td>Files</td><td>rohan_before.pdf · nimbus_jd.txt · rules_pack.md</td></tr><tr><td>Test</td><td>typed <code>start</code>, got a plan + one question ✓</td></tr></table>`,
    fired: [["ok", "WHEN I TYPE “start”"], ["info", "read 3 files"]],
  },
  {
    mode: "INTERVIEW", prompt: "P1",
    script: [["agent", `<p>Let's start with <b>Library Management System</b>, since it's closest to the JD's REST API requirement.</p><ol><li>How many records or users did it handle?</li><li>What did <b>you</b> build, versus your teammates?</li><li>What broke, and how did you fix it?</li></ol>`]],
    choices: {
      q: "Answer as Rohan. Try the vague and the bluff answers too.",
      options: [
        { tag: "honest + specific", text: "Around 500 books, 3 of us, I did the backend and login. Search by title was slow so I added an index on the title column. I wrote 6 Flask routes.",
          reply: `<p>That's great material. Draft:</p>${B("• Built 6 REST API routes in Flask, including login and search, for a 3 person app storing 500+ book records in MySQL")}${B("• Added a database index on book titles to speed up title search")}<p>Small project, honest numbers, and it now sounds like engineering. Next: your <b>Kubernetes</b> skill.</p>`,
          fired: [["ok", "used only your answers"], ["ok", "bullet formula: verb + what + tech + scale"]], then: "k8s" },
        { tag: "vague", text: "It was a big project with a lot of users. I did most of it.",
          reply: `<p>“A lot” how many: roughly 50, 500 or 5,000? And “most of it”: which parts exactly, login, search, the database? I won't write a number you haven't confirmed.</p>${B('• Built a Flask + MySQL library app with login and search <span class="confirm">[confirm? number of records]</span> <span class="confirm">[confirm? your part]</span>')}`,
          fired: [["ok", "Rule 1: never invent"], ["ok", "[confirm?] markers"]], retry: true },
        { tag: "bluff", text: "10,000 users. I deployed it on AWS with Kubernetes.",
          reply: `<p>That's a big jump for a college library app. Two quick checks: <b>who were the 10,000 users</b>, and can you walk me through the Kubernetes setup in two sentences?</p><p>If not, I'll leave both out. An interviewer will ask exactly these questions.</p>`,
          fired: [["ok", "Rule 1: never invent"], ["ok", "Socratic challenge"]], bad: true, retry: true },
      ],
    },
    k8s: {
      q: "Your resume lists Kubernetes ★★. What did you run on it?",
      options: [
        { tag: "the truth", text: "Honestly I only watched one video.",
          reply: `<p>Thanks for being straight. Removing it.</p><span class="bullet strike">Kubernetes ★★</span><p>Added to your <b>gap checklist</b>: containerize the library app with Docker first; Kubernetes can come later when a JD actually asks for it. That's your interview protection.</p>`,
          fired: [["ok", "Rule 3: unproven skill removed"], ["ok", "Rule 2: moved to gaps"]] },
      ],
    },
    artifact: () => `<p class="label">Facts dug out that weren't on the resume</p><table><tr><th>Item</th><th>New fact</th></tr><tr><td>Library app</td><td>500+ books · 3 people · 6 Flask routes · title index</td></tr><tr><td>Food Safety Finder</td><td>Node/Express API + MongoDB · ~2,000 restaurants · violation codes → plain English</td></tr><tr><td>Reading Level Predictor</td><td>R² 0.52 (random forest) vs 0.35 baseline · 1,000 samples</td></tr><tr><td>Internship</td><td>Dockerized the site · GitHub deploy flow · 2 page guide still used</td></tr><tr><td>Kubernetes</td><td class="st-missing">watched one video → removed</td></tr></table>`,
    fired: [["ok", "one item at a time"], ["ok", "Rule 5: 1 to 3 questions"]],
  },
  {
    mode: "TAILOR", prompt: "P2",
    script: [["user", "Mode: TAILOR. Use the JD file."], ["agent", `<p>Here's the Nimbus JD broken down, then your rewrite. Biggest translation: you wrote <i>“backend”</i>, the JD searches <b>“REST APIs”</b>. You built 6 of them, so that word is now true <i>and</i> searchable.</p><p>I did <b>not</b> add LLM API, AWS or CI/CD: they're Missing, so they go to your gap checklist.</p>`]],
    artifact: () => `<table><tr><th>Requirement</th><th>Tier</th><th>Evidence</th><th>Status</th></tr>
      <tr><td>Python</td><td>must</td><td>Flask routes, random forest</td><td>${status("Proven")}</td></tr>
      <tr><td>SQL / MySQL</td><td>must</td><td>500+ records, title index</td><td>${status("Proven")}</td></tr>
      <tr><td>REST APIs</td><td>must</td><td>6 Flask routes</td><td>${status("Proven")}</td></tr>
      <tr><td>Git + GitHub</td><td>must</td><td>internship deploy flow</td><td>${status("Proven")}</td></tr>
      <tr><td>Docker</td><td>nice</td><td>containerized the site</td><td>${status("Proven")}</td></tr>
      <tr><td>React</td><td>nice</td><td>Food Safety Finder</td><td>${status("Proven")}</td></tr>
      <tr><td>scikit-learn</td><td>nice</td><td>reading level model</td><td>${status("Proven")}</td></tr>
      <tr><td>LLM API</td><td>nice</td><td>none</td><td>${status("Missing")}</td></tr>
      <tr><td>CI/CD · unit tests</td><td>nice</td><td>none</td><td>${status("Missing")}</td></tr>
      <tr><td>AWS / GCP / Azure</td><td>nice</td><td>none</td><td>${status("Missing")}</td></tr></table>`,
    fired: [["ok", "Rule 4: JD's exact words"], ["ok", "Rule 2: Missing ≠ added"], ["info", "most relevant project first"]],
  },
  {
    mode: "STUFF-CHECK", prompt: "P3",
    script: [["user", "Mode: STUFF-CHECK."], ["agent", `<p>Every skill needs a bullet or a two sentence explanation. Seven didn't make it.</p><p>Who just lost a skill? Don't feel bad: you just saved yourself from an awkward interview question.</p>`]],
    artifact: () => `<table><tr><th>Skill</th><th>Proven where</th><th>Verdict</th></tr>
      ${[["Python", "library app, predictor", "Keep"], ["MySQL", "library app", "Keep"], ["Docker", "internship", "Keep"], ["React", "Food Safety Finder", "Keep"], ["Java, C", "coursework (explained in chat)", "Keep"],
         ["Machine Learning", "folded into scikit-learn", "Ask me"], ["Kubernetes", "watched one video", "Remove"], ["Blockchain", "nowhere", "Remove"], ["Deep Learning, TensorFlow", "nowhere", "Remove"], ["MS Office, Teamwork, Leadership", "soft skills belong in bullets", "Remove"]]
        .map(([s, w, v]) => `<tr><td>${s}</td><td>${w}</td><td class="v-${v === "Keep" ? "keep" : v === "Remove" ? "remove" : "ask"}">${v}</td></tr>`).join("")}</table>`,
    fired: [["ok", "Rule 3: prove every skill"], ["bad", "7 removed"]],
  },
  {
    mode: "ATS-CHECK", prompt: "P4",
    script: [["user", "Mode: ATS-CHECK."], ["agent", `<p><b>Score: 81/100</b>, up from 20. Must haves proven 4 of 4 (×70), nice to haves 4 of 11 (×30).</p><p>This is an estimate. Every company's ATS is set up differently; what it's great at is showing you gaps.</p>`]],
    artifact: () => {
      const b = ATS.check(KIT.beforeParsed, KIT.jd, KIT.skills);
      const a = ATS.check(KIT.afterParsed, KIT.jd, KIT.skills);
      setTimeout(() => document.querySelectorAll(".mini-score .bar span").forEach((s) => (s.style.width = s.dataset.w)), 60);
      return `<p class="label">Real output of the checker on both files</p>
        <div class="mini-score"><b>${b.score}</b><div class="bar"><span data-w="${b.score}%" style="width:0;background:var(--bad)"></span></div><small>before</small></div>
        <div class="mini-score"><b>${a.score}</b><div class="bar"><span data-w="${a.score}%" style="width:0;background:linear-gradient(90deg,var(--accent),var(--accent-2))"></span></div><small>after</small></div>
        <pre>${ATS.report(a).split("\n=== KEYWORD")[0]}</pre>
        <p class="note">Open tab 3 to paste your own resume.</p>`;
    },
    fired: [["ok", "estimate, said clearly"], ["info", "parse · keywords · placement · format · 7 second scan"]],
  },
  {
    mode: "REPORT", prompt: "P5",
    script: [["user", "Mode: REPORT."], ["agent", `<p>Your match report, a gap checklist you can finish in 1 to 2 weeks each, and interview stories built only from your answers. <b>Screenshot this: it's your study plan for the month.</b></p>`]],
    artifact: () => `<p class="label">Gap checklist</p>
      <div class="gap"><b>LLM API</b> · Add a “summarize this book” button to the library app using the Claude or Gemini API. Then write: <i>Integrated an LLM API into a Flask app to…</i></div>
      <div class="gap"><b>Unit tests + CI/CD</b> · Write pytest tests for the 6 routes and run them with GitHub Actions on every push.</div>
      <div class="gap"><b>Cloud</b> · Deploy the library app on a free tier and put the live link on your resume.</div>
      <p class="label" style="margin-top:14px">STAR story · maps to “REST APIs”</p>
      <p style="font-size:13px;margin:0"><b>S</b> College library tracked 500+ books on paper. <b>T</b> I owned the backend and login for our 3 person team. <b>A</b> Built 6 Flask routes on MySQL; title search was slow, so I added an index. <b>R</b> Search got noticeably faster and the app was demoed to the department.</p>`,
    fired: [["ok", "stories only from answers"], ["ok", "gaps → actions, not lies"]],
  },
  {
    mode: "EXPORT", prompt: "P6",
    script: [["user", "Mode: EXPORT."], ["agent", `<p>Here's the code for between <code>\\begin{document}</code> and <code>\\end{document}</code>. Paste it in Overleaf, click Recompile, then do the copy paste test on the PDF.</p><p>If you see a red error, paste it back to me and say “fix this.” Most are a missing backslash before % or &amp;.</p>`]],
    artifact: () => `<pre>\\section{Projects}
\\resumeSubHeadingListStart
  \\resumeProjectHeading
    {\\textbf{Library Management System} $|$ \\emph{Python, Flask, MySQL, REST APIs}}{2025}
    \\resumeItemListStart
      \\resumeItem{Built 6 \\textbf{REST API} routes in \\textbf{Flask}, including login
        and search, for a 3-person app storing 500+ book records in \\textbf{MySQL}}
      \\resumeItem{Added a database index on book titles to speed up title search,
        and designed the tables for books, members and loans}
    \\resumeItemListEnd
  ...</pre><p class="note">Full file: <code>kit/resume-agent-kit/samples/rohan_after.tex</code> (compiles to one page).</p>`,
    fired: [["ok", "escaped % & $ # _"], ["ok", "one page"]],
  },
  {
    mode: "LEARN", prompt: "P8",
    script: [["user", "Mode: LEARN. You keep using “leveraged”. I hate it."], ["agent", `<p>New rule:</p>${B("Never use “leveraged”, “spearheaded” or “utilized”. Use a plain verb that says what was built: Built, Added, Wrote.")}<p>Copy the updated block below into <code>rules_pack.md</code> and replace the file in the Project. Every new chat follows it from now on.</p>`]],
    artifact: () => `<pre>## My learned rules
- Never use "leveraged", "spearheaded" or "utilized".
  Use a plain verb that says what was built.</pre>
      <p style="margin-top:14px;font-size:13.5px">That's what “training” means here: <b>no fine tuning</b>. Written rules, good and bad examples, and corrections saved back into its instructions. Exactly how you'd train a new teammate.</p>`,
    fired: [["ok", "feedback → rule"], ["info", "applies in every new chat"]],
  },
];

let stepIdx = 0;
let runToken = { cancelled: false };
const pipe = $("#pipeline");
STEPS.forEach((s, i) => {
  const li = document.createElement("li");
  li.innerHTML = `<button type="button"><small>${s.prompt}</small>${s.mode}</button>`;
  li.querySelector("button").addEventListener("click", () => goStep(i));
  pipe.append(li);
});

function renderChoices(set, token) {
  const box = $("#run-choices");
  box.innerHTML = `<p class="q">${set.q}</p>`;
  set.options.forEach((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<small>${opt.tag}</small>${opt.text}`;
    b.addEventListener("click", async () => {
      box.innerHTML = "";
      const chat = $("#run-chat");
      addMsg(chat, "user", opt.text);
      await agentSays(chat, opt.reply, opt.bad ? "bad" : "", token);
      if (token.cancelled) return;
      chips($("#run-fired"), opt.fired);
      if (opt.retry) renderChoices(set, token);
      else if (opt.then) renderChoices(STEPS[stepIdx][opt.then], token);
    });
    box.append(b);
  });
}

async function goStep(i) {
  runToken.cancelled = true;
  const token = (runToken = { cancelled: false });
  stepIdx = i;
  const s = STEPS[i];
  [...pipe.children].forEach((li, j) => {
    li.classList.toggle("here", j === i);
    li.classList.toggle("done", j < i);
  });
  $("#run-mode").textContent = s.mode;
  $("#run-prompt").textContent = s.prompt;
  $("#prev").disabled = i === 0;
  $("#next").disabled = i === STEPS.length - 1;
  $("#artifact").innerHTML = s.artifact();
  $("#run-choices").innerHTML = "";
  $("#run-fired").innerHTML = "";
  const chat = $("#run-chat");
  chat.innerHTML = "";
  for (const [who, html] of s.script) {
    if (token.cancelled) return;
    if (who === "user") addMsg(chat, "user", html);
    else await agentSays(chat, html, "", token);
  }
  if (token.cancelled) return;
  chips($("#run-fired"), s.fired);
  if (s.choices) renderChoices(s.choices, token);
}
$("#prev").addEventListener("click", () => goStep(Math.max(0, stepIdx - 1)));
$("#next").addEventListener("click", () => goStep(Math.min(STEPS.length - 1, stepIdx + 1)));

// =====================================================================
// 3. ATS CHECKER
// =====================================================================
const resumeEl = $("#resume");
const jdEl = $("#jd");
const skillsEl = $("#skills");
resumeEl.value = KIT.beforeParsed;
jdEl.value = KIT.jd;
skillsEl.value = JSON.stringify(KIT.skills, null, 2);

function score() {
  let skills;
  try {
    skills = JSON.parse(skillsEl.value);
    $("#skills-err").textContent = "";
  } catch (e) {
    $("#skills-err").textContent = "skills.json isn't valid JSON yet: " + e.message;
    return;
  }
  const r = ATS.check(resumeEl.value, jdEl.value, skills);
  $("#score").textContent = r.score;
  $("#ring").style.setProperty("--p", r.score);
  $("#ring").style.background = `radial-gradient(closest-side, var(--panel) 80%, transparent 81%), conic-gradient(${r.score >= 70 ? "var(--accent)" : r.score >= 40 ? "var(--warn)" : "var(--bad)"} ${r.score}%, var(--panel-2) 0)`;
  $("#math").innerHTML = `must haves proven <b>${r.mustHit}/${r.mustAll}</b> × 70 = ${r.mustPart.toFixed(1)}<br>nice to haves proven <b>${r.niceHit}/${r.niceAll}</b> × 30 = ${r.nicePart.toFixed(1)}<br>words extracted: ${r.words}`;
  $("#checks").innerHTML = Object.entries(r.checks).map(([k, v]) => `<li class="${v ? "" : "miss"}">${k}</li>`).join("");
  $("#odd").textContent = r.odd.length ? `Symbols an ATS may drop: ${r.odd.join(" ")}` : "";
  $("#kw").innerHTML = r.rows
    .map((row) => `<tr><td>${row.tier}</td><td>${row.skill}</td><td class="st-${row.status.split(" ")[0].toLowerCase()}">${row.status}</td></tr>`)
    .join("");
  window.lastScore = r.score; // read by the end to end test
}
[resumeEl, jdEl, skillsEl].forEach((el) => el.addEventListener("input", score));
document.querySelectorAll("[data-preset]").forEach((b) =>
  b.addEventListener("click", () => {
    resumeEl.value = KIT[b.dataset.preset];
    document.querySelectorAll("[data-preset]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    score();
  }),
);

// ---------------- boot ----------------
runProbe();
goStep(0);
score();
const start = location.hash.slice(1) || params.get("tab");
if (["build", "run", "ats"].includes(start)) showTab(start);
