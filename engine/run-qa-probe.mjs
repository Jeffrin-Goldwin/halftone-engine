// Reusable Multi-Frame Deterministic Spatial & Overlay QA Probe Runner (Node 24 CDP)
// Captures 3 frames per shot (start+0.2s, mid, end-0.2s), runs window.__qaProbeAt(t),
// checks motion delta (t -> t+0.25s) via screenshot bytes + scene signature,
// and generates labeled QC contact grids + qc/qa_probe_report.json.
//
// Usage:
//   node Trial/shared/run-qa-probe.mjs --dir "Trial/oddstories-night1-25d"
//   node Trial/shared/run-qa-probe.mjs --dir "Trial/Platform Zero/night3-animatic"
//   node Trial/shared/run-qa-probe.mjs --dir "Trial/oddstories-night1-25d" --fault-test
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FONT_PATH = 'C\\:/Windows/Fonts/arialbd.ttf';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  const eq = process.argv.find((a) => a.startsWith(`${flag}=`));
  return eq ? eq.slice(flag.length + 1) : fallback;
}

const dirArg = getArg('--dir');
if (!dirArg) {
  console.error('Usage: node Trial/shared/run-qa-probe.mjs --dir <episodeDir> [--html index.html] [--fault-test]');
  process.exit(1);
}

const EP_DIR = path.resolve(dirArg);
const HTML_FILE = getArg('--html', 'index.html');
const OUT_DIR = path.resolve(getArg('--out-dir', path.join(EP_DIR, 'qc')));
const SHOTS_DIR = path.join(OUT_DIR, 'qa_shots');
const PORT = parseInt(getArg('--port', '9490'), 10);
const FAULT_TEST = process.argv.includes('--fault-test');
const FAULT_ACTOR = getArg('--fault-actor', '');
const REPORT_NAME = FAULT_TEST ? 'qa_probe_fault_test.json' : 'qa_probe_report.json';

fs.mkdirSync(SHOTS_DIR, { recursive: true });
for (const f of fs.readdirSync(SHOTS_DIR)) {
  if (f.endsWith('.jpg')) fs.rmSync(path.join(SHOTS_DIR, f), { force: true });
}

const pageUrl = pathToFileURL(path.join(EP_DIR, HTML_FILE)).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha1 = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12);

async function openChrome() {
  const userData = path.join(os.tmpdir(), `vg_qa_${process.pid}_${PORT}`);
  fs.rmSync(userData, { recursive: true, force: true });
  fs.mkdirSync(userData, { recursive: true });

  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
    '--disable-gpu-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-webgl', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--hide-scrollbars', `--user-data-dir=${userData}`,
    `--remote-debugging-port=${PORT}`, '--window-size=1080,1920', pageUrl,
  ], { stdio: 'ignore' });

  let wsUrl = null;
  const htmlBase = path.basename(HTML_FILE);
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page' && t.url.includes(htmlBase));
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(250);
  }
  if (!wsUrl) { chrome.kill(); throw new Error(`Chrome CDP timeout on port ${PORT} for ${pageUrl}`); }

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
    const mid = nextId++;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const evalVal = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error(`Page eval error: ${r.exceptionDetails.text || JSON.stringify(r.exceptionDetails)}`);
    }
    return r.result?.value;
  };

  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  for (let i = 0; i < 80; i++) {
    const ready = await evalVal('Boolean(window.__ready)');
    if (ready === true) break;
    await sleep(200);
  }

  return {
    send,
    evalVal,
    close: () => {
      try { ws.close(); } catch {}
      try { chrome.kill(); } catch {}
      try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
    },
  };
}

function buildSamplePoints(shots) {
  const samples = [];
  for (const sh of shots) {
    const start = Number(sh.start ?? sh.s ?? 0);
    const end = Number(sh.end ?? sh.e ?? start + 1);
    const dur = Math.max(0.1, end - start);
    const id = sh.id ?? sh.shotId ?? `shot_${samples.length + 1}`;
    const label = sh.kind || sh.label || sh.b1 || '';
    if (dur < 1.1) {
      samples.push({ shotId: id, label, phase: 'mid', t: start + dur * 0.5, start, end, dur });
    } else {
      const pad = Math.min(0.25, dur * 0.15);
      samples.push({ shotId: id, label, phase: 'start', t: start + pad, start, end, dur });
      samples.push({ shotId: id, label, phase: 'mid', t: start + dur * 0.5, start, end, dur });
      samples.push({ shotId: id, label, phase: 'end', t: end - pad, start, end, dur });
    }
  }
  return samples;
}

