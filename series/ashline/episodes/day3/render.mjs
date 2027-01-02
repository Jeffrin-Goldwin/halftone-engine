// Parallel Multi-Worker Node 24 CDP Renderer — ASHLINE Day 3 ("Two Voices")
// Upgraded with TV-range yuv420p + bt709 mobile color encoding (fixes yuvj420p/bt470bg shadow crush!)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { MOBILE_BT709_VIDEO_ARGS } from '../../audio_scripts/tension_bed_v2.mjs';

const ROOT = path.resolve(import.meta.dirname);
const FRAMES_DIR = path.join(ROOT, 'frames_ash3');
const QC_DIR = path.join(ROOT, 'qc');
const SFX_WAV = path.join(QC_DIR, 'sfx_ashline_d3.wav');
const OUT_MP4 = path.join(ROOT, 'ashline-day3-sfx.mp4');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const cfgText = fs.readFileSync(path.join(ROOT, 'src', 'story-config.js'), 'utf8').replace(/\/\/.*$/gm, '');
const durMatch = cfgText.match(/"?duration"?\s*:\s*([0-9.]+)/);
if (!durMatch) throw new Error('Could not parse duration from story-config.js!');
const DURATION = parseFloat(durMatch[1]);

const CPU_COUNT = os.cpus().length || 4;
const FREE_GB = os.freemem() / (1024 ** 3);
const workersArg = process.argv.find((a) => a.startsWith('--workers='));
const MAX_BY_RAM = Math.max(1, Math.floor(FREE_GB / 0.9));
const WORKERS = Math.min(workersArg ? parseInt(workersArg.split('=')[1], 10) : 8, CPU_COUNT, MAX_BY_RAM, 8);

const FPS = 24;
const TOTAL_FRAMES = Math.round(FPS * DURATION);
const BASE_PORT = 9580;

fs.mkdirSync(QC_DIR, { recursive: true });
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

if (!fs.existsSync(SFX_WAV)) {
  throw new Error(`Missing SFX WAV: ${SFX_WAV}. Run build_and_mix_ashline_d3.mjs --prep first.`);
}
const pageUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function spawnWorker(id) {
  const port = BASE_PORT + id;
  const userData = path.join(os.tmpdir(), `ash3_w${id}_${process.pid}`);
  fs.rmSync(userData, { recursive: true, force: true });
  fs.mkdirSync(userData, { recursive: true });
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
    '--disable-gpu-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-webgl', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--hide-scrollbars', `--user-data-dir=${userData}`,
    `--remote-debugging-port=${port}`, '--window-size=1080,1920', pageUrl,
  ], { stdio: 'ignore' });
  let wsUrl = null;
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page' && t.url.includes('ashline'));
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(250);
  }
  if (!wsUrl) { chrome.kill(); throw new Error(`Worker ${id}: CDP timeout`); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let nextId = 1; const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = nextId++; pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  for (let i = 0; i < 80; i++) {
    const r = await send('Runtime.evaluate', { expression: 'Boolean(window.__ready)', returnByValue: true });
    if (r.result?.value === true) break;
    await sleep(200);
  }
  return { send, close: () => { try { ws.close(); } catch {} try { chrome.kill(); } catch {} try { fs.rmSync(userData, { recursive: true, force: true }); } catch {} } };
}

console.log(`ASHLINE Day 3 (${DURATION}s) | CPUs: ${CPU_COUNT} | Free RAM: ${FREE_GB.toFixed(1)} GB | Workers: ${WORKERS}`);
const t0 = Date.now(); let doneCount = 0;
const chunk = Math.ceil(TOTAL_FRAMES / WORKERS);
await Promise.all(Array.from({ length: WORKERS }, async (_, id) => {
  const startF = id * chunk, endF = Math.min(TOTAL_FRAMES, startF + chunk);
  if (startF >= endF) return;
  const w = await spawnWorker(id);
  try {
    for (let f = startF; f < endF; f++) {
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${(f / FPS).toFixed(5)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
      fs.writeFileSync(path.join(FRAMES_DIR, `frame_${String(f).padStart(4, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
      doneCount++;
      if (doneCount % 240 === 0 || doneCount === TOTAL_FRAMES) {
        const el = (Date.now() - t0) / 1000, rate = doneCount / Math.max(0.1, el);
        console.log(`  progress ${doneCount}/${TOTAL_FRAMES} (${((doneCount / TOTAL_FRAMES) * 100).toFixed(1)}%) · ${rate.toFixed(1)} fps · elapsed ${el.toFixed(1)}s · ETA ${((TOTAL_FRAMES - doneCount) / Math.max(0.1, rate)).toFixed(0)}s`);
      }
    }
  } finally { w.close(); }
}));
console.log(`All ${TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s! Encoding bt709 H.264 MP4...`);
await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', [
    '-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES_DIR, 'frame_%04d.jpg'),
    '-i', SFX_WAV, '-map', '0:v:0', '-map', '1:a:0', '-t', String(DURATION),
    ...MOBILE_BT709_VIDEO_ARGS,
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', OUT_MP4,
  ], { stdio: 'inherit' });
  ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
});
console.log(`DONE! ${OUT_MP4} (${(fs.statSync(OUT_MP4).size / 1024 / 1024).toFixed(2)} MB)`);
