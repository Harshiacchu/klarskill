// Records the scripted mockup in Brave into ../agent-build-mockup.mp4 (1920x1080, H.264).
// Needs: a static server on the klarskill folder (python3 -m http.server 8642), ffmpeg, Brave.
//   npm install && npm run record
// Env: BASE (default http://localhost:8642), BROWSER (default: Brave on macOS).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || "http://localhost:8642";
const BROWSER = process.env.BROWSER || "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";
const out = join(here, "..", "agent-build-mockup.mp4");
const poster = join(here, "..", "poster.png");
const frames = mkdtempSync(join(tmpdir(), "klarskill-frames-"));

const browser = await chromium.launch({ executablePath: BROWSER });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.2 });
await page.goto(`${BASE}/video/recorder/mock.html?auto`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);

const cdp = await page.context().newCDPSession(page);
const shots = [];
cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
  const file = join(frames, `f${String(shots.length).padStart(5, "0")}.jpg`);
  writeFileSync(file, Buffer.from(data, "base64"));
  shots.push({ file, t: metadata.timestamp });
  await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
await page.evaluate(() => window.startMock());
await page.waitForFunction(() => window.recordingDone === true, null, { timeout: 300000, polling: 250 });
await cdp.send("Page.stopScreencast");
await page.screenshot({ path: poster, clip: { x: 0, y: 0, width: 1600, height: 900 } });
await browser.close();

// frames only arrive when something changes, so each frame lasts until the next one
const list = shots.map((s, i) => {
  const dur = i + 1 < shots.length ? Math.max(0.001, shots[i + 1].t - s.t) : 1.0;
  return `file '${s.file}'\nduration ${dur.toFixed(4)}`;
});
list.push(`file '${shots.at(-1).file}'`);
const listFile = join(frames, "list.txt");
writeFileSync(listFile, list.join("\n"));
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", listFile,
  "-vf", "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p",
  "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-movflags", "+faststart", out], { stdio: "inherit" });
const seconds = (shots.at(-1).t - shots[0].t).toFixed(1);
rmSync(frames, { recursive: true, force: true });
console.log(`recorded ${shots.length} frames over ${seconds}s → ${out}`);
