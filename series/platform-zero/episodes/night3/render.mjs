// Parallel Multi-Worker Node 24 CDP Renderer — Platform Zero Night 3 ("The Passenger List", 65.5s)
// Auto-scales workers to free RAM (Math.floor(FREE_GB / 0.9), max 8).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero\\night3-animatic';
const FRAMES_DIR = path.join(ROOT, 'frames_n3');
const QC_DIR = path.join(ROOT, 'qc');
const OUT_MP4 = path.join(ROOT, 'platform-zero-night3-sfx.mp4');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const QC_MODE = process.argv.includes('--qc');
const CPU_COUNT = os.cpus().length || 4;
const FREE_GB = os.freemem() / (1024 ** 3);
const workersArg = process.argv.find((a) => a.startsWith('--workers='));
const MAX_BY_RAM = Math.max(1, Math.floor(FREE_GB / 0.9));
const WORKERS = QC_MODE ? 1 : Math.min(workersArg ? parseInt(workersArg.split('=')[1], 10) : 8, CPU_COUNT, MAX_BY_RAM, 8);

const FPS = 24;
const DURATION = 65.5;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 1,572 frames
const BASE_PORT = 9410;

// Covers ALL 19 shots cleanly across two QC contact grids!
const QC_A = [1.8, 4.5, 7.6, 12.8, 15.8, 17.9, 20.5, 23.2, 27.6, 31.8, 34.9, 37.2, 39.2, 40.3, 43.2, 47.4];
const QC_B = [50.7, 53.0, 56.2, 58.08, 62.0];

fs.mkdirSync(QC_DIR, { recursive: true });
if (!QC_MODE) {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
}
const pageUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function spawnWorker(id) {
  const port = BASE_PORT + id;
  const userData = path.join(os.tmpdir(), `pzn3_w${id}_${process.pid}`);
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
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page' && t.url.includes('night3-animatic'));
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(250);
  }
  if (!wsUrl) { chrome.kill(); throw new Error(`Worker ${id}: CDP timeout`); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = nextId++; pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params }));
  });
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  for (let i = 0; i < 80; i++) {
    const r = await send('Runtime.evaluate', { expression: 'Boolean(window.__ready)', returnByValue: true });
    if (r.result?.value === true) break; await sleep(200);
  }
  return { send, close: () => { try { ws.close(); } catch {} try { chrome.kill(); } catch {} try { fs.rmSync(userData, { recursive: true, force: true }); } catch {} } };
}

console.log(`Platform Zero Night 3 (${DURATION}s) | CPUs: ${CPU_COUNT} | Free RAM: ${FREE_GB.toFixed(2)} GB | Workers: ${WORKERS}`);

