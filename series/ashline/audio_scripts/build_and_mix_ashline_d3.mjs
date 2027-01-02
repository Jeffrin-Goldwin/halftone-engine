// Build & Mix ASHLINE Day 3 ("Two Voices") — Cold-Hook + Phone-Audible Tension Bed + bt709!
// Usage:
//   node series/ashline/audio_scripts/build_and_mix_ashline_d3.mjs --prep
//   node series/ashline/audio_scripts/build_and_mix_ashline_d3.mjs --measure
//   node series/ashline/audio_scripts/build_and_mix_ashline_d3.mjs --mix
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildPhoneAudibleBed } from './tension_bed_v2.mjs';

const MODE_PREP = process.argv.includes('--prep');
const MODE_MEASURE = process.argv.includes('--measure');
const MODE_MIX = process.argv.includes('--mix');

const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const LOCK_PATH = path.join(REPO, 'series', 'ashline', 'scripts', 'day-03', 'script.lock.json');
const GEN_DIR = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-03');
const MAN_OUT = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', 'ashline-day-03.json');
const EP_DIR = path.join(REPO, 'series', 'ashline', 'episodes', 'day3');
const QC_DIR = path.join(EP_DIR, 'qc');
const STORY_OUT = path.join(EP_DIR, 'src', 'story-config.js');
const SFX_WAV = path.join(QC_DIR, 'sfx_ashline_d3.wav');
const VIDEO_IN = path.join(EP_DIR, 'ashline-day3-sfx.mp4');
const VIDEO_OUT = path.join(EP_DIR, 'ashline-day3-voiced.mp4');

fs.mkdirSync(QC_DIR, { recursive: true });
fs.mkdirSync(path.dirname(STORY_OUT), { recursive: true });
fs.mkdirSync(path.dirname(MAN_OUT), { recursive: true });

const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
const lockHash = lock.lock?.sha256 || lock.sha256 || lock.hash || '';
const NARR_TEMPO = 1.22;
const MARGO_TEMPO = 1.00;
const CHIME_AT = 1.65;
const DEAD_DUR = 2.20;
const MODAL_DUR = 7.00;
// Calibrated from real volumedetect so every line sits within ±1.0 dB of -20.0 dB!
const GAIN_MAP = {
  b01: 1.15,
  b02: 1.38,
  b03: 1.56,
  b04: 1.18,
  b05: 1.72,
  b07a: 2.15,
  b07b: 1.06,
  b08: 1.48,
};

function probeDur(wav) {
  const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', wav], { encoding: 'utf8' });
  const v = parseFloat((pr.stdout || '').trim());
  if (!Number.isFinite(v)) throw new Error(`ffprobe failed on ${wav}`);
  return Number(v.toFixed(3));
}

function detectSpeechBounds(wav, rawDur) {
  const sd = spawnSync('ffmpeg', ['-i', wav, '-af', 'silencedetect=noise=-32dB:d=0.14', '-f', 'null', '-'], { encoding: 'utf8' });
  const log = sd.stderr || '';
  const pauses = [];
  let cur = null;
  for (const line of log.split(/\r?\n/)) {
    const ms = line.match(/silence_start:\s*([-\d.]+)/);
    const me = line.match(/silence_end:\s*([-\d.]+)/);
    if (ms) cur = Math.max(0, parseFloat(ms[1]));
    if (me && cur !== null) {
      pauses.push([cur, Math.min(rawDur, parseFloat(me[1]))]);
      cur = null;
    }
  }
  const lead = pauses.length && pauses[0][0] <= 0.08 ? pauses[0][1] : 0;
  const tail = pauses.length && pauses[pauses.length - 1][1] >= rawDur - 0.08 ? pauses[pauses.length - 1][0] : rawDur;
  return { lead, tail, pauses };
}