function makeLabeledGrid(items, outPath, cols = 4, rows = 4) {
  return new Promise((resolve, reject) => {
    const hasFont = fs.existsSync('C:\\Windows\\Fonts\\arialbd.ttf');
    const args = ['-y', '-v', 'error'];
    const filters = [];
    items.forEach((it, idx) => {
      args.push('-i', it.file);
      const safe = `S${it.shotId} ${it.phase} t=${it.t.toFixed(1)}s${it.flagCount ? ' [' + it.flagCount + '!]' : ''}`
        .replace(/[:'\\]/g, ' ');
      const color = it.critical ? 'red' : it.flagCount > 0 ? 'yellow' : 'lime';
      if (hasFont) {
        filters.push(`[${idx}:v]scale=320:568,drawbox=x=0:y=0:w=320:h=34:color=black@0.82:t=fill,drawtext=fontfile='${FONT_PATH}':text='${safe}':fontcolor=${color}:fontsize=18:x=8:y=8[v${idx}]`);
      } else {
        filters.push(`[${idx}:v]scale=320:568[v${idx}]`);
      }
    });
    const slots = cols * rows;
    const padCount = Math.max(0, slots - items.length);
    let concatInputs = items.map((_, i) => `[v${i}]`).join('');
    for (let p = 0; p < padCount; p++) {
      filters.push(`color=c=black:s=320x568:d=1[b${p}]`);
      concatInputs += `[b${p}]`;
    }
    filters.push(`${concatInputs}xstack=inputs=${slots}:layout=${buildLayout(cols, rows)}[out]`);
    args.push('-filter_complex', filters.join(';'), '-map', '[out]', '-frames:v', '1', outPath);
    const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
    ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg grid failed (${code})`))));
  });
}

function buildLayout(cols, rows) {
  const parts = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      parts.push(`${c * 320}_${r * 568}`);
    }
  }
  return parts.join('|');
}

const session = await openChrome();
try {
  const hasQA = await session.evalVal('Boolean(window.ComicQA && window.__qaProbeAt)');
  if (!hasQA) {
    throw new Error(`Episode ${path.join(EP_DIR, HTML_FILE)} does not expose window.ComicQA / window.__qaProbeAt. Wire Trial/shared/qa-probe.js first.`);
  }

  // Pull shots list straight from the loaded page's story global
  const storyMeta = await session.evalVal(`(() => {
    const candidates = [window.STORY, window.NIGHT1_STORY, window.PZ_NIGHT3, window.PZ_NIGHT2, window.PZ_NIGHT1, window.PZ_STORY, window.EPISODE];
    let s = candidates.find((c) => c && Array.isArray(c.shots)) || null;
    if (!s) {
      for (const k of Object.keys(window)) {
        if ((k.includes('STORY') || k.includes('NIGHT')) && window[k] && Array.isArray(window[k].shots)) {
          s = window[k]; break;
        }
      }
    }
    if (!s || !Array.isArray(s.shots)) return null;
    return {
      duration: s.duration || null,
      fps: s.fps || 24,
      shots: s.shots.map((sh) => ({
        id: sh.id,
        kind: sh.kind || sh.scene || '',
        start: sh.start ?? sh.s ?? 0,
        end: sh.end ?? sh.e ?? 0,
        b1: sh.b1 || '',
      })),
    };
  })()`);
  if (!storyMeta || !storyMeta.shots.length) {
    throw new Error('Could not read window.STORY.shots from loaded page.');
  }

  const samples = buildSamplePoints(storyMeta.shots);
  console.log(`QA Probe: ${path.basename(EP_DIR)} | ${storyMeta.shots.length} shots | ${samples.length} sample frames${FAULT_TEST ? ' | FAULT-TEST MODE' : ''}`);

  const results = [];
  const allIssues = [];
  let faultInjected = false;

  for (let i = 0; i < samples.length; i++) {
    const sp = samples[i];
    await session.evalVal(`window.renderAt(${sp.t.toFixed(4)})`);

    // Synthetic fault injection for verification testing only (never touches source files!)
    if (FAULT_TEST && !faultInjected && sp.phase === 'mid') {
      const injected = await session.evalVal(`(() => {
        const cap = document.querySelector('#caption-bar');
        const hud = document.querySelector('#hud');
        if (cap && hud) {
          cap.style.opacity = '1';
          hud.style.opacity = '1';
          const spEl = document.querySelector('#caption-bar > span');
          if (spEl && !spEl.textContent.trim()) spEl.textContent = 'FAULT TEST CAPTION';
          cap.dataset.origTop = cap.style.top || '';
          cap.style.top = hud.getBoundingClientRect().top + 'px';
        }
        const actorId = ${JSON.stringify(FAULT_ACTOR)};
        let floated = false;
        if (actorId && window.ComicQA.debugOffsetActorY) {
          floated = window.ComicQA.debugOffsetActorY(actorId, 0.35);
        }
        return { floated, hudMoved: Boolean(cap && hud) };
      })()`);
      if (injected.floated || injected.hudMoved) {
        faultInjected = true;
        console.log(`  [FAULT-TEST injected at S${sp.shotId} t=${sp.t.toFixed(2)}s]:`, injected);
      }
    }

    const probeData = await session.evalVal('window.ComicQA.probe()');
    const shotBuf = Buffer.from((await session.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 })).data, 'base64');
    const frameFile = path.join(SHOTS_DIR, `s${String(sp.shotId).padStart(2, '0')}_${sp.phase}.jpg`);
    fs.writeFileSync(frameFile, shotBuf);
    const frameHash = sha1(shotBuf);

    // Motion / dead-frame check at midpoint (compare t vs t+0.25s)
    let motionOk = true;
    let motionNote = '';
    if (sp.phase === 'mid' && !probeData.allowStatic && sp.dur >= 0.9 && !FAULT_TEST) {
      const t2 = Math.min(sp.end - 0.05, sp.t + 0.25);
      const sig1 = await session.evalVal('window.ComicQA.getMotionSignature()');
      await session.evalVal(`window.renderAt(${t2.toFixed(4)})`);
      const sig2 = await session.evalVal('window.ComicQA.getMotionSignature()');
      const shotBuf2 = Buffer.from((await session.send('Page.captureScreenshot', { format: 'jpeg', quality: 75 })).data, 'base64');
      const hash2 = sha1(shotBuf2);
      if (sig1 === sig2 && frameHash === hash2) {
        motionOk = false;
        motionNote = `Identical visual hash & motion signature between t=${sp.t.toFixed(2)}s and t=${t2.toFixed(2)}s.`;
        probeData.issues.push({
          type: 'frozen_frame',
          severity: 'minor',
          target: `shot_${sp.shotId}`,
          metric: { t1: sp.t, t2, hash: frameHash },
          message: motionNote,
          whatToChange: 'Add subtle camera push, breathing, blink, grain drift, or animated prop motion.',
        });
      }
    }

    for (const iss of probeData.issues) {
      allIssues.push({ shotId: sp.shotId, phase: sp.phase, t: Number(sp.t.toFixed(2)), ...iss });
    }

    results.push({
      shotId: sp.shotId,
      label: sp.label,
      phase: sp.phase,
      t: Number(sp.t.toFixed(2)),
      mode: probeData.mode,
      file: frameFile,
      hash: frameHash,
      motionOk,
      actorCount: probeData.actorCount,
      issueCount: probeData.issues.length,
      criticalCount: probeData.issues.filter((x) => x.severity === 'critical').length,
      captionText: probeData.captionText,
      issues: probeData.issues,
    });
  }

  // Build labeled contact grids (16 tiles per sheet) for normal runs
  const grids = [];
  if (!FAULT_TEST) {
    const midItems = results.filter((r) => r.phase === 'mid');
    for (let g = 0; g < midItems.length; g += 16) {
      const slice = midItems.slice(g, g + 16).map((r) => ({
        file: r.file,
        shotId: r.shotId,
        phase: r.phase,
        t: r.t,
        flagCount: r.issueCount,
        critical: r.criticalCount > 0,
      }));
      const gridPath = path.join(OUT_DIR, `qa_grid_mid_${Math.floor(g / 16) + 1}.jpg`);
      await makeLabeledGrid(slice, gridPath, 4, Math.min(4, Math.ceil(slice.length / 4)));
      grids.push(gridPath);
    }
  }

  const counts = {
    critical: allIssues.filter((x) => x.severity === 'critical').length,
    major: allIssues.filter((x) => x.severity === 'major').length,
    minor: allIssues.filter((x) => x.severity === 'minor').length,
  };
  const report = {
    validationMethod: 'Deterministic Three.js Spatial & Overlay QA Probe',
    episodeDir: EP_DIR,
    htmlFile: HTML_FILE,
    generatedAt: new Date().toISOString(),
    faultTest: FAULT_TEST,
    durationSec: storyMeta.duration,
    shotCount: storyMeta.shots.length,
    sampleCount: samples.length,
    counts,
    readyForMultiAgentReview: counts.critical === 0,
    grids,
    issues: allIssues,
    samples: results.map(({ file, ...rest }) => ({ ...rest, file: path.relative(EP_DIR, file) })),
  };

  const reportPath = path.join(OUT_DIR, REPORT_NAME);
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log(`Done -> ${path.relative(process.cwd(), reportPath)}`);
  console.log(`Issues: critical=${counts.critical} major=${counts.major} minor=${counts.minor} | grids=${grids.length}`);
  if (allIssues.length > 0) {
    for (const iss of allIssues.slice(0, 15)) {
      console.log(`  [${iss.severity.toUpperCase()}] S${iss.shotId} (${iss.phase}, t=${iss.t}s) ${iss.type}: ${iss.message}`);
    }
    if (allIssues.length > 15) console.log(`  ... +${allIssues.length - 15} more in JSON report`);
  }
} finally {
  session.close();
}
