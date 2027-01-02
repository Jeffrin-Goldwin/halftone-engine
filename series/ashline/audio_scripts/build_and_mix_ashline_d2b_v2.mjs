// Build & Mix ASHLINE Day 2B v2 ("The Light You Sent" + 1B Ember Tower Red-String Vote Hook!)
// Usage:
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2b_v2.mjs --prep
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2b_v2.mjs --measure
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2b_v2.mjs --mix
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MODE_PREP = process.argv.includes('--prep');
const MODE_MEASURE = process.argv.includes('--measure');
const MODE_MIX = process.argv.includes('--mix');

const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const V1_MAN_PATH = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', 'ashline-day-02b.json');
const V1_CFG_PATH = path.join(REPO, 'series', 'ashline', 'episodes', 'day2b', 'src', 'story-config.js');
const V1_GEN_DIR = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-02b');
const V2_GEN_DIR = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-02b-v2');
const EP_DIR = path.join(REPO, 'series', 'ashline', 'episodes', 'day2b-v2');
const QC_DIR = path.join(EP_DIR, 'qc');
const STORY_OUT = path.join(EP_DIR, 'src', 'story-config.js');
const V2_MAN_OUT = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', 'ashline-day-02b-v2.json');
const SFX_WAV = path.join(QC_DIR, 'sfx_ashline_d2b_v2.wav');
const VIDEO_IN = path.join(EP_DIR, 'ashline-day2b-v2-sfx.mp4');
const VIDEO_OUT = path.join(EP_DIR, 'ashline-day2b-v2-voiced.mp4');

fs.mkdirSync(QC_DIR, { recursive: true });
fs.mkdirSync(path.dirname(STORY_OUT), { recursive: true });

// Load original Day 2B config + manifest untouched
const v1CfgRaw = fs.readFileSync(V1_CFG_PATH, 'utf8');
const v1JsonStr = v1CfgRaw.slice(v1CfgRaw.indexOf('{'), v1CfgRaw.lastIndexOf('}') + 1);
const v1Cfg = JSON.parse(v1JsonStr);
const v1Man = JSON.parse(fs.readFileSync(V1_MAN_PATH, 'utf8'));

const NARR_TEMPO = Number(v1Man.narrator_atempo || 1.16);
const MARGO_TEMPO = Number(v1Man.margo_atempo || 1.0);

// Exact measured durations (raw WAV)
const B00_RAW = 3.150;  // "Majority picked B. You kept it bolted." (trimmed from b00_vote_t2.wav)
const B01_TRIM_RAW = 2.490; // "You fired your last flare into the night." (trimmed from b01.wav @ 2.55s)
const B00_PLAY = Number((B00_RAW / NARR_TEMPO).toFixed(3));     // 2.716s
const B01_PLAY = Number((B01_TRIM_RAW / NARR_TEMPO).toFixed(3)); // 2.147s

// Choreography anchors for Shot 1 (1B Ember Tower + Red String Board)
const B00_START = 1.48;
const B00_END = Number((B00_START + B00_PLAY).toFixed(3)); // 4.196s
const INTRO_END = 4.55; // clean breath before skewed yellow gutter wipe into Shot 2 (flare launch!)

const B01_SHOT_START = INTRO_END;
const B01_VSTART = Number((B01_SHOT_START + 0.16).toFixed(3)); // 4.710s
const B01_VEND = Number((B01_VSTART + B01_PLAY).toFixed(3));   // 6.857s
const B01_SHOT_END = Number((B01_VEND + 0.65).toFixed(3));     // 7.507s

// Exact shift delta for v1 shots b02..b10 (v1 b01 ended at 5.275s)
const V1_B01_END = v1Cfg.shots[0].end; // 5.275
const DELTA = Number((B01_SHOT_END - V1_B01_END).toFixed(3)); // +2.232s
const DURATION = Number((v1Cfg.duration + DELTA).toFixed(3)); // ~62.718s

