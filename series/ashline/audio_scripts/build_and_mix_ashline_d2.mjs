// Unified real-audio-timed builder, stereo SFX generator, post-FX loudness probe, and -15 LUFS mixer
// for ASHLINE Day 2A ("What Came Up") & Day 2B ("The Light You Sent").
// Usage:
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2.mjs --branch=2a --prep
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2.mjs --branch=2a --measure
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2.mjs --branch=2a --mix
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const branchArg = process.argv.find((a) => a.startsWith('--branch='));
const BRANCH = branchArg ? branchArg.split('=')[1].toLowerCase() : '';
if (BRANCH !== '2a' && BRANCH !== '2b') {
  throw new Error('Specify --branch=2a or --branch=2b');
}

const MODE_PREP = process.argv.includes('--prep');
const MODE_MEASURE = process.argv.includes('--measure');
const MODE_MIX = process.argv.includes('--mix');

const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const SLUG = BRANCH === '2a' ? 'day-02a' : 'day-02b';
const EP_NAME = BRANCH === '2a' ? 'day2a' : 'day2b';
const LOCK_PATH = path.join(REPO, 'series', 'ashline', 'scripts', SLUG, 'script.lock.json');
const MANIFEST_PATH = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', `ashline-${SLUG}.json`);
const GEN_DIR = path.join(REPO, 'series', 'ashline', 'audio', 'generated', SLUG);
const EP_DIR = path.join(REPO, 'series', 'ashline', 'episodes', EP_NAME);
const QC_DIR = path.join(EP_DIR, 'qc');
const STORY_OUT = path.join(EP_DIR, 'src', 'story-config.js');
const SFX_WAV = path.join(QC_DIR, `sfx_ashline_d${BRANCH}.wav`);
const VIDEO_IN = path.join(EP_DIR, `ashline-day${BRANCH}-sfx.mp4`);
const VIDEO_OUT = path.join(EP_DIR, `ashline-day${BRANCH}-voiced.mp4`);

fs.mkdirSync(QC_DIR, { recursive: true });
fs.mkdirSync(path.dirname(STORY_OUT), { recursive: true });

const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
const man = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

const NARR_TEMPO = Number(man.narrator_atempo || 1.16);
const MARGO_TEMPO = Number(man.margo_atempo || 1.0);
const lineById = new Map(man.dialogue.map((l) => [l.id, l]));

// Compute exact zero-overlap timeline strictly from real measured WAV durations
let cursor = 0.25;
const shots = [];
const captions = [];
const wipes = [];
const beatTiming = {};

const noWipeKinds = new Set([
  'dead_air_creak', 'dead_air_tap', 'choice_modal', 'second_flare_echo',
  'margo_warning_ch2', 'margo_copy_warning', 'margo_morning_ch2', 'margo_dispatch_twist',
]);

