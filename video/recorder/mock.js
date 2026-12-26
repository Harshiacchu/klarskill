// Scripted mockup of building the Resume Agent. Plays by itself with ?auto
// (that's how record.mjs captures it in Brave), or press the Play button.
const $ = (s) => document.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cursor = $("#cursor");

let captionAt = 0;
async function caption(step, text) {
  // hold the previous caption at least 3.2 s so it can be read
  const wait = 3200 - (performance.now() - captionAt);
  if (captionAt && wait > 0) await sleep(wait);
  $("#cap-step").textContent = step;
  $("#cap-text").textContent = text;
  $("#caption").classList.add("on");
  captionAt = performance.now();
  await sleep(900);
}

async function moveTo(el, dx = 0, dy = 0) {
  const r = el.getBoundingClientRect();
  cursor.classList.add("on");
  cursor.style.left = `${r.left + r.width / 2 + dx}px`;
  cursor.style.top = `${r.top + r.height / 2 + dy}px`;
  await sleep(800);
}
async function click(el, dx, dy) {
  await moveTo(el, dx, dy);
  cursor.classList.add("down");
  const ring = document.createElement("span");
  ring.className = "ring";
  cursor.append(ring);
  el.classList.add("flash");
  await sleep(160);
  cursor.classList.remove("down");
  setTimeout(() => {
    ring.remove();
    el.classList.remove("flash");
  }, 500);
  await sleep(250);
}
async function typeInto(el, text, cps = 26) {
  for (const ch of text) {
    if ("value" in el && el.tagName === "INPUT") el.value += ch;
    else el.textContent += ch;
    await sleep(1000 / cps);
  }
}
function show(id) {
  document.querySelectorAll(".view").forEach((v) => (v.hidden = v.id !== id));
}
function nav(id) {
  document.querySelectorAll(".side-item").forEach((b) => b.classList.toggle("active", b.id === id));
}

// chat: user message (typed in the composer first) and streamed agent replies
const chat = $("#chat");
async function userSays(text, { pill, typed = true } = {}) {
  const input = $("#proj-input");
  input.textContent = "";
  if (typed) await typeInto(input, pill ? `${pill} ${text}` : text, 22);
  else input.textContent = pill ? `${pill} ${text}` : text;
  await sleep(350);
  input.textContent = "";
  const m = document.createElement("div");
  m.className = "msg user";
  m.innerHTML = pill ? `<span class="pill">${pill}</span>${text}` : text;
  chat.append(m);
  trim();
  await sleep(500);
}
async function agentSays(html, cps = 75) {
  const m = document.createElement("div");
  m.className = "msg agent";
  chat.append(m);
  trim();
  const tpl = document.createElement("template");
  tpl.innerHTML = html.trim();
  // stream one block at a time; lists stream item by item
  async function streamInto(parent, node) {
    if (node.tagName === "OL" || node.tagName === "UL") {
      const list = node.cloneNode(false);
      parent.append(list);
      for (const li of [...node.children]) await streamInto(list, li);
      return;
    }
    const shell = node.cloneNode(false);
    parent.append(shell);
    const text = node.textContent;
    for (let i = 0; i < text.length; i += 3) {
      shell.textContent = text.slice(0, i + 3);
      await sleep((1000 / cps) * 3);
    }
    shell.replaceWith(node);
    trim();
  }
  for (const node of [...tpl.content.children]) await streamInto(m, node);
  await sleep(400);
  return m;
}
// keep the newest messages that fit (measured by real heights, not scrollHeight,
// which the entry animation briefly inflates)
function trim() {
  const gap = 12;
  const kids = [...chat.children];
  let total = kids.reduce((sum, k) => sum + k.offsetHeight + gap, 0);
  while (total > chat.clientHeight && chat.children.length > 1) {
    total -= chat.firstElementChild.offsetHeight + gap;
    chat.firstElementChild.remove();
  }
}

async function getP0() {
  try {
    const md = await (await fetch("../../kit/resume-agent-kit/prompts/P0_project_instructions.md")).text();
    return md.split("```text\n")[1].split("```")[0];
  } catch {
    return "You are my Resume Agent. ...";
  }
}

