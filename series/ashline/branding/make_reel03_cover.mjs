// Generate bright, grid-safe 1080x1920 Instagram Reel / Shorts cover for ASHLINE Day 3 ("Two Voices")
// Keeps ALL text & focal art strictly inside center 1080x1080 safe square (y=440..1480)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const epUrl = pathToFileURL(path.join(REPO, 'series/ashline/episodes/day3/index.html')).href;
const outBg = path.join(REPO, 'series/ashline/branding/_r3_bg.jpg');
const outHtml = path.join(REPO, 'series/ashline/branding/_r3_cover.html');
const outJpg = path.join(REPO, 'series/ashline/branding/reel03-cover.jpg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shotPage(url, beforeJs, outFile) {
  const port = 9602;
  const ud = path.join(os.tmpdir(), `r3cov_${process.pid}_${Math.random().toString(36).slice(2)}`);
  fs.mkdirSync(ud, { recursive: true });
  const ch = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
    '--disable-gpu-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-webgl', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--hide-scrollbars', `--user-data-dir=${ud}`,
    `--remote-debugging-port=${port}`, '--window-size=1080,1920', url,
  ], { stdio: 'ignore' });
  let wsUrl;
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(200);
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nid = 1;
  const pend = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const { res } = pend.get(m.id); pend.delete(m.id); res(m.result); }
  });
  const send = (m, p = {}) => new Promise((res) => {
    const id = nid++; pend.set(id, { res }); ws.send(JSON.stringify({ id, method: m, params: p }));
  });
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await sleep(600);
  if (beforeJs) await send('Runtime.evaluate', { expression: beforeJs, returnByValue: true });
  await sleep(300);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
  fs.writeFileSync(outFile, Buffer.from(s.data, 'base64'));
  ws.close(); ch.kill();
  try { fs.rmSync(ud, { recursive: true, force: true }); } catch {}
}

await shotPage(
  epUrl,
  "window.renderAt(0.5); ['hud','caption-bar','speaker-tag','vote-receipt'].forEach(id=>{const el=document.getElementById(id); if(el) el.style.display='none';});",
  outBg,
);
const b64 = `data:image/jpeg;base64,${fs.readFileSync(outBg).toString('base64')}`;
fs.writeFileSync(outHtml, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#0E0F14;font-family:Impact,'Arial Black',sans-serif;}
  .bg{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;filter:saturate(1.12) contrast(1.04);}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg, rgba(14,10,16,0.40) 0%, rgba(14,10,16,0.16) 28%, rgba(14,10,16,0.10) 58%, rgba(14,10,16,0.62) 100%);}
  .brand{position:absolute;left:50%;top:268px;transform:translateX(-50%);background:#0E0F14;color:#FFD166;border:5px solid #0E0F14;box-shadow:0 0 0 3px #FFD166, 8px 8px 0 #0E0F14;padding:9px 28px;font-family:'Arial Black',sans-serif;font-size:24px;letter-spacing:3.2px;white-space:nowrap;}
  .hero{position:absolute;left:0;right:0;top:372px;text-align:center;}
  .day{display:inline-block;background:#FFD166;color:#0E0F14;border:6px solid #0E0F14;box-shadow:8px 8px 0 #0E0F14;padding:6px 22px;font-family:'Arial Black',sans-serif;font-size:24px;letter-spacing:2px;transform:rotate(-1.2deg);margin-bottom:4px;}
  .dot{display:inline-block;width:13px;height:13px;border-radius:50%;background:#E63946;margin-right:10px;vertical-align:middle;}
  .logo{font-size:158px;line-height:0.88;letter-spacing:4px;color:#FFFDF8;-webkit-text-stroke:12px #0E0F14;paint-order:stroke fill;text-shadow:-10px -4px 0 #FF1E8E, 10px 4px 0 #00E5FF, 0 14px 0 #0E0F14;transform:rotate(-2deg);}
  .hook{display:inline-block;margin-top:6px;background:#D83A34;color:#FFFFFF;border:7px solid #0E0F14;box-shadow:9px 9px 0 #0E0F14;padding:9px 26px;font-family:'Arial Black',sans-serif;font-size:32px;letter-spacing:1.1px;transform:rotate(0.8deg);}
  .foot{position:absolute;left:50%;top:1215px;transform:translateX(-50%);background:#0E0F14;color:#F0EAD8;border:5px solid #FFD166;box-shadow:0 0 0 4px #0E0F14, 8px 8px 0 #0E0F14;padding:11px 28px;font-family:'Arial Black',sans-serif;font-size:23px;letter-spacing:2px;white-space:nowrap;}
</style></head><body>
  <img class="bg" src="${b64}"/>
  <div class="shade"></div>
  <div class="brand">HALFTONE STUDIO</div>
  <div class="hero">
    <div class="day"><span class="dot"></span>DAY 3 / 7 · TWO VOICES</div>
    <div class="logo">ASHLINE</div>
    <div class="hook">BOTH RADIOS RANG AT ONCE.</div>
  </div>
  <div class="foot">2.5D COMIC THRILLER · YOU DECIDE DAY 4</div>
</body></html>`, 'utf8');

await shotPage(pathToFileURL(outHtml).href, null, outJpg);
fs.rmSync(outBg, { force: true });
fs.rmSync(outHtml, { force: true });
console.log('SAVED', outJpg, `${Math.round(fs.statSync(outJpg).size / 1024)} KB`);