lock.beats.forEach((b, idx) => {
  const shotId = idx + 1;
  const start = Number((idx === 0 ? 0.0 : cursor).toFixed(3));
  let dur = 0;

  if (b.speaker === 'silence') {
    dur = Number(b.silenceDurationSec || 3.5);
    beatTiming[b.id] = { start, end: Number((start + dur).toFixed(3)) };
    cursor = Number((start + dur).toFixed(3));
  } else if (b.speaker === 'ui') {
    dur = Number(b.pauseAfterSec || 4.9);
    beatTiming[b.id] = { start, end: Number((start + dur).toFixed(3)) };
    cursor = Number((start + dur).toFixed(3));
  } else {
    const line = lineById.get(b.id);
    if (!line) throw new Error(`Missing TTS line in manifest for beat ${b.id}`);
    const tempo = Number(line.atempo_override || (b.speaker === 'margo' ? MARGO_TEMPO : NARR_TEMPO));
    const playDur = Number((line.raw_s / tempo).toFixed(3));
    const vStart = Number((idx === 0 ? 0.28 : start + 0.16).toFixed(3));
    const vEnd = Number((vStart + playDur).toFixed(3));
    const gap = Number(b.pauseAfterSec || 0.65);

    line.start = vStart;
    line.end = vEnd;
    line.play_s = playDur;
    line.atempo = tempo;

    const shotEnd = Number((vEnd + gap).toFixed(3));
    dur = Number((shotEnd - start).toFixed(3));
    beatTiming[b.id] = { start, end: shotEnd, vStart, vEnd };

    const isAlertMargo = b.speaker === 'margo' && b.id === 'b03';
    const spLabel = b.speaker === 'margo' ? (isAlertMargo ? 'MARGO · CH 2 · URGENT' : 'MARGO · CH 2') : null;

    if (Array.isArray(b.captionChunks) && b.captionChunks.length > 0) {
      b.captionChunks.forEach((ch, ci) => {
        const cs = Number((vStart + Number(ch.rawStart || 0) / tempo).toFixed(3));
        const isLast = ci === b.captionChunks.length - 1;
        const ceRaw = vStart + Number(ch.rawEnd || line.raw_s) / tempo;
        const ce = Number((isLast ? ceRaw + Math.min(gap * 0.65, 0.36) : ceRaw).toFixed(3));
        captions.push({ s: cs, e: ce, sp: spLabel, spAlert: isAlertMargo, html: ch.html });
      });
    } else if (b.captionHtml) {
      captions.push({
        s: vStart,
        e: Number((vEnd + Math.min(gap * 0.65, 0.36)).toFixed(3)),
        sp: spLabel,
        spAlert: isAlertMargo,
        html: b.captionHtml,
      });
    }
    cursor = shotEnd;
  }

  shots.push({
    id: shotId,
    beatId: b.id,
    kind: b.shotKind,
    start,
    end: beatTiming[b.id].end,
    clock: b.hud.clock,
    danger: Boolean(b.hud.danger),
    forbiddenVisibleIds: b.forbiddenReveals || [],
  });

  if (idx > 0 && !noWipeKinds.has(b.shotKind)) {
    wipes.push(start);
  }
});

const DURATION = Number(cursor.toFixed(3));

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

// Shared per-line post-FX builder (EQ boost strictly INSIDE bandpass; zero echo on dry close mics)
function buildLineFx(line) {
  const lineTempo = Number(line.atempo || line.atempo_override || (line.speaker === 'margo' ? MARGO_TEMPO : NARR_TEMPO));
  const gain = Number(line.gain_override || (line.fx === 'radio_distant' ? 3.20 : line.fx === 'radio_close_dry' ? 0.72 : 1.05));
  let fx = 'aresample=48000,highpass=f=68';
  if (line.fx === 'radio_distant') {
    fx += `,atempo=${lineTempo.toFixed(3)},highpass=f=320,lowpass=f=3100,equalizer=f=520:width_type=o:width=1.2:g=2.0,aecho=0.7:0.38:42|88:0.12|0.06,volume=${gain.toFixed(2)},alimiter=limit=0.90:level=disabled`;
  } else if (line.fx === 'radio_close_dry') {
    fx += `,atempo=${lineTempo.toFixed(3)},lowpass=f=11000,equalizer=f=185:width_type=o:width=1.3:g=1.6,volume=${gain.toFixed(2)}`;
  } else {
    const presence = line.presence_boost ? `,equalizer=f=3500:width_type=o:width=1.4:g=${Number(line.presence_boost).toFixed(1)}` : '';
    fx += `,atempo=${lineTempo.toFixed(3)},lowpass=f=12000,equalizer=f=150:width_type=o:width=1.2:g=2.0${presence},volume=${gain.toFixed(2)}`;
  }
  return fx;
}

if (MODE_PREP || (!MODE_PREP && !MODE_MEASURE && !MODE_MIX)) {
  man.lockSha256 = lock.lock.sha256;
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(man, null, 2)}\n`, 'utf8');

  const cfg = `// Auto-generated from real measured WAV durations + ${path.basename(LOCK_PATH)} (SHA-256: ${lock.lock.sha256.slice(0, 12)})
// ZERO overlaps! Regenerate via series/ashline/audio_scripts/build_and_mix_ashline_d2.mjs --branch=${BRANCH} --prep
window.ASHLINE_D2 = ${JSON.stringify({
    slug: lock.slug,
    lockSha256: lock.lock.sha256,
    duration: DURATION,
    wipes,
    shots,
    captions,
    endingChoice: lock.endingChoice,
  }, null, 2)};