async function run() {
  document.body.classList.add("playing");
  const p0 = await getP0();

  // ---------- intro ----------
  $("#intro").classList.add("fade-in");
  await sleep(4200);
  $("#intro").hidden = true;
  $("#window").classList.add("on");
  await sleep(600);

  // ---------- 1. settings ----------
  await caption("1 · Settings", "Switch on Code execution and file creation, so the agent can read your PDF");
  nav("nav-settings");
  await click($("#cap-tab"));
  $("#cap-tab").classList.add("active");
  $("#cap-panel").hidden = false;
  await sleep(500);
  await click($("#cap-switch"));
  $("#cap-switch").classList.add("on");
  await sleep(2200);

  // ---------- 2. new project ----------
  await caption("2 · New project", "Projects › New project › name it Resume Agent");
  await click($("#nav-projects"));
  nav("nav-projects");
  show("v-projects");
  $("#url-tail").textContent = "New project";
  await sleep(600);
  await click($("#btn-newproj"));
  $("#newproj").hidden = false;
  await sleep(300);
  await moveTo($("#proj-name"));
  await typeInto($("#proj-name"), "Resume Agent", 14);
  await sleep(400);
  await click($("#btn-create"));
  show("v-project");
  nav("");
  $("#side-proj").hidden = false;
  $("#url-tail").textContent = "Resume Agent";
  await sleep(900);

  // ---------- 3. instructions ----------
  await caption("3 · The brain", "Set project instructions › paste P0: the rules it never breaks, and its workflow");
  await click($("#btn-instr"));
  $("#modal").hidden = false;
  const pre = $("#p0");
  const marks = [
    "1. Never invent facts, numbers, tools, employers, dates or results.",
    "2. If a JD skill is missing from my experience, do NOT add it to the resume.",
    "3. Every skill in my Skills section must be proven in at least one bullet,",
    "MY WORKFLOW",
  ];
  pre.textContent = p0; // pasted in one go, like Ctrl V
  $("#p0-count").textContent = `${p0.split("\n").length} lines pasted`;
  await sleep(1400);
  let html = pre.innerHTML;
  for (const m of marks) html = html.replace(m, `<mark>${m}</mark>`);
  pre.innerHTML = html;
  await caption("3 · The brain", "Rule 1: never invent. Rules 2 and 3: no keyword stuffing. Then 7 modes, from INTERVIEW to LEARN");
  for (let y = 0; y <= 420; y += 4) {
    pre.scrollTop = y;
    await sleep(30);
  }
  await sleep(1200);
  await click($("#btn-save"));
  $("#modal").hidden = true;
  $("#instr-state").textContent = "P0 · Resume Agent rules + workflow ✓";
  $("#instr-state").classList.remove("muted");
  await sleep(700);

  // ---------- 4. files ----------
  await caption("4 · Knowledge", "Add three files: your resume PDF, the job description, and the Rules pack");
  await click($("#btn-files"));
  const files = $("#files");
  files.innerHTML = "";
  for (const [name, ext, col] of [["rohan_before.pdf", "PDF", "#f08a7e"], ["nimbus_jd.txt", "TXT", "#8be4fa"], ["rules_pack.md", "MD", "#4fd1a5"]]) {
    const f = document.createElement("div");
    f.className = "file";
    f.innerHTML = `<span class="ic" style="background:${col}">${ext}</span>${name}<span class="bar"></span>`;
    files.append(f);
    await sleep(900);
  }
  await sleep(600);

  // ---------- 5. start ----------
  await caption("5 · Test it", "Start a chat inside the Project and type start");
  await click($("#proj-composer"));
  await userSays("start");
  await agentSays(`<p>Here's our plan:</p><ol><li><b>INTERVIEW</b>: I dig real details out of your projects</li><li><b>TAILOR</b> to the Nimbus JD, then a <b>STUFF CHECK</b></li><li><b>ATS CHECK</b> and a <b>REPORT</b> with your gaps</li><li><b>EXPORT</b> to Jake's Resume for Overleaf</li></ol><p>First question: is the Nimbus backend internship the role you're targeting?</p>`);
  await sleep(2600);

  // ---------- 6. interview ----------
  await caption("6 · Socratic interview", "Paste P1. The agent asks before it writes: scale, your part, what broke");
  await userSays("Mode: INTERVIEW. Yes, that's the one.", { pill: "P1" });
  await agentSays(`<p>Let's start with <b>Library Management System</b>, it's closest to the JD's REST API requirement.</p><ol><li>How many records or users did it handle?</li><li>What did <b>you</b> build, versus your teammates?</li><li>What broke, and how did you fix it?</li></ol>`);
  await sleep(600);
  await caption("6 · Socratic interview", "Answer honestly, even with small numbers");
  await userSays("Around 500 books, 3 of us, I did the backend and login. Search by title was slow so I added an index. I wrote 6 Flask routes.");
  await agentSays(`<p>Great material. Draft, only from your answers:</p><span class="bullet">• Built <mark>6</mark> REST API routes in Flask, including login and search, for a <mark>3</mark> person app storing <mark>500+</mark> book records in MySQL</span><span class="bullet">• Added a database index on book titles to speed up title search</span>`);
  await sleep(3500);

  // ---------- 7. kubernetes ----------
  await caption("7 · Interview protection", "Claim a skill you can't explain, and the agent removes it");
  await agentSays(`<p>Your skills list <b>Kubernetes ★★</b>. What did you run on it?</p>`);
  await userSays("Honestly I only watched one video.");
  await agentSays(`<p>Thanks for being straight. Removing it:</p><span class="bullet strike">Kubernetes ★★</span><p>Added to your gap checklist instead. Better I catch it than an interviewer.</p>`);
  await sleep(3200);

  // ---------- 8. tailor ----------
  await caption("8 · Tailor", "Paste P2. Same facts, the JD's words: “backend” becomes “REST APIs”");
  await userSays("Mode: TAILOR. Use the JD file.", { pill: "P2", typed: false });
  await agentSays(`<table><tr><th>Requirement</th><th>Tier</th><th>Status</th></tr><tr><td>Python</td><td>must</td><td class="ok">Proven</td></tr><tr><td>SQL / MySQL</td><td>must</td><td class="ok">Proven</td></tr><tr><td>REST APIs</td><td>must</td><td class="ok">Proven · 6 routes</td></tr><tr><td>Git + GitHub</td><td>must</td><td class="ok">Proven</td></tr><tr><td>LLM API · CI/CD · AWS</td><td>nice</td><td class="bad">Missing → gap checklist</td></tr></table><p>I did not add any Missing skill to your resume.</p>`, 220);
  await sleep(1800);

  // ---------- 9. ATS ----------
  await caption("9 · ATS check", "Paste P4. Parse check, keyword score, and the math behind it");
  await userSays("Mode: ATS-CHECK.", { pill: "P4", typed: false });
  const m = await agentSays(`<div class="score"><b id="sc">20</b><div class="track"><span id="sc-bar"></span></div></div><p>Must haves proven 4/4 × 70 + nice to haves 4/11 × 30 = <b>81/100</b>, up from 20.</p><p>This is an estimate: every company's ATS is set up differently. What it's great at is showing you gaps.</p>`);
  const bar = m.querySelector("#sc-bar");
  bar.style.width = "20%";
  await sleep(500);
  bar.style.width = "81%";
  for (let s = 20; s <= 81; s += 1) {
    m.querySelector("#sc").textContent = s;
    await sleep(24);
  }
  await sleep(3800);

  // ---------- 10. learn ----------
  await caption("10 · Train it", "Paste P8. Your feedback becomes a rule it follows in every new chat");
  await userSays("Mode: LEARN. You keep using “leveraged”. I hate it.", { pill: "P8" });
  await agentSays(`<p>New rule for <b>My learned rules</b>:</p><span class="bullet">Never use “leveraged”, “spearheaded” or “utilized”. Use a plain verb that says what was built.</span><p>Replace rules_pack.md in the Project and every new chat follows it.</p>`);
  await sleep(4200);

  // ---------- outro ----------
  $("#caption").classList.remove("on");
  cursor.classList.remove("on");
  $("#window").classList.remove("on");
  await sleep(500);
  $("#outro").hidden = false;
  $("#outro").classList.add("fade-in");
  await sleep(5200);
  window.recordingDone = true;
}

const auto = new URLSearchParams(location.search).has("auto");
if (auto) document.body.classList.add("auto");
$("#play").addEventListener("click", run);
window.startMock = run;
