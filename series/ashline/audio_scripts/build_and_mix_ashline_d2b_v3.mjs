// Build & Mix ASHLINE Day 2B v3 — Cold-Scroller Critic Fixes ($0 ElevenLabs credits!)
//  - Frame 0 cold open directly inside the live 2:17 AM flare launch + HISSS! (kills 4s recap wall!)
//  - Sleek non-blocking top-right Day 1 Vote Receipt pill (real IG/YT logos: xtojixx · puuj_08 · @jeffringoldwin9993)
//  - Persistent radio + mug + 0/1 slot in BOTH dead_air_tap and bait_flare_rail
//  - TAP-TAP rings on RIGHT window pane + organic knuckle-on-glass double knock SFX
//  - Subtle human silhouette beneath 2nd flare launch (pause/share chill!)
//  - Tighter 2.45s eerie dread silence (not frozen!) + 6.50s readable choice modal explaining Rule 2!
// Usage:
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2b_v3.mjs --prep
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2b_v3.mjs --measure
//   node series/ashline/audio_scripts/build_and_mix_ashline_d2b_v3.mjs --mix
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
const EP_DIR = path.join(REPO, 'series', 'ashline', 'episodes', 'day2b-v3');
const QC_DIR = path.join(EP_DIR, 'qc');
const STORY_OUT = path.join(EP_DIR, 'src', 'story-config.js');
const V3_MAN_OUT = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', 'ashline-day-02b-v3.json');
const SFX_WAV = path.join(QC_DIR, 'sfx_ashline_d2b_v3.wav');
const VIDEO_IN = path.join(EP_DIR, 'ashline-day2b-v3-sfx.mp4');
const VIDEO_OUT = path.join(EP_DIR, 'ashline-day2b-v3-final.mp4');

fs.mkdirSync(QC_DIR, { recursive: true });
fs.mkdirSync(path.dirname(STORY_OUT), { recursive: true });

const v1CfgRaw = fs.readFileSync(V1_CFG_PATH, 'utf8');
const v1Cfg = JSON.parse(v1CfgRaw.slice(v1CfgRaw.indexOf('{'), v1CfgRaw.lastIndexOf('}') + 1));
const v1Man = JSON.parse(fs.readFileSync(V1_MAN_PATH, 'utf8'));

const NARR_TEMPO = Number(v1Man.narrator_atempo || 1.16);
const MARGO_TEMPO = Number(v1Man.margo_atempo || 1.0);

// Use crisp b01_flare_only.wav right at frame 0 (0.18s) -> instant hook inside 0-2.5s!
// Note: Wait — let's use full b01.wav OR b01_flare_only.wav?
// Full b01.wav ("You kept the trapdoor bolted. You fired your last flare into the night.") = 4.345s!
// Even BETTER for cold scrollers: b01_flare_only.wav ("You fired your last flare into the night.") = 2.15s!
// It hits action IMMEDIATELY in 0.18-2.33s while the top-right comic badge shows "DAY 1 VOTE: B · BOLT IT"!
const B01_RAW = 2.490;
const B01_PLAY = Number((B01_RAW / NARR_TEMPO).toFixed(3)); // 2.147s
const B01_VSTART = 0.18;
const B01_VEND = Number((B01_VSTART + B01_PLAY).toFixed(3)); // 2.327s
const B01_END = 2.95; // crisp cut right into the 2nd flare answering back!

// Build tighter timeline from real measured WAVs + tightened dread silence (2.45s) + 6.50s choice modal!
const V1_B01_END = v1Cfg.shots[0].end; // 5.275
const SHIFT_EARLY = Number((B01_END - V1_B01_END).toFixed(3)); // -2.325s!

const DEAD_DUR = 2.45; // tightened from 3.50s so silence builds dread without feeling frozen!
const TAP_AT = 1.85;   // double knuckle knock lands sharply at 1.85s inside dead_air_tap!
const MODAL_DUR = 6.50; // matches docs/choice-and-stakes-guide.md 6.5-7.5s readable hold!

