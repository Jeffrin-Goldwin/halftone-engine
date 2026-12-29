// Parallel Multi-Worker Node 24 CDP Renderer — Platform Zero Night 2 ("The Empty Train", 77.7s)
// Auto-scales workers to free RAM (Math.floor(FREE_GB / 0.9), max 8).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero\\night2-animatic';
const FRAMES_DIR = path.join(ROOT, 'frames_n2');
const QC_DIR = path.join(ROOT, 'qc');
const OUT_MP4 = path.join(ROOT, 'platform-zero-night2-sfx.mp4');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const QC_MODE = process.argv.includes('--qc');
const CPU_COUNT = os.cpus().length || 4;
const FREE_GB = os.freemem() / (1024 ** 3);
const workersArg = process.argv.find((a) => a.startsWith('--workers='));
const MAX_BY_RAM = Math.max(1, Math.floor(FREE_GB / 0.9));
const WORKERS = QC_MODE ? 1 : Math.min(workersArg ? parseInt(workersArg.split('=')[1], 10) : 8, CPU_COUNT, MAX_BY_RAM, 8);

const FPS = 24;
const DURATION = 77.7;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 1,865 frames
const BASE_PORT = 9380;

const QC_A = [1.5, 4.8, 7.6, 10.6, 13.4, 17.0, 21.0, 24.4, 27.5, 30.2, 34.2, 40.3, 43.1, 46.5, 49.0, 53.0];
const QC_B = [57.5, 62.5, 66.2, 70.0, 74.5];

fs.mkdirSync(QC_DIR, { recursive: true });
if (!QC_MODE) {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
}
const pageUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function spawnWorker(id) {
  const port = BASE_PORT + id;
  const userData = path.join(os.tmpdir(), `pzn2_w${id}_${process.pid}`);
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
      const page = list.find((t) => t.type === 'page' && t.url.includes('night2-animatic'));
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

console.log(`Platform Zero Night 2 (${DURATION}s) | CPUs: ${CPU_COUNT} | Free RAM: ${FREE_GB.toFixed(2)} GB | Workers: ${WORKERS}`);

if (QC_MODE) {
  const w = await spawnWorker(0);
  try {
    for (let i = 0; i < QC_A.length; i++) {
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${QC_A[i].toFixed(4)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      fs.writeFileSync(path.join(QC_DIR, `n2a_${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
    for (let i = 0; i < QC_B.length; i++) {
      await w.send('Runtime.evaluate', { expression: `window.renderAt(${QC_B[i].toFixed(4)})`, returnByValue: true });
      const shot = await w.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
      fs.writeFileSync(path.join(QC_DIR, `n2b_${String(i).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
  } finally { w.close(); }
  for (const [pat, out, tile] of [['n2a_%02d.jpg', 'n2_grid_1.jpg', '4x4'], ['n2b_%02d.jpg', 'n2_grid_2.jpg', '3x2']]) {
    await new Promise((resolve, reject) => {
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-pattern_type', 'sequence', '-i', path.join(QC_DIR, pat), '-vf', `scale=360:640,tile=${tile}:padding=8:color=black`, '-frames:v', '1', path.join(QC_DIR, out)], { stdio: 'inherit' });
      ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg grid exited ${code}`)));
    });
  }
  console.log('NIGHT 2 QC GRIDS DONE -> qc/n2_grid_1.jpg & qc/n2_grid_2.jpg');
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

  console.log(`All ${TOTAL_FRAMES} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s! Encoding H.264 MP4 + Night 2 layered horror SFX (afade-before-adelay, normalize=0)...`);
  const af = [
    `sine=frequency=46:duration=${DURATION},volume=0.055[d1]`,
    `sine=frequency=50.5:duration=${DURATION},volume=0.038[d2]`,
    `anoisesrc=color=brown:duration=${DURATION},lowpass=f=185,volume=0.08[rumble]`,
    // CCTV rewind static burst @ 0.4s & 4.0s
    "anoisesrc=color=white:duration=1.1,bandpass=f=1700:width_type=h:w=1300,afade=t=out:st=0.2:d=0.9,volume=0.14,adelay=400|400[cctv1]",
    "anoisesrc=color=white:duration=0.7,bandpass=f=1900:width_type=h:w=1400,afade=t=out:st=0.1:d=0.6,volume=0.16,adelay=4000|4000[cctv2]",
    // Gate 4 padlock clank @ 10.2s + CRT beep @ 13.0s
    "sine=frequency=260:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.24,adelay=10200|10200[clank]",
    "sine=frequency=920:duration=0.08,afade=t=out:st=0.01:d=0.07,volume=0.14,adelay=13000|13000[crtb]",
    // 12:16 AM ping @ 15.2s + heavy train rumble & brake hiss (19.3–24.5s)
    "sine=frequency=520:duration=0.35,afade=t=out:st=0.02:d=0.33,volume=0.22,adelay=15200|15200[p0ping]",
    "sine=frequency=60:duration=4.2,afade=t=in:st=0:d=0.4,afade=t=out:st=2.8:d=1.4,volume=0.28,adelay=19300|19300[trhit]",
    "anoisesrc=color=pink:duration=1.6,bandpass=f=2400:width_type=h:w=900,afade=t=out:st=0.4:d=1.2,volume=0.14,adelay=21500|21500[brake]",
    // Unplugged intercom click + faint static hiss @ 31.8s
    "sine=frequency=1300:duration=0.04,afade=t=out:st=0.004:d=0.036,volume=0.26,adelay=31800|31800[iclick]",
    "anoisesrc=color=white:duration=1.8,bandpass=f=1500:width_type=h:w=1200,afade=t=out:st=0.4:d=1.4,volume=0.10,adelay=31850|31850[istatic]",
    // Heartbeat thumps during memory flash (45.2, 46.2, 49.0, 50.0s)
    "sine=frequency=58:duration=0.16,afade=t=out:st=0.02:d=0.14,volume=0.42,adelay=45200|45200[hb1]",
    "sine=frequency=52:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.34,adelay=45420|45420[hb2]",
    "sine=frequency=58:duration=0.16,afade=t=out:st=0.02:d=0.14,volume=0.48,adelay=49000|49000[hb3]",
    "sine=frequency=52:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.38,adelay=49220|49220[hb4]",
    // Intercom flatline dead click @ 55.2s + paper rustle @ 65.0s + childlike whisper breath @ 70.8s
    "sine=frequency=980:duration=0.06,afade=t=out:st=0.006:d=0.054,volume=0.26,adelay=55200|55200[deadclk]",
    "anoisesrc=color=pink:duration=0.6,highpass=f=1200,afade=t=out:st=0.1:d=0.5,volume=0.14,adelay=65000|65000[paper]",
    "anoisesrc=color=pink:duration=0.9,bandpass=f=1600:width_type=h:w=900,afade=t=in:st=0:d=0.18,afade=t=out:st=0.2:d=0.7,volume=0.14,adelay=70800|70800[breath]",
    // HARD DEAD-SILENCE DROPS right around June's two intercom whispers (39.3–41.7s & 51.3–55.0s)!
    "[d1][d2][rumble]amix=inputs=3:normalize=0,volume='if(between(t,39.3,41.7)+between(t,51.3,55.0),0.015,1.0)':eval=frame[bed]",
    "[bed][cctv1][cctv2][clank][crtb][p0ping][trhit][brake][iclick][istatic][hb1][hb2][hb3][hb4][deadclk][paper][breath]amix=inputs=17:duration=longest:normalize=0,alimiter=limit=0.95[a]"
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