if (QC_MODE) {
  const w = await spawnWorker(0);
  try {
    for (let i = 0; i < QC_A.length; i++) {
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${QC_A[i].toFixed(4)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      fs.writeFileSync(path.join(QC_DIR, `n3a_${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
    for (let i = 0; i < QC_B.length; i++) {
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${QC_B[i].toFixed(4)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      fs.writeFileSync(path.join(QC_DIR, `n3b_${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
  } finally { w.close(); }
  for (const [pat, out, tile] of [['n3a_%02d.jpg', 'n3_grid_1.jpg', '4x4'], ['n3b_%02d.jpg', 'n3_grid_2.jpg', '3x2']]) {
    await new Promise((resolve, reject) => {
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-pattern_type', 'sequence', '-i', path.join(QC_DIR, pat), '-vf', `scale=360:640,tile=${tile}:padding=8:color=black`, '-frames:v', '1', path.join(QC_DIR, out)], { stdio: 'inherit' });
      ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg grid exited ${code}`)));
    });
  }
  console.log('NIGHT 3 QC GRIDS DONE -> qc/n3_grid_1.jpg & qc/n3_grid_2.jpg');
} else {
  const t0 = Date.now();
  let doneCount = 0;
  const chunk = Math.ceil(TOTAL_FRAMES / WORKERS);
  console.log(`Rendering ${TOTAL_FRAMES} frames across ${WORKERS} parallel Chrome worker(s)...`);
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
        if (doneCount % 200 === 0 || doneCount === TOTAL_FRAMES) {
          const el = (Date.now() - t0) / 1000, rate = doneCount / Math.max(0.1, el), eta = (TOTAL_FRAMES - doneCount) / Math.max(0.1, rate);
          console.log(`  progress ${doneCount}/${TOTAL_FRAMES} (${((doneCount / TOTAL_FRAMES) * 100).toFixed(1)}%) · ${rate.toFixed(1)} fps · elapsed ${el.toFixed(1)}s · ETA ${eta.toFixed(0)}s`);
        }
      }
    } finally { w.close(); }
  }));

  console.log(`All ${TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s! Encoding H.264 MP4 + Night 3 layered horror SFX (afade-before-adelay, normalize=0)...`);
  const af = [
    `sine=frequency=44:duration=${DURATION},volume=0.055[d1]`,
    `sine=frequency=48.5:duration=${DURATION},volume=0.036[d2]`,
    `anoisesrc=color=brown:duration=${DURATION},lowpass=f=180,volume=0.075[rumble]`,
    // Intercom crackle opening @ 3.55s
    "anoisesrc=color=white:duration=0.45,bandpass=f=1800:width_type=h:w=1200,afade=t=out:st=0.08:d=0.37,volume=0.14,adelay=3550|3550[icrk]",
    // Filing drawer lock clack + metal slide @ 7.05s & 7.20s
    "sine=frequency=340:duration=0.08,afade=t=out:st=0.01:d=0.07,volume=0.28,adelay=7050|7050[lck]",
    "anoisesrc=color=pink:duration=0.65,bandpass=f=900:width_type=h:w=700,afade=t=out:st=0.15:d=0.50,volume=0.18,adelay=7180|7180[slide]",
    // Ledger pull & desk paper shuffles (15.1s, 17.1s, 22.1s)
    "anoisesrc=color=pink:duration=0.55,highpass=f=1100,afade=t=out:st=0.1:d=0.45,volume=0.14,adelay=15100|15100[p1]",
    "anoisesrc=color=pink:duration=0.48,highpass=f=1200,afade=t=out:st=0.08:d=0.40,volume=0.15,adelay=17100|17100[p2]",
    "anoisesrc=color=pink:duration=0.62,highpass=f=1150,afade=t=out:st=0.12:d=0.50,volume=0.18,adelay=22100|22100[pturn]",
    // Low pulse building across rows 1-6 (19.0-29.5s)
    "sine=frequency=62:duration=0.22,afade=t=out:st=0.03:d=0.19,volume=0.28,adelay=19500|19500[pl1]",
    "sine=frequency=62:duration=0.22,afade=t=out:st=0.03:d=0.19,volume=0.34,adelay=25500|25500[pl2]",
    // Faint childlike whisper breath right after JUNE VALE reveal (33.15s) inside dead silence!
    "anoisesrc=color=pink:duration=0.95,bandpass=f=1650:width_type=h:w=900,afade=t=in:st=0:d=0.20,afade=t=out:st=0.25:d=0.70,volume=0.16,adelay=33150|33150[breath]",
    // Analogue clock tick... tick... STOP! (38.35s, 39.25s, sharp halt ping @ 39.95s)
    "sine=frequency=1100:duration=0.035,afade=t=out:st=0.004:d=0.031,volume=0.32,adelay=38350|38350[tk1]",
    "sine=frequency=1050:duration=0.035,afade=t=out:st=0.004:d=0.031,volume=0.36,adelay=39250|39250[tk2]",
    "sine=frequency=280:duration=0.28,afade=t=out:st=0.02:d=0.26,volume=0.32,adelay=39950|39950[tkstop]",
    // CRT auto power-on crackle + high degauss whine @ 41.75s
    "anoisesrc=color=white:duration=0.65,bandpass=f=2200:width_type=h:w=1800,afade=t=out:st=0.1:d=0.55,volume=0.22,adelay=41750|41750[crtz]",
    "sine=frequency=1620:duration=0.45,afade=t=in:st=0:d=0.04,afade=t=out:st=0.08:d=0.37,volume=0.12,adelay=41780|41780[crtw]",
    // Sharp metallic rail CLANK right before black cut @ 57.98s!
    "sine=frequency=185:duration=0.32,afade=t=out:st=0.01:d=0.31,volume=0.58,adelay=57980|57980[clank1]",
    "sine=frequency=760:duration=0.22,afade=t=out:st=0.006:d=0.214,volume=0.42,adelay=57980|57980[clank2]",
    // HARD DEAD-SILENCE DROPS around June's whisper (3.55-6.40s) AND JUNE VALE reveal (29.85-34.05s) AND clock stop (39.95-41.70s)!
    "[d1][d2][rumble]amix=inputs=3:normalize=0,volume='if(between(t,3.55,6.40)+between(t,29.85,34.05)+between(t,39.95,41.70),0.015,1.0)':eval=frame[bed]",
    "[bed][icrk][lck][slide][p1][p2][pturn][pl1][pl2][breath][tk1][tk2][tkstop][crtz][crtw][clank1][clank2]amix=inputs=17:duration=longest:normalize=0,alimiter=limit=0.95[a]"
  ].join(';');

  await new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', [
      '-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES_DIR, 'frame_%04d.jpg'),
      '-filter_complex', af, '-map', '0:v:0', '-map', '[a]', '-t', String(DURATION),
      '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', OUT_MP4,
    ], { stdio: 'inherit' });
    ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
  });
  console.log(`DONE! ${OUT_MP4} (${(fs.statSync(OUT_MP4).size / 1024 / 1024).toFixed(2)} MB)`);
}