const shots = [];
const captions = [];
const wipes = [];
const dialogue = [];
const v1LineMap = new Map(v1Man.dialogue.map((l) => [l.id, l]));

let cursor = 0;

// Shot 1: cold open flare launch + compact top-right Day 1 Vote Receipt badge!
shots.push({
  id: 1, beatId: 'b01', kind: 'branch_b_fire_flare',
  start: 0, end: B01_END, clock: '2:17 AM', danger: true,
  forbiddenVisibleIds: ['second_flare', 'screws_loose', 'bait_flare'],
});
captions.push({
  s: B01_VSTART, e: Number((B01_VEND + 0.30).toFixed(3)),
  sp: null, spAlert: false,
  html: "You fired your <span class='red'>last flare</span> into the night.",
});
dialogue.push({
  id: 'b01', speaker: 'narrator', character: 'narrator',
  raw_s: B01_RAW, fx: 'none', gain_override: 1.26, presence_boost: 1.5,
  baseDir: 'v2', file: 'narrator/b01_flare_only.wav',
  text: 'You fired your last flare into the night.',
  start: B01_VSTART, end: B01_VEND, play_s: B01_PLAY, atempo: NARR_TEMPO,
});
cursor = B01_END;

const noWipeKinds = new Set([
  'dead_air_tap', 'choice_modal', 'second_flare_echo',
  'margo_copy_warning', 'margo_dispatch_twist',
]);

for (const s of v1Cfg.shots.slice(1)) {
  const newStart = Number(cursor.toFixed(3));
  let dur = Number((s.end - s.start).toFixed(3));
  if (s.kind === 'dead_air_tap') dur = DEAD_DUR;
  if (s.kind === 'choice_modal') dur = MODAL_DUR;
  // Slightly tighten ash_dawn_empty_sill (-0.5s) to keep momentum high after Margo's frantic call!
  if (s.kind === 'ash_dawn_empty_sill') dur = Number((dur - 0.35).toFixed(3));
  const newEnd = Number((newStart + dur).toFixed(3));
  const localShift = Number((newStart - s.start).toFixed(3));

  shots.push({
    ...s,
    id: shots.length + 1,
    start: newStart,
    end: newEnd,
  });

  if (!noWipeKinds.has(s.kind)) wipes.push(newStart);

  // Shift matching captions from v1 cleanly
  for (const c of v1Cfg.captions) {
    if (c.s >= s.start - 0.05 && c.s < s.end - 0.05) {
      // Skip v1's b01 captions
      if (s.beatId === 'b01') continue;
      captions.push({
        ...c,
        s: Number((c.s + localShift).toFixed(3)),
        e: Number((c.e + localShift).toFixed(3)),
      });
    }
  }

  // Shift matching audio line cleanly
  const l = v1LineMap.get(s.beatId);
  if (l) {
    dialogue.push({
      ...l,
      baseDir: 'v1',
      start: Number((l.start + localShift).toFixed(3)),
      end: Number((l.end + localShift).toFixed(3)),
    });
  }
  cursor = newEnd;
}

const DURATION = Number(cursor.toFixed(3));