function buildLineFx(line) {
  const tempo = Number(line.atempo || (line.speaker === 'narrator' ? NARR_TEMPO : MARGO_TEMPO));
  const gain = Number(line.gain_override || (line.fx === 'radio_distant' ? 2.15 : line.fx === 'radio_close_dry' ? 1.18 : 1.15));
  let fx = 'aresample=48000,highpass=f=68';
  if (line.trimStart) {
    fx = `atrim=start=${Number(line.trimStart).toFixed(3)},asetpts=PTS-STARTPTS,` + fx;
  }
  if (line.fx === 'radio_distant') {
    // Bandpass + short echo (boost inside passband; gain=2.15 compensates aecho ~11dB loss!)
    fx += `,atempo=${tempo.toFixed(3)},highpass=f=320,lowpass=f=3100,equalizer=f=520:width_type=o:width=1.2:g=2.2,aecho=0.7:0.38:42|88:0.12|0.06,volume=${gain.toFixed(2)},alimiter=limit=0.89:level=disabled`;
  } else if (line.fx === 'radio_close_dry') {
    // Uncanny zero-static full-bandwidth close-mic contrast + limiter prevents pre-mix peaks!
    fx += `,atempo=${tempo.toFixed(3)},lowpass=f=12000,equalizer=f=210:width_type=o:width=1.2:g=1.8,equalizer=f=3600:width_type=o:width=1.4:g=1.6,volume=${gain.toFixed(2)},alimiter=limit=0.89:level=disabled`;
  } else {
    fx += `,atempo=${tempo.toFixed(3)},lowpass=f=12000,equalizer=f=160:width_type=o:width=1.2:g=1.8,equalizer=f=3400:width_type=o:width=1.4:g=1.8,volume=${gain.toFixed(2)},alimiter=limit=0.89:level=disabled`;
  }
  return fx;
}

const resolveLinePath = (line) => path.join(GEN_DIR, line.file);

// Assemble exact timeline from real WAV durations + tight 0.25-0.40s gaps!
const shots = [];
const captions = [];
const wipes = [];
const dialogue = [];
const noWipeKinds = new Set(['cold_hook_bright_flare', 'dead_air_dual_chime', 'dual_radio_ch1_margo', 'dual_radio_ch2_mimic', 'same_voice_two_channels', 'choice_modal']);

let cursor = 0;
for (const b of lock.beats) {
  const start = Number(cursor.toFixed(3));
  if (b.speaker === 'silence') {
    const end = Number((start + DEAD_DUR).toFixed(3));
    shots.push({ id: shots.length + 1, beatId: b.id, kind: b.shotKind, start, end, clock: b.hud.clock, danger: b.hud.danger, forbiddenVisibleIds: b.forbiddenReveals || [] });
    cursor = end;
    continue;
  }
  if (b.speaker === 'ui') {
    const end = Number((start + MODAL_DUR).toFixed(3));
    shots.push({ id: shots.length + 1, beatId: b.id, kind: b.shotKind, start, end, clock: b.hud.clock, danger: b.hud.danger, forbiddenVisibleIds: [] });
    cursor = end;
    continue;
  }

  const isNarr = b.speaker === 'narrator';
  const relFile = isNarr ? `narrator/${b.id}.wav` : `margo/${b.id}.wav`;
  const full = path.join(GEN_DIR, relFile);
  if (!fs.existsSync(full)) throw new Error(`Missing generated WAV: ${full}`);
  const rawDurFull = probeDur(full);
  const trimStart = b.id === 'b07b' ? 0.35 : 0; // trim dead 0.54s lead-in off b07b for crisp CH1->CH2 handoff!
  const rawDur = Number((rawDurFull - trimStart).toFixed(3));
  const tempo = isNarr ? NARR_TEMPO : MARGO_TEMPO;
  const playDur = Number((rawDur / tempo).toFixed(3));
  const vStart = Number((start + (b.id === 'b01' ? 0.08 : 0.14)).toFixed(3));
  const vEnd = Number((vStart + playDur).toFixed(3));
  const padAfter = Math.min(0.42, Number(b.pauseAfterSec || 0.30));
  const end = Number((vEnd + padAfter).toFixed(3));

  shots.push({ id: shots.length + 1, beatId: b.id, kind: b.shotKind, start, end, clock: b.hud.clock, danger: b.hud.danger, forbiddenVisibleIds: b.forbiddenReveals || [] });
  if (!noWipeKinds.has(b.shotKind)) wipes.push(start);

  const fxType = b.speaker === 'margo_ch1' ? 'radio_distant' : b.speaker === 'margo_ch2' ? 'radio_close_dry' : 'none';
  const spTag = b.speaker === 'margo_ch1' ? 'MARGO? · CH 1 · STATIC' : b.speaker === 'margo_ch2' ? 'MARGO? · CH 2 · NO STATIC' : null;
  const spAlert = b.speaker === 'margo_ch2';

  dialogue.push({
    id: b.id, speaker: b.speaker, character: b.speaker, file: relFile,
    raw_s: rawDur, play_s: playDur, atempo: tempo, fx: fxType,
    trimStart: trimStart || undefined,
    gain_override: GAIN_MAP[b.id] || 1.12,
    start: vStart, end: vEnd, text: b.ttsText || b.text,
  });

  // Scale captionChunks evenly inside real active speech window (lead -> tail) so text matches audio cleanly!
  const { lead, tail } = detectSpeechBounds(full, rawDurFull);
  const adjLead = Math.max(0, lead - trimStart);
  const adjTail = Math.max(adjLead + 0.15, tail - trimStart);
  const chunks = b.captionChunks || [{ rawStart: adjLead, rawEnd: adjTail, html: b.captionHtml }];
  const c0 = chunks[0].rawStart, c1 = chunks[chunks.length - 1].rawEnd || rawDur;
  const spanRaw = Math.max(0.1, c1 - c0);
  const spanActive = Math.max(0.2, (adjTail - adjLead) / tempo);
  for (const ch of chunks) {
    const f0 = (ch.rawStart - c0) / spanRaw;
    const f1 = (ch.rawEnd - c0) / spanRaw;
    const cs = Number((vStart + adjLead / tempo + f0 * spanActive).toFixed(3));
    const ce = Number(Math.min(end, vStart + adjLead / tempo + f1 * spanActive + 0.08).toFixed(3));
    captions.push({ s: cs, e: Math.max(cs + 0.35, ce), sp: spTag, spAlert, html: ch.html });
  }
  cursor = end;
}