const shots = [
  {
    id: 1,
    beatId: 'b00',
    kind: 'vote_recap_1b',
    start: 0,
    end: INTRO_END,
    clock: '2:17 AM',
    danger: true,
    hudScar: 'DAY 1 POLL',
    forbiddenVisibleIds: ['second_flare', 'screws_loose', 'bait_flare'],
  },
  {
    id: 2,
    beatId: 'b01',
    kind: 'branch_b_fire_flare',
    start: B01_SHOT_START,
    end: B01_SHOT_END,
    clock: '2:17 AM',
    danger: true,
    hudScar: 'FLARE: 0 / 1',
    forbiddenVisibleIds: ['second_flare', 'screws_loose', 'bait_flare'],
  },
  ...v1Cfg.shots.slice(1).map((s, idx) => ({
    ...s,
    id: idx + 3,
    start: Number((s.start + DELTA).toFixed(3)),
    end: Number((s.end + DELTA).toFixed(3)),
    hudScar: 'FLARE: 0 / 1',
  })),
];

// Wipes: new wipe into flare launch @ INTRO_END + shifted original wipes
const wipes = [
  INTRO_END,
  ...v1Cfg.wipes.map((w) => Number((w + DELTA).toFixed(3))),
];

// Verbatim silence-synced captions (b00 split from real silencedetect: 1.387 / 1.816 raw)
const captions = [
  {
    s: B00_START,
    e: Number((B00_START + 1.387 / NARR_TEMPO).toFixed(3)),
    sp: null,
    spAlert: false,
    html: "Majority picked <span class='hl'>B.</span>",
  },
  {
    s: Number((B00_START + 1.816 / NARR_TEMPO).toFixed(3)),
    e: Number((B00_END + 0.25).toFixed(3)),
    sp: null,
    spAlert: false,
    html: "You kept it <span class='red'>bolted.</span>",
  },
  {
    s: B01_VSTART,
    e: Number((B01_VEND + 0.36).toFixed(3)),
    sp: null,
    spAlert: false,
    html: "You fired your <span class='red'>last flare</span> into the night.",
  },
  // Shift all captions from b02 onward (skip v1's first 2 captions belonging to b01!)
  ...v1Cfg.captions.slice(2).map((c) => ({
    ...c,
    s: Number((c.s + DELTA).toFixed(3)),
    e: Number((c.e + DELTA).toFixed(3)),
  })),
];

// Build v2 manifest referencing both new v2 WAVs (b00, b01_flare_only) & untouched v1 WAVs (b02..b09)
const dialogue = [
  {
    id: 'b00',
    speaker: 'narrator',
    character: 'narrator',
    raw_s: B00_RAW,
    fx: 'none',
    gain_override: 1.22,
    presence_boost: 1.8,
    baseDir: 'v2',
    file: 'narrator/b00_vote.wav',
    text: 'Majority picked B. You kept it bolted.',
    start: B00_START,
    end: B00_END,
    play_s: B00_PLAY,
    atempo: NARR_TEMPO,
  },
  {
    id: 'b01',
    speaker: 'narrator',
    character: 'narrator',
    raw_s: B01_TRIM_RAW,
    fx: 'none',
    gain_override: 1.26,
    baseDir: 'v2',
    file: 'narrator/b01_flare_only.wav',
    text: 'You fired your last flare into the night.',
    start: B01_VSTART,
    end: B01_VEND,
    play_s: B01_PLAY,
    atempo: NARR_TEMPO,
  },
  ...v1Man.dialogue.slice(1).map((l) => ({
    ...l,
    baseDir: 'v1',
    start: Number((l.start + DELTA).toFixed(3)),
    end: Number((l.end + DELTA).toFixed(3)),
  })),
];

const resolveLinePath = (line) =>
  path.resolve(line.baseDir === 'v2' ? V2_GEN_DIR : V1_GEN_DIR, line.file);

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

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

const ms = (sec) => Math.max(0, Math.round(sec * 1000));
const getShotStart = (beatId) => shots.find((s) => s.beatId === beatId).start;

