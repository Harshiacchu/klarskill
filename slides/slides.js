/* global Reveal, RevealHighlight, RevealNotes, HOTSEAT */

// ---------- run buttons: reveal real output line by line ----------
const outputs = new Map();
document.querySelectorAll(".output").forEach((el) => {
  outputs.set(el, el.innerHTML.trim());
  el.innerHTML = "";
  el.classList.add("waiting");
});

function runOutput(btn) {
  const el = document.querySelector(btn.dataset.out);
  if (!el) return;
  const lines = outputs.get(el).split("\n");
  el.classList.remove("waiting");
  el.innerHTML = "";
  btn.classList.add("done");
  btn.textContent = "↻ Run again";
  let i = 0;
  clearInterval(el.timer);
  el.timer = setInterval(() => {
    el.innerHTML = lines.slice(0, i + 1).join("\n");
    i += 1;
    if (i >= lines.length) clearInterval(el.timer);
  }, 90);
}
document.querySelectorAll("button.run").forEach((btn) => btn.addEventListener("click", () => runOutput(btn)));

// ---------- 7 second test ----------
const seven = document.querySelector("#seven");
const sevenBtn = document.querySelector("#seven-start");
const sevenCount = document.querySelector("#seven-count");
let sevenTimer;
function startSeven() {
  clearInterval(sevenTimer);
  seven.classList.remove("hidden");
  let left = 7;
  sevenCount.textContent = left;
  sevenBtn.textContent = "↻ Again";
  sevenTimer = setInterval(() => {
    left -= 1;
    sevenCount.textContent = left;
    if (left <= 0) {
      clearInterval(sevenTimer);
      seven.classList.add("hidden");
      sevenCount.textContent = "⏱";
    }
  }, 1000);
}
sevenBtn?.addEventListener("click", startSeven);

// ---------- myth or fact flip cards ----------
document.querySelectorAll(".flip").forEach((card) => {
  const flip = () => card.classList.toggle("open");
  card.addEventListener("click", flip);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter") flip();
  });
});

// ---------- spot the invented bullet ----------
document.querySelectorAll("#spot button").forEach((b) =>
  b.addEventListener("click", () => document.querySelector("#spot").classList.add("revealed")),
);

// ---------- countdown timers (your turn, break) ----------
document.querySelectorAll(".timer").forEach((t) => {
  const total = Number(t.dataset.min) * 60;
  let left = total;
  let id = null;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const box = t.parentElement;
  const startBtn = box.querySelector('[data-timer="start"]');
  const reset = () => {
    clearInterval(id);
    id = null;
    left = total;
    t.textContent = fmt(left);
    t.classList.remove("done");
    startBtn.textContent = "▶ Start";
  };
  startBtn.addEventListener("click", () => {
    if (id) {
      clearInterval(id);
      id = null;
      startBtn.textContent = "▶ Resume";
      return;
    }
    startBtn.textContent = "❚❚ Pause";
    id = setInterval(() => {
      left -= 1;
      t.textContent = fmt(Math.max(0, left));
      if (left <= 0) {
        clearInterval(id);
        id = null;
        t.textContent = "time!";
        t.classList.add("done");
      }
    }, 1000);
  });
  box.querySelector('[data-timer="reset"]').addEventListener("click", reset);
});

// ---------- the hot seat ----------
const hsCard = document.querySelector("#hs-card");
const hsGrid = document.querySelector("#hs-grid");
const used = new Set();
let current = -1;
let stage = 0;

function showCard(i) {
  current = i;
  stage = 0;
  used.add(i);
  const c = HOTSEAT[i];
  hsCard.innerHTML = `<p class="hs-num">Question ${i + 1} of ${HOTSEAT.length}</p>
    <p class="hs-q">“${c.q}”</p>
    <div class="hs-stage hs-back">${c.back}</div>
    <div class="hs-stage hs-ans">${c.a}</div>`;
  [...hsGrid.children].forEach((b, j) => {
    b.classList.toggle("used", used.has(j) && j !== i);
    b.classList.toggle("now", j === i);
  });
}
function nextStage() {
  if (current < 0) return drawCard();
  const stages = hsCard.querySelectorAll(".hs-stage");
  if (stage < stages.length) stages[stage++].classList.add("show");
  else drawCard();
}
function drawCard() {
  const left = HOTSEAT.map((_, i) => i).filter((i) => !used.has(i));
  if (!left.length) {
    hsCard.innerHTML = `<div class="hs-empty"><b>All 12 answered!</b>Anything else? Ask in the chat.</div>`;
    return;
  }
  showCard(left[Math.floor(Math.random() * left.length)]);
}
HOTSEAT.forEach((_, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = i + 1;
  b.addEventListener("click", () => showCard(i));
  hsGrid.append(b);
});
document.querySelector("#hs-draw").addEventListener("click", drawCard);
document.querySelector("#hs-next").addEventListener("click", nextStage);
const onHotSeat = () => Reveal.getCurrentSlide()?.querySelector("#hotseat");