// Newcomer-proof endingChoice (explains Rule 2 in 3 crisp words right inside the context card!)
const endingChoice = {
  ruleReminderEyebrow: '6:20 AM · FLARE 0 / 1 · BOLT SCREWS LOOSE',
  ruleReminderCards: [
    {
      title: 'OUTSIDE WINDOW',
      body: 'A fresh smoking FLARE 1/1 sits outside the locked glass.',
    },
    {
      title: 'RULE 2 · TRAPDOOR',
      body: 'Never open at night. Bolt screws are half turned out.',
    },
  ],
  question: 'WHAT DO YOU DO?',
  optionA: {
    label: 'A · TAKE THE NEW FLARE',
    costBadge: 'COST · UNLOCK GLASS · EXPOSED',
    hudScar: 'WINDOW OPEN',
  },
  optionB: {
    label: 'B · UNBOLT & CHECK BELOW',
    costBadge: 'COST · BREAK RULE 2 · NO FLARE',
    hudScar: 'RULE 2 BROKEN',
  },
  footer: 'COMMENT A OR B · MOST COMMENTS DECIDE DAY 3',
  followPill: 'FOLLOW FOR DAY 3',
};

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
    episode: 'ashline-day-02b-v3',
    derivedFrom: 'ashline-day-02b',
    lockSha256: v1Cfg.lockSha256,
    notes: 'Cold-open flare hook + Critic 5 fixes (persistent radio/mug, right-pane TAP-TAP, organic glass knock, 2nd-flare silhouette, Rule 2 cue, 6.5s modal)',
    narrator_atempo: NARR_TEMPO,
    margo_atempo: MARGO_TEMPO,
    dialogue,
  };
  fs.writeFileSync(V3_MAN_OUT, `${JSON.stringify(manOut, null, 2)}\n`, 'utf8');

  const cfgJs = `// Auto-generated by build_and_mix_ashline_d2b_v3.mjs --prep
window.ASHLINE_D2 = ${JSON.stringify({
    slug: 'ashline-day-02b-v3',
    lockSha256: v1Cfg.lockSha256,
    duration: DURATION,
    tapAt: TAP_AT,
    wipes,
    shots,
    captions,
    endingChoice,
  }, null, 2)};
`;
  fs.writeFileSync(STORY_OUT, cfgJs, 'utf8');
  console.log(`[2b-v3] Wrote manifest + story-config.js -> DURATION: ${DURATION.toFixed(2)}s (${shots.length} shots, ${captions.length} captions)`);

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
  const deadEventAt = tB08 + TAP_AT;
  const followAt = tB10 + 1.80;

  const af = [
    // Low ridge wind bed: drops deep (-28 dB quieter) during final dread breath right before TAP-TAP (never frozen!)
    `sine=frequency=52:duration=${DURATION},volume=0.042[dr1]`,
    `sine=frequency=77.8:duration=${DURATION},volume=0.025[dr2]`,
    `anoisesrc=color=pink:duration=${DURATION},lowpass=f=480,highpass=f=105,volume=0.056[wind]`,
    `[dr1][dr2][wind]amix=inputs=3:normalize=0,volume='if(between(t,${(tB08 + 0.15).toFixed(3)},${deadEventAt.toFixed(3)}),0.055,if(gte(t,${tB04.toFixed(2)}),0.78,0.56))':eval=frame[bed]`,

    // 0.05s instant flare strike HISSS + whistle (frame 0 scroll-stopper!)
    `anoisesrc=color=white:duration=1.20,highpass=f=900,lowpass=f=4600,afade=t=in:st=0:d=0.02,afade=t=out:st=0.22:d=0.98,volume=0.46,adelay=${ms(tB01 + 0.04)}|${ms(tB01 + 0.04)}[fl1]`,
    `sine=frequency=1180:duration=0.46,afade=t=in:st=0:d=0.04,afade=t=out:st=0.14:d=0.32,volume=0.22,adelay=${ms(tB01 + 0.06)}|${ms(tB01 + 0.06)}[flw1]`,

    // Tiny crisp vote-receipt sticker slap @ 0.20s
    `anoisesrc=color=pink:duration=0.065,highpass=f=1100,lowpass=f=4200,afade=t=out:st=0.008:d=0.057,volume=0.32,adelay=${ms(0.20)}|${ms(0.20)}[vp]`,

    // b02: second flare POP + distant rising hiss
    `sine=frequency=120:duration=0.26,afade=t=out:st=0.01:d=0.25,volume=0.84,adelay=${ms(tB02 + 2.65)}|${ms(tB02 + 2.65)}[fpop]`,
    `anoisesrc=color=white:duration=0.95,highpass=f=800,lowpass=f=3800,afade=t=in:st=0:d=0.04,afade=t=out:st=0.20:d=0.75,volume=0.36,adelay=${ms(tB02 + 2.70)}|${ms(tB02 + 2.70)}[fl2]`,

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

    // b08: faint timber floor creak @ +0.45s (so dread feels ALIVE!) + ORGANIC double knuckle-on-glass TAP-TAP!
    `sine=frequency=138:duration=0.38,afade=t=in:st=0:d=0.06,afade=t=out:st=0.12:d=0.26,volume=0.16,adelay=${ms(tB08 + 0.45)}|${ms(tB08 + 0.45)}[crk]`,
    // Knock 1 (woody knuckle thud 380Hz + glass crisp snap 1400-3200Hz + short glass ring 920Hz)
    `sine=frequency=380:duration=0.042,afade=t=out:st=0.004:d=0.038,volume=1.15,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[kn1a]`,
    `anoisesrc=color=brown:duration=0.028,highpass=f=700,lowpass=f=3200,afade=t=out:st=0.003:d=0.025,volume=1.45,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[kn1b]`,
    `sine=frequency=920:duration=0.075,afade=t=out:st=0.006:d=0.069,volume=0.40,adelay=${ms(deadEventAt)}|${ms(deadEventAt)}[kn1c]`,
    // Knock 2 (+0.26s, slightly harder!)
    `sine=frequency=410:duration=0.042,afade=t=out:st=0.004:d=0.038,volume=1.32,adelay=${ms(deadEventAt + 0.26)}|${ms(deadEventAt + 0.26)}[kn2a]`,
    `anoisesrc=color=brown:duration=0.028,highpass=f=750,lowpass=f=3400,afade=t=out:st=0.003:d=0.025,volume=1.65,adelay=${ms(deadEventAt + 0.26)}|${ms(deadEventAt + 0.26)}[kn2b]`,
    `sine=frequency=980:duration=0.085,afade=t=out:st=0.006:d=0.079,volume=0.46,adelay=${ms(deadEventAt + 0.26)}|${ms(deadEventAt + 0.26)}[kn2c]`,

    // b09 + b10: continuous creeping horror sub-drone + cold ridge wind through the 6.5s ending choice modal
    // (Removed cute 2200Hz mtk blip and 1046Hz fch chime per Cold-Scroller Critic!)
    `sine=frequency=50:duration=${Math.max(2.0, DURATION - tB09).toFixed(2)},afade=t=in:st=0:d=0.9,afade=t=out:st=${Math.max(0.5, DURATION - tB09 - 0.55).toFixed(2)}:d=0.55,volume=0.28,adelay=${ms(tB09)}|${ms(tB09)}[swl]`,
    `sine=frequency=74.8:duration=${Math.max(2.0, DURATION - tB10).toFixed(2)},afade=t=in:st=0:d=0.8,afade=t=out:st=${Math.max(0.5, DURATION - tB10 - 0.55).toFixed(2)}:d=0.55,volume=0.14,adelay=${ms(tB10)}|${ms(tB10)}[swl2]`,

    // b10: soft low modal drop thud (subtle, no chime!)
    `sine=frequency=58:duration=0.52,afade=t=out:st=0.04:d=0.48,volume=0.44,adelay=${ms(tB10)}|${ms(tB10)}[msl]`,

    '[bed][fl1][flw1][vp][fpop][fl2][rc1][sh1][sh2][sc1][sc2][br6][sq7][crk][kn1a][kn1b][kn1c][kn2a][kn2b][kn2c][swl][swl2][msl]amix=inputs=23:duration=longest:normalize=0,alimiter=limit=0.95:level=disabled[sfx]',
  ].join(';');

  console.log(`[2b-v3] Building ${DURATION.toFixed(2)}s stereo SFX WAV -> ${SFX_WAV}`);
  await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
  console.log(`[2b-v3] SFX WAV ready! Cold open flare @ 0.04s | Organic TAP-TAP @ ${deadEventAt.toFixed(2)}s | Modal ${MODAL_DUR}s`);
}

if (MODE_MEASURE) {
  console.log('[2b-v3] Measuring RAW and POST-FX loudness per line:');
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
  console.log(`[2b-v3] Mixing ${dialogue.length} voice lines -> ${VIDEO_OUT}`);
  const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
  const filters = ['[1:a]volume=0.68[sfx]'];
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
  console.log(`[2b-v3] DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
}
