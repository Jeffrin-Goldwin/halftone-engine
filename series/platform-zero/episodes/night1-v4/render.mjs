// Parallel Multi-Worker Node 24 CDP Renderer — Platform Zero Night 1 v4 (97.2s)
// Usage:
//   node render.mjs --qc        -> 28-frame QC contact grids covering every shot
//   node render.mjs --workers=8 -> full 97.2s @ 24fps (2,333 frames) + stereo SFX bed
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero\\night1-animatic-v4';
const FRAMES_DIR = path.join(ROOT, 'frames_v4');
const QC_DIR = path.join(ROOT, 'qc');
const SFX_WAV = path.join(QC_DIR, 'sfx_v4_97s.wav');
const OUT_MP4 = path.join(ROOT, 'platform-zero-night1-v4-sfx.mp4');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const QC_MODE = process.argv.includes('--qc');
const CPU_COUNT = os.cpus().length || 4;
const FREE_GB = os.freemem() / (1024 ** 3);
const workersArg = process.argv.find((a) => a.startsWith('--workers='));
const MAX_BY_RAM = Math.max(1, Math.floor(FREE_GB / 0.9));
const WORKERS = QC_MODE ? 1 : Math.min(workersArg ? parseInt(workersArg.split('=')[1], 10) : 8, CPU_COUNT, MAX_BY_RAM, 8);

const FPS = 24;
const DURATION = 97.2;
const TOTAL_FRAMES = Math.round(FPS * DURATION);
const BASE_PORT = 9410;

fs.mkdirSync(QC_DIR, { recursive: true });
if (!QC_MODE) {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
}
const pageUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function spawnWorker(id) {
  const port = BASE_PORT + id;
  const userData = path.join(os.tmpdir(), `pzn1v4_w${id}_${process.pid}`);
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
      const page = list.find((t) => t.type === 'page' && t.url.includes('night1-animatic-v4'));
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(250);
  }
  if (!wsUrl) { chrome.kill(); throw new Error(`Worker ${id}: CDP timeout`); }

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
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
  return {
    send,
    close: () => {
      try { ws.close(); } catch {}
      try { chrome.kill(); } catch {}
      try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
    },
  };
}

console.log(`Platform Zero Night 1 v4 (${DURATION}s) | CPUs: ${CPU_COUNT} | Free RAM: ${FREE_GB.toFixed(1)} GB | Workers: ${WORKERS}`);

if (QC_MODE) {
  console.log('Use node Trial/shared/run-qa-probe.mjs --dir "Trial/Platform Zero/night1-animatic-v4" for labeled multi-frame QC grids!');
  process.exit(0);
}

if (!fs.existsSync(SFX_WAV)) {
  throw new Error(`Missing SFX WAV: ${SFX_WAV}. Run audio_scripts/build_and_mix_night1_v4.mjs --sfx-only first.`);
}

const t0 = Date.now();
let doneCount = 0;
const chunk = Math.ceil(TOTAL_FRAMES / WORKERS);
console.log(`Rendering ${TOTAL_FRAMES} frames across ${WORKERS} parallel Chrome workers...`);
await Promise.all(Array.from({ length: WORKERS }, async (_, id) => {
  const startF = id * chunk;
  const endF = Math.min(TOTAL_FRAMES, startF + chunk);
  if (startF >= endF) return;
  const w = await spawnWorker(id);
  try {
    for (let f = startF; f < endF; f++) {
      const t = f / FPS;
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${t.toFixed(5)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
      fs.writeFileSync(path.join(FRAMES_DIR, `frame_${String(f).padStart(4, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
      doneCount++;
      if (doneCount % 240 === 0 || doneCount === TOTAL_FRAMES) {
        const el = (Date.now() - t0) / 1000;
        const rate = doneCount / Math.max(0.1, el);
        const eta = (TOTAL_FRAMES - doneCount) / Math.max(0.1, rate);
        console.log(`  progress ${doneCount}/${TOTAL_FRAMES} (${((doneCount / TOTAL_FRAMES) * 100).toFixed(1)}%) · ${rate.toFixed(1)} fps · elapsed ${el.toFixed(1)}s · ETA ${eta.toFixed(0)}s`);
      }
    }
  } finally { w.close(); }
}));

console.log(`All ${TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s! Encoding H.264 MP4...`);
await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', [
    '-y', '-v', 'error',
    '-framerate', String(FPS),
    '-i', path.join(FRAMES_DIR, 'frame_%04d.jpg'),
    '-i', SFX_WAV,
    '-map', '0:v:0', '-map', '1:a:0',
    '-t', String(DURATION),
    '-c:v', 'libx264', '-crf', '20', '-preset', 'fast',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
    '-movflags', '+faststart',
    OUT_MP4,
  ], { stdio: 'inherit' });
  ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
});
console.log(`DONE! ${OUT_MP4} (${(fs.statSync(OUT_MP4).size / 1024 / 1024).toFixed(2)} MB)`);
