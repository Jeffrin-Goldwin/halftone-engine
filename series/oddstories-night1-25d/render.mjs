// Parallel Multi-Worker Node 24 Headless Chrome CDP Renderer -> 96.2s 2.5D Comic Three.js MP4
// Uses multiple parallel Chrome instances across CPU cores & spare RAM to slash SwiftShader render time!
// Usage:
//   node render.mjs --qc               -> 16-frame contact grid (~10s)
//   node render.mjs --workers=6        -> full 96.2s @ 24fps MP4 with reference audio muxed
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\oddstories-night1-25d';
const REF_AUDIO = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Inspiration\\OddStories\\Video by oddhourtales [DfQTUGYxxyb].mp4';
const FRAMES_DIR = path.join(ROOT, 'frames');
const QC_DIR = path.join(ROOT, 'qc');
const OUT_MP4 = path.join(ROOT, 'oddstories-night1-25d.mp4');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const QC_MODE = process.argv.includes('--qc');
const CPU_COUNT = os.cpus().length || 4;
const FREE_GB = os.freemem() / (1024 ** 3);
const TOTAL_GB = os.totalmem() / (1024 ** 3);
const workersArg = process.argv.find((a) => a.startsWith('--workers='));
const MAX_BY_RAM = Math.max(1, Math.floor(FREE_GB / 0.9));
const WORKERS = QC_MODE ? 1 : Math.min(workersArg ? parseInt(workersArg.split('=')[1], 10) : Math.max(2, Math.floor(CPU_COUNT / 2)), CPU_COUNT, MAX_BY_RAM, 8);

const FPS = 24;
const DURATION = 96.2;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 2,309 frames
const BASE_PORT = 9240;
const QC_TIMES = [0.8, 5.2, 13.0, 26.5, 40.9, 44.9, 48.8, 51.8, 53.3, 59.0, 62.2, 68.0, 72.5, 80.5, 89.8, 92.2];

fs.mkdirSync(QC_DIR, { recursive: true });
if (!QC_MODE) {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
}
const pageUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function spawnWorker(id) {
  const port = BASE_PORT + id;
  const userData = path.join(os.tmpdir(), `oddn1_w${id}_${process.pid}`);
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
      const page = list.find((t) => t.type === 'page' && t.url.includes('oddstories-night1-25d'));
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(250);
  }
  if (!wsUrl) { chrome.kill(); throw new Error(`Worker ${id}: CDP target timeout`); }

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

console.log(`System: ${CPU_COUNT} logical CPUs | ${FREE_GB.toFixed(1)} GB free / ${TOTAL_GB.toFixed(1)} GB total | Workers: ${WORKERS}`);

if (QC_MODE) {
  const w = await spawnWorker(0);
  try {
    console.log(`Capturing ${QC_TIMES.length} QC key frames...`);
    for (let i = 0; i < QC_TIMES.length; i++) {
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${QC_TIMES[i].toFixed(4)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      fs.writeFileSync(path.join(QC_DIR, `qc_${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
  } finally { w.close(); }
  const gridOut = path.join(QC_DIR, 'qc_grid.jpg');
  await new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', [
      '-y', '-v', 'error', '-pattern_type', 'sequence',
      '-i', path.join(QC_DIR, 'qc_%02d.jpg'),
      '-vf', 'scale=360:640,tile=4x4:padding=8:color=black',
      '-frames:v', '1', gridOut,
    ], { stdio: 'inherit' });
    ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg grid exited ${code}`)));
  });
  console.log(`QC GRID DONE -> ${gridOut}`);
} else {
  const t0 = Date.now();
  let doneCount = 0;
  const chunk = Math.ceil(TOTAL_FRAMES / WORKERS);
  console.log(`Launching ${WORKERS} parallel Chrome workers for ${TOTAL_FRAMES} frames (96.2s @ 24fps)...`);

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
        if (doneCount % 150 === 0 || doneCount === TOTAL_FRAMES) {
          const el = (Date.now() - t0) / 1000;
          const rate = doneCount / Math.max(0.1, el);
          const eta = (TOTAL_FRAMES - doneCount) / Math.max(0.1, rate);
          console.log(`  progress ${doneCount}/${TOTAL_FRAMES} (${((doneCount / TOTAL_FRAMES) * 100).toFixed(1)}%) · ${rate.toFixed(1)} fps · elapsed ${el.toFixed(1)}s · ETA ${eta.toFixed(0)}s`);
        }
      }
    } finally { w.close(); }
  }));

  console.log(`All ${TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s! Encoding H.264 MP4 + muxing audio...`);
  await new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', [
      '-y', '-v', 'error',
      '-framerate', String(FPS),
      '-i', path.join(FRAMES_DIR, 'frame_%04d.jpg'),
      '-i', REF_AUDIO,
      '-map', '0:v:0', '-map', '1:a:0',
      '-shortest',
      '-c:v', 'libx264', '-crf', '20', '-preset', 'fast',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k',
      '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11',
      '-movflags', '+faststart',
      OUT_MP4,
    ], { stdio: 'inherit' });
    ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
  });
  console.log(`DONE! ${OUT_MP4} (${(fs.statSync(OUT_MP4).size / 1024 / 1024).toFixed(2)} MB)`);
}
