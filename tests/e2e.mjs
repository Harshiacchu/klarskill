// End to end checks in a real browser (Brave by default): the deck, the Agent Lab
// and the video page. Starts its own static server. Run: node tests/e2e.mjs
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".md": "text/markdown", ".json": "application/json", ".pdf": "application/pdf" };
const server = createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (p.endsWith("/")) p += "index.html";
  const file = join(ROOT, p);
  try {
    const s = await stat(file);
    const range = req.headers.range;
    const body = await readFile(file);
    if (range) {
      const [a, b] = range.replace("bytes=", "").split("-").map(Number);
      const end = b || s.size - 1;
      res.writeHead(206, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Content-Range": `bytes ${a}-${end}/${s.size}`, "Accept-Ranges": "bytes", "Content-Length": end - a + 1 });
      return res.end(body.subarray(a, end + 1));
    }
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Accept-Ranges": "bytes" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;
const BROWSER = process.env.BROWSER || "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";

let passed = 0, failed = 0;
const check = (name, ok, extra = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? "  · " + extra : ""}`); };

const browser = await chromium.launch({ executablePath: BROWSER });
async function open(path, vp = { width: 1600, height: 900 }) {
  const page = await browser.newPage({ viewport: vp });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  // a media element cancelling its own earlier range request (ERR_ABORTED) is normal, not a failure
  page.on("requestfailed", (r) => !r.failure()?.errorText.includes("ERR_ABORTED") && errors.push("request failed: " + r.url()));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(BASE + path);
  return { page, errors };
}

// ---------------- deck ----------------
{
  const { page, errors } = await open("/slides/");
  await page.waitForFunction(() => window.Reveal && Reveal.isReady());
  const total = await page.evaluate(() => Reveal.getTotalSlides());
  check("deck: all slides load", total === 44, `${total} slides`);
  const rail = await page.$$eval(".clock-rail button", (b) => b.map((x) => x.textContent));
  check("deck: clock rail has every block with its IST time", rail.length === 11 && rail[0].includes("11:00") && rail.at(-1).includes("12:56"), rail.join(" | "));
  const overlaps = await page.$$eval(".clock-rail button", (bs) => bs.some((b, i) => i && b.getBoundingClientRect().top < bs[i - 1].getBoundingClientRect().bottom));
  check("deck: rail labels never overlap", !overlaps);
  const notes = await page.$$eval(".slides section:not(:has(section))", (s) => s.filter((x) => !x.querySelector("aside.notes")).length);
  check("deck: every slide has speaker notes", notes === 0, `${notes} without`);

  // parse demo: real pdfplumber output, revealed with R
  await page.evaluate(() => { const s = [...document.querySelectorAll("#parse-out")][0].closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.keyboard.press("r");
  await page.waitForTimeout(2200);
  const parse = await page.$eval("#parse-out", (e) => ({ marks: e.querySelectorAll("mark").length, text: e.textContent }));
  check("deck: parse demo types the real garbled output", parse.marks >= 10 && parse.text.includes("Pune HTML/CSS ★★★★★"), `${parse.marks} highlights`);

  // landing slides: about KlarSkill + agenda
  check("deck: about KlarSkill slide has logo and 3 pillars", await page.$$eval("section.about .card", (c) => c.length === 3) && !!(await page.$("section.about img.logo")));
  check("deck: agenda slide lists 10 time blocks", await page.$$eval(".agenda-list li", (l) => l.length === 10));

  // 7 second test
  await page.evaluate(() => { const s = document.querySelector("#seven").closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.click("#seven-start");
  await page.waitForTimeout(7400);
  check("deck: 7 second test blurs the resume after 7 s", await page.$eval("#seven", (e) => e.classList.contains("hidden")));

  // myth or fact + spot the lie
  await page.evaluate(() => { const s = document.querySelector(".flips").closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.click(".flip >> nth=0");
  check("deck: myth card flips on click", await page.$eval(".flip", (e) => e.classList.contains("open")));
  await page.evaluate(() => { const s = document.querySelector("#spot").closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.click("#spot button >> nth=1");
  check("deck: spot the invented bullet reveals the lie", await page.$eval("#spot", (e) => e.classList.contains("revealed") && e.querySelector(".lie").textContent.includes("94%")));

  // timer
  await page.evaluate(() => { const s = document.querySelector('.timer[data-min="12"]').closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.click('.present [data-timer="start"]');
  await page.waitForTimeout(2200);
  const t = await page.$eval('.timer[data-min="12"]', (e) => e.textContent);
  check("deck: 12 minute timer counts down", t === "11:58" || t === "11:57", t);

  // score slide runs the real checker output
  await page.evaluate(() => { const s = document.querySelector("#score-out").closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.keyboard.press("r");
  await page.waitForTimeout(1500);
  check("deck: score demo ends on 81/100", (await page.$eval("#score-out", (e) => e.textContent)).includes("Score: 81/100"));

  // hot seat
  await page.evaluate(() => { const s = document.querySelector("#hotseat").closest("section"); Reveal.slide(...Object.values(Reveal.getIndices(s))); });
  await page.keyboard.press("d");
  await page.keyboard.press("n");
  await page.keyboard.press("n");
  const hs = await page.$eval("#hs-card", (e) => ({ q: !!e.querySelector(".hs-q"), shown: e.querySelectorAll(".hs-stage.show").length }));
  check("deck: hot seat draws a card, asks back, then answers", hs.q && hs.shown === 2);
  for (let i = 0; i < 12; i++) await page.click("#hs-draw");
  check("deck: hot seat never repeats a card (12 draws, then done)", (await page.$eval("#hs-card", (e) => e.textContent)).includes("All 12 answered"));

  // closing slide: logo + socials
  await page.evaluate(() => Reveal.slide(Reveal.getHorizontalSlides().length - 1, 2));
  await page.waitForTimeout(600);
  const closing = await page.evaluate(() => {
    const s = document.querySelector("section.closing");
    return { logo: s.querySelector("img.logo").naturalWidth, links: [...s.querySelectorAll("a.social")].map((a) => a.href), qrs: [...s.querySelectorAll("a.social img")].every((i) => i.naturalWidth > 0) };
  });
  check("deck: last slide shows the KlarSkill logo", closing.logo > 0);
  check("deck: last slide links website, Instagram and LinkedIn", closing.links.join() === "https://klarskill.club/,https://www.instagram.com/klarskill,https://www.linkedin.com/company/klarskill/" && closing.qrs, closing.links.join(" "));

  // video
  const dur = await page.evaluate(async () => { const v = document.querySelector("video"); v.load(); await new Promise((r) => (v.readyState >= 1 ? r() : v.addEventListener("loadedmetadata", r, { once: true }))); return v.duration; });
  check("deck: build video loads", dur > 60, `${dur.toFixed(1)} s`);
  const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  check("deck: no broken images", broken.length === 0, broken.join(" "));
  check("deck: no console errors or failed requests", errors.filter((e) => !e.includes("fonts.g")).length === 0, errors.join(" | "));
  await page.close();
}

// ---------------- agent lab ----------------
{
  const { page, errors } = await open("/agent-lab/#build", { width: 1440, height: 900 });
  const reply = async () => { await page.waitForTimeout(800); return page.$eval("#build-chat .msg.agent", (e) => e.textContent); };
  check("lab: full agent asks Kubernetes for proof", (await reply()).includes("Rule 3"));
  await page.click('[data-part="instr"]');
  check("lab: without instructions it invents skills", (await reply()).includes("Microservices"));
  await page.click('[data-part="instr"]');
  await page.click('[data-part="files"]');
  check("lab: without knowledge it asks for the resume", (await reply()).includes("don't have your resume"));
  await page.click('[data-part="files"]');
  await page.selectOption("#probe", "2");
  await page.click('[data-part="memory"]');
  check("lab: without learned rules “leveraged” comes back", (await reply()).includes("Leveraged"));
  await page.click('[data-part="memory"]');
  check("lab: with learned rules it writes “Built”", (await reply()).includes("Built 6 REST API routes"));

  await page.click('[data-tab="run"]');
  await page.click("#next");
  await page.waitForTimeout(1200);
  await page.click("#run-choices button >> nth=0");
  await page.waitForTimeout(1200);
  check("lab: interview turns Rohan's answer into a bullet", (await page.$eval("#run-chat", (e) => e.textContent)).includes("Built 6 REST API routes"));
  await page.click("#run-choices button >> nth=0");
  await page.waitForTimeout(1200);
  check("lab: “one video” removes Kubernetes", (await page.$eval("#run-chat", (e) => e.textContent)).includes("Removing it"));
  for (let i = 0; i < 3; i++) await page.click("#next");
  await page.waitForTimeout(1600);
  check("lab: ATS step shows the real 20 → 81", (await page.$eval("#artifact", (e) => e.textContent)).match(/20[\s\S]*81/) !== null);

  await page.click('[data-tab="ats"]');
  const score = () => page.$eval("#score", (e) => Number(e.textContent));
  check("lab: checker scores the parsed before PDF 20", (await score()) === 20);
  await page.click('[data-preset="afterParsed"]');
  check("lab: checker scores the after PDF 81", (await score()) === 81);
  await page.fill("#resume", (await page.$eval("#resume", (e) => e.value)) + "\n• Integrated the Claude API into the library app to summarize books");
  check("lab: proving one more nice to have raises the score live", (await score()) === 84, `${await score()}`);
  await page.click("details summary");
  await page.fill("#skills", "{ not json");
  check("lab: bad skills.json shows an error instead of crashing", (await page.$eval("#skills-err", (e) => e.textContent)).includes("isn't valid JSON"));
  check("lab: no console errors", errors.filter((e) => !e.includes("fonts.g")).length === 0, errors.join(" | "));
  await page.close();
}

// ---------------- video page ----------------
{
  const { page, errors } = await open("/video/recorder/mock.html");
  await page.waitForTimeout(800);
  check("video: mock page loads with a Play button", await page.isVisible("#play"));
  check("video: no console errors", errors.filter((e) => !e.includes("fonts.g")).length === 0, errors.join(" | "));
  await page.close();
}

await browser.close();
server.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