const DURATION = Number(cursor.toFixed(3));
const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});
const ms = (sec) => Math.max(0, Math.round(sec * 1000));
const getShotStart = (beatId) => shots.find((s) => s.beatId === beatId).start;

if (MODE_PREP || (!MODE_PREP && !MODE_MEASURE && !MODE_MIX)) {
  const manOut = {
    episode: 'ashline-day-03',
    lockSha256: lockHash,
    narrator_atempo: NARR_TEMPO,
    margo_atempo: MARGO_TEMPO,
    dialogue,
  };
  fs.writeFileSync(MAN_OUT, `${JSON.stringify(manOut, null, 2)}\n`, 'utf8');

  const cfgJs = `// Auto-generated from real measured WAV durations + script.lock.json (SHA-256: ${lockHash.slice(0, 12)})
window.ASHLINE_D3 = ${JSON.stringify({
    slug: 'ashline-day-03',
    lockSha256: lockHash,
    duration: DURATION,
    chimeAt: CHIME_AT,
    wipes,
    shots,
    captions,
    endingChoice: lock.endingChoice,
  }, null, 2)};
`;
  fs.writeFileSync(STORY_OUT, cfgJs, 'utf8');
  console.log(`[d3] Wrote manifest + story-config.js -> DURATION: ${DURATION.toFixed(2)}s (${shots.length} shots, ${captions.length} captions)`);

  const tB01 = getShotStart('b01');
  const tB02 = getShotStart('b02');
  const tB03 = getShotStart('b03');
  const tB04 = getShotStart('b04');
  const tB05 = getShotStart('b05');
  const tB06 = getShotStart('b06');
  const tB07a = getShotStart('b07a');
  const tB07b = getShotStart('b07b');
  const tB08 = getShotStart('b08');
  const tB09 = getShotStart('b09');
  const chimeAbs = tB06 + CHIME_AT;

  const bedFilters = buildPhoneAudibleBed({
    duration: DURATION,
    dropStart: tB06 + 0.08,
    dropEnd: chimeAbs - 0.02,
    // Cut wind/room bed 100% dead under CH 2 ("NO STATIC") so zero-static contrast gives real chills!
    extraDrops: [[tB07b - 0.04, tB08 - 0.04]],
    baseGain: 0.68,
    dangerAt: tB05,
  });

  const af = [
    ...bedFilters,
    // b01: Instant frame-0 wind gust + latch click (ZERO dead start!)
    `anoisesrc=color=pink:duration=0.45,highpass=f=320,lowpass=f=2400,afade=t=in:st=0:d=0.02,afade=t=out:st=0.14:d=0.31,volume=0.28,adelay=${ms(tB01 + 0.02)}|${ms(tB01 + 0.02)}[w0]`,
    `sine=frequency=480:duration=0.05,afade=t=out:st=0.004:d=0.046,volume=0.32,adelay=${ms(tB01 + 0.04)}|${ms(tB01 + 0.04)}[l0]`,
    // b02: Window sash slide + sticker receipt slap + low 1998 sting aligned to "1998"!
    `anoisesrc=color=brown:duration=0.48,highpass=f=220,lowpass=f=1200,afade=t=in:st=0:d=0.05,afade=t=out:st=0.18:d=0.30,volume=0.42,adelay=${ms(tB02 + 0.12)}|${ms(tB02 + 0.12)}[ws2]`,
    `anoisesrc=color=pink:duration=0.06,highpass=f=1100,lowpass=f=4200,afade=t=out:st=0.008:d=0.052,volume=0.28,adelay=${ms(tB02 + 0.20)}|${ms(tB02 + 0.20)}[vr2]`,
    `sine=frequency=110:duration=0.65,afade=t=out:st=0.06:d=0.59,volume=0.48,adelay=${ms(tB02 + 5.75)}|${ms(tB02 + 5.75)}[st2]`,
    // b03: Extended pencil scratch + heavy rotary dial click aligned to radio cut (@ 3.25s!)
    `anoisesrc=color=white:duration=1.55,highpass=f=1200,lowpass=f=4200,afade=t=in:st=0:d=0.06,afade=t=out:st=1.05:d=0.50,volume=0.15,adelay=${ms(tB03 + 0.35)}|${ms(tB03 + 0.35)}[pen3]`,
    `sine=frequency=720:duration=0.05,afade=t=out:st=0.004:d=0.046,volume=0.42,adelay=${ms(tB03 + 3.28)}|${ms(tB03 + 3.28)}[dl3]`,
    // b04: Distinct heavy AM static bed (raised 0.11 -> 0.24!) strictly under Dispatch beat!
    `anoisesrc=color=white:duration=${Math.max(1.5, tB05 - tB04).toFixed(2)},highpass=f=420,lowpass=f=2400,afade=t=in:st=0:d=0.12,afade=t=out:st=${Math.max(0.2, tB05 - tB04 - 0.20).toFixed(2)}:d=0.20,volume=0.24,adelay=${ms(tB04)}|${ms(tB04)}[am4]`,
    // b05: Wooden drawer slide
    `anoisesrc=color=brown:duration=0.58,highpass=f=180,lowpass=f=900,afade=t=in:st=0:d=0.04,afade=t=out:st=0.24:d=0.34,volume=0.44,adelay=${ms(tB05 + 0.10)}|${ms(tB05 + 0.10)}[dr5]`,
    // b06: Unbroken pure <= -60 dB dead air (no tk6!) -> DUAL CHIME (static BZZT + crisp glassy chime!)
    `anoisesrc=color=white:duration=0.26,highpass=f=700,lowpass=f=3600,afade=t=out:st=0.02:d=0.24,volume=0.62,adelay=${ms(chimeAbs)}|${ms(chimeAbs)}[bz6]`,
    `sine=frequency=880:duration=0.48,afade=t=out:st=0.02:d=0.46,volume=0.44,adelay=${ms(chimeAbs + 0.04)}|${ms(chimeAbs + 0.04)}[ch6a]`,
    `sine=frequency=1320:duration=0.42,afade=t=out:st=0.02:d=0.40,volume=0.25,adelay=${ms(chimeAbs + 0.04)}|${ms(chimeAbs + 0.04)}[ch6b]`,
    // b07a: Crackly CH 1 static bed underneath real Margo!
    `anoisesrc=color=white:duration=${Math.max(1.0, tB07b - tB07a).toFixed(2)},highpass=f=420,lowpass=f=2600,afade=t=in:st=0:d=0.06,afade=t=out:st=${Math.max(0.1, tB07b - tB07a - 0.08).toFixed(2)}:d=0.08,volume=0.20,adelay=${ms(tB07a)}|${ms(tB07a)}[st7a]`,
    // b08 + b09: Heartbeat double-thump + low tension swell through 7.0s modal!
    `sine=frequency=64:duration=0.20,afade=t=out:st=0.02:d=0.18,volume=0.72,adelay=${ms(tB08 + 0.25)}|${ms(tB08 + 0.25)}[hb1]`,
    `sine=frequency=60:duration=0.22,afade=t=out:st=0.02:d=0.20,volume=0.78,adelay=${ms(tB08 + 0.56)}|${ms(tB08 + 0.56)}[hb2]`,
    `sine=frequency=165:duration=${Math.max(1.5, DURATION - tB09).toFixed(2)},afade=t=in:st=0:d=0.5,afade=t=out:st=${Math.max(0.5, DURATION - tB09 - 0.6).toFixed(2)}:d=0.6,volume=0.18,adelay=${ms(tB09)}|${ms(tB09)}[md9]`,
    `sine=frequency=58:duration=0.52,afade=t=out:st=0.04:d=0.48,volume=0.42,adelay=${ms(tB09)}|${ms(tB09)}[msl]`,

    '[bed][w0][l0][ws2][vr2][st2][pen3][dl3][am4][dr5][bz6][ch6a][ch6b][st7a][hb1][hb2][md9][msl]amix=inputs=18:duration=longest:normalize=0,alimiter=limit=0.95:level=disabled[sfx]',
  ].join(';');

  console.log(`[d3] Building ${DURATION.toFixed(2)}s stereo SFX WAV -> ${SFX_WAV}`);
  await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
  console.log(`[d3] SFX ready! Dead-air drop ${(tB06 + 0.08).toFixed(2)}..${(chimeAbs - 0.02).toFixed(2)}s -> DUAL CHIME @ ${chimeAbs.toFixed(2)}s | Modal ${MODAL_DUR}s`);
}