// R runs the next demo on this slide that hasn't run yet
function runNext() {
  const slide = Reveal.getCurrentSlide();
  const next = [...slide.querySelectorAll("button.run:not(.done)")].find((b) => b.offsetParent !== null);
  if (next) runOutput(next);
  else if (slide.querySelector("#seven-start")) startSeven();
}

// ---------- clock rail: chapters placed by their real start time ----------
const START = 11 * 60;
const END = 13 * 60;
const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const chapters = [...document.querySelectorAll(".slides > section[data-chapter]")];
// place each block by its start time, but keep labels at least 7% apart
const timePos = chapters.map((ch) => (toMin(ch.dataset.clock) - START) / (END - START));
const railPos = timePos.reduce((acc, p, i) => [...acc, i ? Math.max(p, acc[i - 1] + 0.07) : p], []);
const railMax = Math.max(1, railPos[railPos.length - 1]);
const posOf = (ch) => railPos[chapters.indexOf(ch)] / railMax;
const slidesOf = (chapter) => {
  const inner = chapter.querySelectorAll(":scope > section");
  return inner.length ? [...inner] : [chapter];
};

const rail = document.createElement("nav");
rail.className = "clock-rail";
rail.setAttribute("aria-label", "Workshop blocks");
const fill = document.createElement("span");
fill.className = "fill";
rail.append(fill);
const railButtons = chapters.map((chapter, h) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.style.top = `${posOf(chapter) * 100}%`;
  btn.innerHTML = `${chapter.dataset.chapter.toLowerCase()}<small>${chapter.dataset.clock}</small>`;
  btn.addEventListener("click", () => Reveal.slide(h, 0));
  rail.append(btn);
  return btn;
});
const counter = document.createElement("div");
counter.className = "slide-counter";
document.body.append(rail, counter);

function updateChrome() {
  const { h } = Reveal.getIndices();
  const chapter = chapters[h];
  const slides = slidesOf(chapter);
  const idx = Math.max(0, slides.indexOf(Reveal.getCurrentSlide()));
  railButtons.forEach((btn, i) => {
    btn.classList.toggle("active", i === h);
    btn.classList.toggle("done", i < h);
  });
  const here = posOf(chapter);
  const next = chapters[h + 1] ? posOf(chapters[h + 1]) : 1;
  const within = slides.length > 1 ? idx / (slides.length - 1) : 0;
  fill.style.height = `${(here + (next - here) * within * 0.9) * 100}%`;
  counter.innerHTML = `<b>${chapter.dataset.chapter.toLowerCase()}</b> · ${chapter.dataset.clock} IST · ${idx + 1} / ${slides.length}<kbd>?</kbd> keys`;
}

// ---------- reveal ----------
Reveal.initialize({
  controls: true,
  controlsTutorial: false,
  progress: true,
  slideNumber: false,
  hash: true,
  center: true,
  width: 1280,
  height: 760,
  margin: 0.05,
  navigationMode: "linear",
  transition: "slide",
  backgroundTransition: "fade",
  plugins: [RevealHighlight, RevealNotes],
}).then(() => {
  Reveal.addKeyBinding({ keyCode: 82, key: "R", description: "Run the demo on this slide" }, runNext);
  Reveal.addKeyBinding({ keyCode: 68, key: "D", description: "Hot seat: draw a card" }, () => onHotSeat() && drawCard());
  Reveal.addKeyBinding({ keyCode: 78, key: "N", description: "Hot seat: next stage" }, () => onHotSeat() && nextStage());
  updateChrome();
});
Reveal.on("slidechanged", updateChrome);
