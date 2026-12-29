// Fast parallel 8-worker CDP renderer for the 6.0s Spider-Verse Comic FX v2 Demo (144 frames @ 24fps)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const HTML_URL = 'file:///' + path.join(__dirname, 'index.html').replace(/\\/g, '/');
const FRAMES_DIR = path.join(__dirname, 'frames_demo');
const OUT_MP4 = path.join(__dirname, 'spiderverse-fx-demo.mp4');
const FPS = 24, DURATION = 6.0, TOTAL = Math.round(DURATION * FPS);
const WORKERS = Math.min(8, TOTAL);

fs.mkdirSync(FRAMES_DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function launchChrome(port, id) {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), `svdemo-${id}-`));
  const proc = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist', '--hide-scrollbars', `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDir}`, 'about:blank',
  ], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 60; i++) {
    try { targets = await fetchJson(`http://127.0.0.1:${port}/json/list`); if (targets.length) break; } catch {}
    await sleep(200);
  }
  if (!targets) throw new Error(`Chrome ${id} failed`);
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 1;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = seq++; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params }));
  });
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: HTML_URL });
  for (let i = 0; i < 100; i++) {
    const r = await send('Runtime.evaluate', { expression: 'Boolean(window.__ready)', returnByValue: true });
    if (r?.result?.value) break;
    await sleep(100);
  }
  return { proc, ws, send, userDir };
}

const t0 = Date.now();
const chunk = Math.ceil(TOTAL / WORKERS);
const handles = await Promise.all(Array.from({ length: WORKERS }, (_, i) => launchChrome(9540 + i, i)));
try {
  await Promise.all(handles.map(async (h, wi) => {
    const start = wi * chunk, end = Math.min(TOTAL, start + chunk);
    for (let f = start; f < end; f++) {
      const t = f / FPS;
      await h.send('Runtime.evaluate', { expression: `window.renderAt(${t.toFixed(5)}); true;`, returnByValue: true });
      const shot = await h.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
      fs.writeFileSync(path.join(FRAMES_DIR, `frame_${String(f).padStart(4, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
  }));
} finally {
  for (const h of handles) {
    try { h.ws.close(); } catch {}
    try { h.proc.kill(); } catch {}
    try { fs.rmSync(h.userDir, { recursive: true, force: true }); } catch {}
  }
}

console.log(`Rendered ${TOTAL} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s — encoding MP4...`);
execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-framerate', String(FPS),
  '-i', path.join(FRAMES_DIR, 'frame_%04d.jpg'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart',
  OUT_MP4,
], { stdio: 'inherit' });

// Clean up raw demo frames immediately so repo stays spotless!
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
const mb = (fs.statSync(OUT_MP4).size / 1024 / 1024).toFixed(2);
console.log(`DONE -> ${OUT_MP4} (${mb} MB)`);

// Also save a crisp 16-frame 4x4 showcase grid for instant visual inspection
const gridPath = path.join(__dirname, 'spiderverse_fx_grid.jpg');
execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-i', OUT_MP4,
  '-vf', 'fps=16/6.0,scale=360:640,tile=4x4:padding=8:color=black',
  '-frames:v', '1',
  gridPath,
], { stdio: 'inherit' });
console.log(`GRID -> ${gridPath}`);