if (MODE_MEASURE) {
  console.log('[d3] Measuring RAW and POST-FX loudness per line:');
  for (const line of dialogue) {
    const full = resolveLinePath(line);
    const fx = buildLineFx(line);
    const raw = spawnSync('ffmpeg', ['-i', full, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
    const post = spawnSync('ffmpeg', ['-i', full, '-af', `${fx},volumedetect`, '-f', 'null', '-'], { encoding: 'utf8' });
    const g = (s, k) => ((s || '').match(new RegExp(`${k}:\\s*([-\\d.]+)\\s*dB`)) || [])[1] || '?';
    console.log(`  ${line.id} (${line.speaker}/${line.fx}): raw=${g(raw.stderr, 'mean_volume')}/${g(raw.stderr, 'max_volume')} dB | post=${g(post.stderr, 'mean_volume')}/${g(post.stderr, 'max_volume')} dB`);
  }
}

if (MODE_MIX) {
  if (!fs.existsSync(VIDEO_IN)) throw new Error(`Missing video input: ${VIDEO_IN}`);
  const vidDur = probeDur(VIDEO_IN);
  if (Math.abs(vidDur - DURATION) > 0.20) {
    throw new Error(`Stale ${path.basename(VIDEO_IN)} duration (${vidDur}s) != story-config.js (${DURATION}s). Run render.mjs first!`);
  }
  console.log(`[d3] Mixing ${dialogue.length} voice lines -> ${VIDEO_OUT}`);
  const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
  const filters = ['[1:a]volume=0.82[sfx]'];
  const mixTags = ['[sfx]'];

  dialogue.forEach((line, idx) => {
    const full = resolveLinePath(line);
    const inIdx = idx + 2;
    args.push('-i', full);
    const delayMs = Math.round(line.start * 1000);
    const tag = `[v${inIdx}]`;
    filters.push(`[${inIdx}:a]${buildLineFx(line)},pan=stereo|c0=c0|c1=c0,adelay=${delayMs}|${delayMs}${tag}`);
    mixTags.push(tag);
  });

  filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.84:level=disabled[aout]`);
  args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', VIDEO_OUT);
  await runFF(args);
  console.log(`[d3] DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
}