`;
  fs.writeFileSync(STORY_OUT, cfg, 'utf8');
  console.log(`[${BRANCH}] Updated manifest + story-config.js -> DURATION: ${DURATION.toFixed(2)}s (${shots.length} shots, ${captions.length} captions)`);

  const ms = (sec) => Math.max(0, Math.round(sec * 1000));
  let af = '';
  let deadStart = 0;
  let deadEventAt = 0;

  if (BRANCH === '2a') {
    const tB01 = beatTiming.b01.start;
    const tB02 = beatTiming.b02.start;
    const tB03 = beatTiming.b03.start;
    const tB04 = beatTiming.b04.start;
    const tB05 = beatTiming.b05.start;
    const tB06 = beatTiming.b06.start;
    const tB07 = beatTiming.b07.start;
    const tB08 = beatTiming.b08.start;
    const tB09 = beatTiming.b09.start;
    const tB10 = beatTiming.b10.start;
    const tB11 = beatTiming.b11.start;
    deadStart = tB09;
    deadEventAt = tB09 + 2.85;
    const followAt = tB11 + 1.50;

    af = [
      `sine=frequency=52:duration=${DURATION},volume=0.040[dr1]`,
      `sine=frequency=77.8:duration=${DURATION},volume=0.024[dr2]`,
      `anoisesrc=color=pink:duration=${DURATION},lowpass=f=480,highpass=f=105,volume=0.052[wind]`,
      `[dr1][dr2][wind]amix=inputs=3:normalize=0,volume='if(between(t,${(tB09 - 0.04).toFixed(3)},${deadEventAt.toFixed(3)}),0.004,if(gte(t,${tB05.toFixed(2)}),0.78,0.52))':eval=frame[bed]`,

      // b01: iron bolt CLACK + heavy hatch creak + smoky puff
      `sine=frequency=210:duration=0.14,afade=t=out:st=0.01:d=0.13,volume=0.45,adelay=${ms(tB01 + 0.35)}|${ms(tB01 + 0.35)}[bl1]`,
      `sine=frequency=1380:duration=0.07,afade=t=out:st=0.005:d=0.065,volume=0.28,adelay=${ms(tB01 + 0.35)}|${ms(tB01 + 0.35)}[bl2]`,
      `sine=frequency=132:duration=0.55,afade=t=in:st=0:d=0.10,afade=t=out:st=0.18:d=0.37,volume=0.28,adelay=${ms(tB01 + 0.90)}|${ms(tB01 + 0.90)}[hcr]`,
      `anoisesrc=color=pink:duration=0.60,lowpass=f=680,highpass=f=140,afade=t=in:st=0:d=0.12,afade=t=out:st=0.16:d=0.44,volume=0.26,adelay=${ms(tB01 + 1.15)}|${ms(tB01 + 1.15)}[smk]`,

      // b02: hollow stair draft drone
      `sine=frequency=64:duration=2.4,afade=t=in:st=0:d=0.5,afade=t=out:st=1.5:d=0.9,volume=0.18,adelay=${ms(tB02 + 0.4)}|${ms(tB02 + 0.4)}[sdr]`,

      // b03: sharp dry radio click
      `sine=frequency=1180:duration=0.045,afade=t=out:st=0.004:d=0.041,volume=0.30,adelay=${ms(tB03 + 0.05)}|${ms(tB03 + 0.05)}[rc1]`,

      // b04: heavy timber SLAM (lands cleanly in inter-sentence pause!) + crisp watch tick stop
      `sine=frequency=88:duration=0.38,afade=t=out:st=0.015:d=0.365,volume=0.88,adelay=${ms(tB04 + 2.02)}|${ms(tB04 + 2.02)}[slm1]`,
      `anoisesrc=color=brown:duration=0.22,lowpass=f=700,afade=t=out:st=0.01:d=0.21,volume=0.62,adelay=${ms(tB04 + 2.02)}|${ms(tB04 + 2.02)}[slm2]`,
      `sine=frequency=2400:duration=0.025,afade=t=out:st=0.003:d=0.022,volume=0.28,adelay=${ms(tB04 + 3.95)}|${ms(tB04 + 3.95)}[wt1]`,
      `sine=frequency=2100:duration=0.025,afade=t=out:st=0.003:d=0.022,volume=0.26,adelay=${ms(tB04 + 4.60)}|${ms(tB04 + 4.60)}[wt2]`,

      // b05: distant dawn bird call
      `sine=frequency=720:duration=0.36,afade=t=in:st=0:d=0.05,afade=t=out:st=0.10:d=0.26,volume=0.12,adelay=${ms(tB05 + 1.1)}|${ms(tB05 + 1.1)}[brd]`,

      // b06: paper rustle + low sub swell
      `anoisesrc=color=white:duration=0.35,highpass=f=1800,lowpass=f=4800,afade=t=in:st=0:d=0.06,afade=t=out:st=0.10:d=0.25,volume=0.18,adelay=${ms(tB06 + 0.30)}|${ms(tB06 + 0.30)}[pap]`,
      `sine=frequency=50:duration=2.4,afade=t=in:st=0:d=0.9,afade=t=out:st=1.4:d=1.0,volume=0.18,adelay=${ms(tB06 + 1.2)}|${ms(tB06 + 1.2)}[sub6]`,

      // b07: wooden shutter creak across ridge
      `sine=frequency=178:duration=0.45,afade=t=in:st=0:d=0.08,afade=t=out:st=0.12:d=0.33,volume=0.20,adelay=${ms(tB07 + 1.5)}|${ms(tB07 + 1.5)}[shc]`,

      // b08: soft analog squelch
      `anoisesrc=color=white:duration=0.14,highpass=f=900,lowpass=f=3200,afade=t=out:st=0.02:d=0.12,volume=0.20,adelay=${ms(tB08 + 0.05)}|${ms(tB08 + 0.05)}[sq8]`,

      // b09: dead air shattered by slow heavy wooden CREAK @ +2.85s
      `sine=frequency=148:duration=0.58,afade=t=in:st=0:d=0.06,afade=t=out:st=0.16:d=0.42,volume=1.42,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[crk1]`,
      `sine=frequency=318:duration=0.46,afade=t=in:st=0:d=0.04,afade=t=out:st=0.10:d=0.36,volume=0.88,adelay=${ms(deadEventAt + 0.05)}|${ms(deadEventAt + 0.05)}[crk2]`,
      `anoisesrc=color=brown:duration=0.36,lowpass=f=950,highpass=f=180,afade=t=out:st=0.05:d=0.31,volume=0.58,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[crk3]`,

      // b10: faint board scrape + sub pulse
      `sine=frequency=50:duration=${Math.max(1.5, tB11 - tB10).toFixed(2)},afade=t=in:st=0:d=0.8,afade=t=out:st=${Math.max(0.5, tB11 - tB10 - 0.8).toFixed(2)}:d=0.8,volume=0.22,adelay=${ms(tB10)}|${ms(tB10)}[swl]`,

      // b11: modal thud + follow pill chime
      `sine=frequency=58:duration=0.48,afade=t=out:st=0.04:d=0.44,volume=0.46,adelay=${ms(tB11)}|${ms(tB11)}[msl]`,
      `sine=frequency=1046:duration=0.35,afade=t=out:st=0.01:d=0.34,volume=0.24,adelay=${ms(followAt)}|${ms(followAt)}[fch]`,

      '[bed][bl1][bl2][hcr][smk][sdr][rc1][slm1][slm2][wt1][wt2][brd][pap][sub6][shc][sq8][crk1][crk2][crk3][swl][msl][fch]amix=inputs=22:duration=longest:normalize=0,alimiter=limit=0.95:level=disabled[sfx]',
    ].join(';');
  } else {
    const tB01 = beatTiming.b01.start;
    const tB02 = beatTiming.b02.start;
    const tB03 = beatTiming.b03.start;
    const tB04 = beatTiming.b04.start;
    const tB05 = beatTiming.b05.start;
    const tB06 = beatTiming.b06.start;
    const tB07 = beatTiming.b07.start;
    const tB08 = beatTiming.b08.start;
    const tB09 = beatTiming.b09.start;
    const tB10 = beatTiming.b10.start;
    deadStart = tB08;
    deadEventAt = tB08 + 2.85;
    const followAt = tB10 + 1.50;

    af = [
      `sine=frequency=52:duration=${DURATION},volume=0.040[dr1]`,
      `sine=frequency=77.8:duration=${DURATION},volume=0.024[dr2]`,
      `anoisesrc=color=pink:duration=${DURATION},lowpass=f=480,highpass=f=105,volume=0.052[wind]`,
      `[dr1][dr2][wind]amix=inputs=3:normalize=0,volume='if(between(t,${(tB08 - 0.04).toFixed(3)},${deadEventAt.toFixed(3)}),0.004,if(gte(t,${tB04.toFixed(2)}),0.78,0.52))':eval=frame[bed]`,

      // b01: flare STRIKE hiss + upward whistle
      `anoisesrc=color=white:duration=1.15,highpass=f=900,lowpass=f=4600,afade=t=in:st=0:d=0.03,afade=t=out:st=0.22:d=0.93,volume=0.38,adelay=${ms(tB01 + 0.50)}|${ms(tB01 + 0.50)}[fl1]`,
      `sine=frequency=1180:duration=0.45,afade=t=in:st=0:d=0.05,afade=t=out:st=0.14:d=0.31,volume=0.20,adelay=${ms(tB01 + 0.55)}|${ms(tB01 + 0.55)}[flw1]`,

      // b02: second flare POP + distant rising hiss (synced right inside dash pause!)
      `sine=frequency=120:duration=0.26,afade=t=out:st=0.01:d=0.25,volume=0.82,adelay=${ms(tB02 + 2.65)}|${ms(tB02 + 2.65)}[fpop]`,
      `anoisesrc=color=white:duration=0.95,highpass=f=800,lowpass=f=3800,afade=t=in:st=0:d=0.04,afade=t=out:st=0.20:d=0.75,volume=0.34,adelay=${ms(tB02 + 2.70)}|${ms(tB02 + 2.70)}[fl2]`,

      // b03: sharp dry radio snap
      `sine=frequency=1180:duration=0.045,afade=t=out:st=0.004:d=0.041,volume=0.30,adelay=${ms(tB03 + 0.05)}|${ms(tB03 + 0.05)}[rc1]`,

      // b04: hollow metal empty shell rattle
      `sine=frequency=1520:duration=0.05,afade=t=out:st=0.005:d=0.045,volume=0.20,adelay=${ms(tB04 + 1.25)}|${ms(tB04 + 1.25)}[sh1]`,
      `sine=frequency=1410:duration=0.05,afade=t=out:st=0.005:d=0.045,volume=0.18,adelay=${ms(tB04 + 1.42)}|${ms(tB04 + 1.42)}[sh2]`,

      // b05: metallic screw creak
      `sine=frequency=860:duration=0.18,afade=t=in:st=0:d=0.03,afade=t=out:st=0.05:d=0.13,volume=0.26,adelay=${ms(tB05 + 1.10)}|${ms(tB05 + 1.10)}[sc1]`,
      `sine=frequency=940:duration=0.16,afade=t=in:st=0:d=0.03,afade=t=out:st=0.05:d=0.11,volume=0.24,adelay=${ms(tB05 + 2.00)}|${ms(tB05 + 2.00)}[sc2]`,

      // b06: hollow low brass drone
      `sine=frequency=60:duration=2.8,afade=t=in:st=0:d=0.7,afade=t=out:st=1.7:d=1.1,volume=0.20,adelay=${ms(tB06 + 0.5)}|${ms(tB06 + 0.5)}[br6]`,

      // b07: soft analog radio click
      `anoisesrc=color=white:duration=0.12,highpass=f=900,lowpass=f=3200,afade=t=out:st=0.02:d=0.10,volume=0.18,adelay=${ms(tB07 + 0.05)}|${ms(tB07 + 0.05)}[sq7]`,

      // b08: dead air shattered by crisp double glass TAP-TAP @ +2.85s
      `sine=frequency=1680:duration=0.055,afade=t=out:st=0.004:d=0.051,volume=1.35,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[tp1]`,
      `sine=frequency=2850:duration=0.04,afade=t=out:st=0.003:d=0.037,volume=0.80,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[tp1b]`,
      `sine=frequency=1720:duration=0.055,afade=t=out:st=0.004:d=0.051,volume=1.50,adelay=${ms(deadEventAt + 0.24)}|${ms(deadEventAt + 0.24)}[tp2]`,
      `sine=frequency=2920:duration=0.04,afade=t=out:st=0.003:d=0.037,volume=0.88,adelay=${ms(deadEventAt + 0.24)}|${ms(deadEventAt + 0.24)}[tp2b]`,

      // b09: tension sub swell + faint metal tick
      `sine=frequency=50:duration=${Math.max(1.5, tB10 - tB09).toFixed(2)},afade=t=in:st=0:d=0.8,afade=t=out:st=${Math.max(0.5, tB10 - tB09 - 0.8).toFixed(2)}:d=0.8,volume=0.22,adelay=${ms(tB09)}|${ms(tB09)}[swl]`,
      `sine=frequency=2200:duration=0.03,afade=t=out:st=0.003:d=0.027,volume=0.22,adelay=${ms(tB09 + 2.1)}|${ms(tB09 + 2.1)}[mtk]`,

      // b10: modal thud + follow pill chime
      `sine=frequency=58:duration=0.48,afade=t=out:st=0.04:d=0.44,volume=0.46,adelay=${ms(tB10)}|${ms(tB10)}[msl]`,
      `sine=frequency=1046:duration=0.35,afade=t=out:st=0.01:d=0.34,volume=0.24,adelay=${ms(followAt)}|${ms(followAt)}[fch]`,

      '[bed][fl1][flw1][fpop][fl2][rc1][sh1][sh2][sc1][sc2][br6][sq7][tp1][tp1b][tp2][tp2b][swl][mtk][msl][fch]amix=inputs=20:duration=longest:normalize=0,alimiter=limit=0.95:level=disabled[sfx]',
    ].join(';');
  }

  console.log(`[${BRANCH}] Building ${DURATION.toFixed(2)}s stereo SFX WAV -> ${SFX_WAV}`);
  await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
  console.log(`[${BRANCH}] SFX WAV ready! Dead-air: ${deadStart.toFixed(2)}s -> ${(deadEventAt - 0.05).toFixed(2)}s | Event @ ${deadEventAt.toFixed(2)}s`);
}

if (MODE_MEASURE) {
  console.log(`[${BRANCH}] Measuring RAW and POST-FX loudness per line:`);
  for (const line of man.dialogue) {
    const full = path.resolve(GEN_DIR, line.file);
    const fx = buildLineFx(line);
    const raw = spawnSync('ffmpeg', ['-i', full, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
    const post = spawnSync('ffmpeg', ['-i', full, '-af', `${fx},volumedetect`, '-f', 'null', '-'], { encoding: 'utf8' });
    const getMean = (s) => ((s || '').match(/mean_volume:\s*([-\d.]+)\s*dB/) || [])[1] || '?';
    const getMax = (s) => ((s || '').match(/max_volume:\s*([-\d.]+)\s*dB/) || [])[1] || '?';
    console.log(`  ${line.id} (${line.speaker}/${line.fx}, gain=${line.gain_override ?? 'default'}): raw=${getMean(raw.stderr)}/${getMax(raw.stderr)} dB | post=${getMean(post.stderr)}/${getMax(post.stderr)} dB`);
  }
}

if (MODE_MIX) {
  if (!fs.existsSync(VIDEO_IN)) throw new Error(`Missing video input: ${VIDEO_IN}`);
  const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', VIDEO_IN], { encoding: 'utf8' });
  const vidDur = parseFloat((pr.stdout || '').trim());
  if (!Number.isFinite(vidDur) || Math.abs(vidDur - DURATION) > 0.20) {
    throw new Error(`Stale ${path.basename(VIDEO_IN)} duration (${vidDur}s) != story-config.js (${DURATION}s). Run render.mjs first!`);
  }
  console.log(`[${BRANCH}] Mixing ${man.dialogue.length} voice lines -> ${VIDEO_OUT}`);
  const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
  const filters = ['[1:a]volume=0.66[sfx]'];
  const mixTags = ['[sfx]'];

  man.dialogue.forEach((line, idx) => {
    const full = path.resolve(GEN_DIR, line.file);
    if (!fs.existsSync(full)) throw new Error(`Missing WAV: ${full}`);
    const inIdx = idx + 2;
    args.push('-i', full);
    const delayMs = Math.round(line.start * 1000);
    const fx = buildLineFx(line);
    const tag = `[v${inIdx}]`;
    filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${delayMs}|${delayMs}${tag}`);
    mixTags.push(tag);
  });

  filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11,volume=-0.2dB,alimiter=limit=0.84:level=disabled[aout]`);
  args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', VIDEO_OUT);
  await runFF(args);
  console.log(`[${BRANCH}] DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
}