if (MODE_PREP || (!MODE_PREP && !MODE_MEASURE && !MODE_MIX)) {
  const manOut = {
    episode: 'ashline-day-02b-v2',
    derivedFrom: 'ashline-day-02b',
    lockSha256: v1Cfg.lockSha256,
    introVariant: '1B-ember-string-board',
    shiftDeltaSec: DELTA,
    narrator_atempo: NARR_TEMPO,
    margo_atempo: MARGO_TEMPO,
    dialogue,
  };
  fs.writeFileSync(V2_MAN_OUT, `${JSON.stringify(manOut, null, 2)}\n`, 'utf8');

  const cfgJs = `// Auto-generated by build_and_mix_ashline_d2b_v2.mjs --prep
// ASHLINE Day 2B v2 ("The Light You Sent" + 1B Ember Tower Red-String Vote Hook!)
window.ASHLINE_D2 = ${JSON.stringify({
    slug: 'ashline-day-02b-v2',
    lockSha256: v1Cfg.lockSha256,
    duration: DURATION,
    introEnd: INTRO_END,
    shiftDeltaSec: DELTA,
    wipes,
    shots,
    captions,
    endingChoice: v1Cfg.endingChoice,
  }, null, 2)};
`;
  fs.writeFileSync(STORY_OUT, cfgJs, 'utf8');
  console.log(`[2b-v2] Wrote manifest + story-config.js -> DURATION: ${DURATION.toFixed(2)}s (${shots.length} shots, ${captions.length} captions, delta=+${DELTA}s)`);

  // Beat anchors
  const tB01 = getShotStart('b01');
  const tB02 = getShotStart('b02');
  const tB03 = getShotStart('b03');
  const tB04 = getShotStart('b04');
  const tB05 = getShotStart('b05');
  const tB06 = getShotStart('b06');
  const tB07 = getShotStart('b07');
  const tB08 = getShotStart('b08');
  const tB09 = getShotStart('b09');
  const tB10 = getShotStart('b10');
  const deadEventAt = tB08 + 2.85;
  const followAt = tB10 + 1.50;

  // Slap-in SFX cue times (must match index.html animation constants!)
  const SLAP1 = 0.20, SLAP2 = 0.56, SLAP3 = 0.88, SLIDE_A = 1.08, YARN_ZIP = 1.18, STAMP = 1.40;

  const af = [
    // Ambient wind + low ridge bed (silent during dead-air drop!)
    `sine=frequency=52:duration=${DURATION},volume=0.040[dr1]`,
    `sine=frequency=77.8:duration=${DURATION},volume=0.024[dr2]`,
    `anoisesrc=color=pink:duration=${DURATION},lowpass=f=480,highpass=f=105,volume=0.052[wind]`,
    `[dr1][dr2][wind]amix=inputs=3:normalize=0,volume='if(between(t,${(tB08 - 0.04).toFixed(3)},${deadEventAt.toFixed(3)}),0.004,if(gte(t,${tB04.toFixed(2)}),0.78,if(lt(t,${INTRO_END.toFixed(2)}),0.42,0.52)))':eval=frame[bed]`,

    // === 1B Evidence Board Slap-In SFX ===
    // SLAP 1 (xtojixx): snappy paper slap + wooden pin thud + tack click
    `anoisesrc=color=pink:duration=0.09,highpass=f=900,lowpass=f=4200,afade=t=out:st=0.008:d=0.082,volume=0.62,adelay=${ms(SLAP1)}|${ms(SLAP1)}[sl1n]`,
    `sine=frequency=165:duration=0.11,afade=t=out:st=0.006:d=0.104,volume=0.58,adelay=${ms(SLAP1)}|${ms(SLAP1)}[sl1t]`,
    `sine=frequency=1820:duration=0.03,afade=t=out:st=0.003:d=0.027,volume=0.34,adelay=${ms(SLAP1 + 0.01)}|${ms(SLAP1 + 0.01)}[sl1p]`,

    // SLAP 2 (@jeffringoldwin9993): crisp paper slap + higher pitch tick
    `anoisesrc=color=pink:duration=0.09,highpass=f=1050,lowpass=f=4600,afade=t=out:st=0.008:d=0.082,volume=0.64,adelay=${ms(SLAP2)}|${ms(SLAP2)}[sl2n]`,
    `sine=frequency=195:duration=0.10,afade=t=out:st=0.006:d=0.094,volume=0.56,adelay=${ms(SLAP2)}|${ms(SLAP2)}[sl2t]`,
    `sine=frequency=2100:duration=0.03,afade=t=out:st=0.003:d=0.027,volume=0.34,adelay=${ms(SLAP2 + 0.01)}|${ms(SLAP2 + 0.01)}[sl2p]`,

    // SLAP 3 (puuj_08): punchier slap + crisp tack
    `anoisesrc=color=pink:duration=0.09,highpass=f=1150,lowpass=f=4800,afade=t=out:st=0.008:d=0.082,volume=0.66,adelay=${ms(SLAP3)}|${ms(SLAP3)}[sl3n]`,
    `sine=frequency=220:duration=0.10,afade=t=out:st=0.006:d=0.094,volume=0.56,adelay=${ms(SLAP3)}|${ms(SLAP3)}[sl3t]`,
    `sine=frequency=2350:duration=0.03,afade=t=out:st=0.003:d=0.027,volume=0.36,adelay=${ms(SLAP3 + 0.01)}|${ms(SLAP3 + 0.01)}[sl3p]`,

    // Minority @aldsbook soft paper slide
    `anoisesrc=color=white:duration=0.14,highpass=f=1600,lowpass=f=3800,afade=t=in:st=0:d=0.02,afade=t=out:st=0.04:d=0.10,volume=0.20,adelay=${ms(SLIDE_A)}|${ms(SLIDE_A)}[sda]`,

    // Red yarn zip taut
    `anoisesrc=color=white:duration=0.24,highpass=f=1200,lowpass=f=3600,afade=t=in:st=0:d=0.04,afade=t=out:st=0.10:d=0.14,volume=0.26,adelay=${ms(YARN_ZIP)}|${ms(YARN_ZIP)}[yzp]`,

    // Heavy rubber-stamp THUD (MAJORITY: B · BOLT IT)
    `sine=frequency=82:duration=0.32,afade=t=out:st=0.012:d=0.308,volume=0.92,adelay=${ms(STAMP)}|${ms(STAMP)}[st1]`,
    `anoisesrc=color=brown:duration=0.16,lowpass=f=760,afade=t=out:st=0.01:d=0.15,volume=0.68,adelay=${ms(STAMP)}|${ms(STAMP)}[st2]`,

    // Gutter wipe whoosh into Shot 2 (flare launch)
    `anoisesrc=color=pink:duration=0.22,highpass=f=350,lowpass=f=2200,afade=t=in:st=0:d=0.06,afade=t=out:st=0.09:d=0.13,volume=0.34,adelay=${ms(INTRO_END - 0.08)}|${ms(INTRO_END - 0.08)}[wsh]`,

    // === Shifted original Day 2B SFX ===
    // b01: flare STRIKE hiss + upward whistle
    `anoisesrc=color=white:duration=1.15,highpass=f=900,lowpass=f=4600,afade=t=in:st=0:d=0.03,afade=t=out:st=0.22:d=0.93,volume=0.38,adelay=${ms(tB01 + 0.35)}|${ms(tB01 + 0.35)}[fl1]`,
    `sine=frequency=1180:duration=0.45,afade=t=in:st=0:d=0.05,afade=t=out:st=0.14:d=0.31,volume=0.20,adelay=${ms(tB01 + 0.40)}|${ms(tB01 + 0.40)}[flw1]`,

    // b02: second flare POP + distant rising hiss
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

    '[bed][sl1n][sl1t][sl1p][sl2n][sl2t][sl2p][sl3n][sl3t][sl3p][sda][yzp][st1][st2][wsh][fl1][flw1][fpop][fl2][rc1][sh1][sh2][sc1][sc2][br6][sq7][tp1][tp1b][tp2][tp2b][swl][mtk][msl][fch]amix=inputs=34:duration=longest:normalize=0,alimiter=limit=0.95:level=disabled[sfx]',
  ].join(';');

  console.log(`[2b-v2] Building ${DURATION.toFixed(2)}s stereo SFX WAV -> ${SFX_WAV}`);
  await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
  console.log(`[2b-v2] SFX WAV ready! Dead-air: ${tB08.toFixed(2)}s -> ${(deadEventAt - 0.05).toFixed(2)}s | TAP-TAP @ ${deadEventAt.toFixed(2)}s`);
}

if (MODE_MEASURE) {
  console.log('[2b-v2] Measuring RAW and POST-FX loudness per line:');
  for (const line of dialogue) {
    const full = resolveLinePath(line);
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
  console.log(`[2b-v2] Mixing ${dialogue.length} voice lines -> ${VIDEO_OUT}`);
  const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
  const filters = ['[1:a]volume=0.66[sfx]'];
  const mixTags = ['[sfx]'];

  dialogue.forEach((line, idx) => {
    const full = resolveLinePath(line);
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
  console.log(`[2b-v2] DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
}
