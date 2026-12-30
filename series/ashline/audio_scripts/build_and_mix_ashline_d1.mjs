// Build real-audio-timed story-config.js, stereo Firewatch SFX WAV, and final -15 LUFS voiced MP4
// Reads exact durations from series/ashline/audio/manifests/ashline-day-01*.json!
// Modes:
//   node build_and_mix_ashline_d1.mjs --prep [--v4]  (compute exact shot timeline -> update manifest + story-config.js + SFX WAV)
//   node build_and_mix_ashline_d1.mjs --mix  [--v4]  (mux sfx MP4 + 9 Qwen3-TTS + 3 ElevenLabs eleven_v3 WAVs -> voiced master MP4!)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const IS_V6 = process.argv.includes('--v6');
const IS_V5 = process.argv.includes('--v5');
const IS_V4 = process.argv.includes('--v4');
const IS_V3 = process.argv.includes('--v3');
const IS_V2 = process.argv.includes('--v2');
const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const LOCK_PATH = path.join(REPO, 'series', 'ashline', 'scripts', 'day-01', IS_V6 ? 'script.v6.lock.json' : (IS_V5 ? 'script.v5.lock.json' : (IS_V4 ? 'script.v4.lock.json' : (IS_V3 ? 'script.v2.lock.json' : 'script.lock.json'))));
const MANIFEST_PATH = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', IS_V6 ? 'ashline-day-01-v6.json' : (IS_V5 ? 'ashline-day-01-v5.json' : (IS_V4 ? 'ashline-day-01-v4.json' : (IS_V3 ? 'ashline-day-01-v3.json' : (IS_V2 ? 'ashline-day-01-v2.json' : 'ashline-day-01.json')))));
const GEN_DIR = path.join(REPO, 'series', 'ashline', 'audio', 'generated', IS_V6 ? 'day-01-v6' : (IS_V5 ? 'day-01-v5' : (IS_V4 ? 'day-01-v4' : (IS_V3 ? 'day-01-v3' : (IS_V2 ? 'day-01-v2' : 'day-01')))));
const EP_DIR = path.join(REPO, 'series', 'ashline', 'episodes', 'day1');
const QC_DIR = path.join(EP_DIR, 'qc');
const STORY_OUT = path.join(EP_DIR, 'src', 'story-config.js');
const SFX_WAV = path.join(QC_DIR, 'sfx_ashline_d1.wav');
const VIDEO_IN = path.join(EP_DIR, 'ashline-day1-sfx.mp4');
const VIDEO_OUT = path.join(EP_DIR, IS_V6 ? 'ashline-day1-v6-voiced.mp4' : (IS_V5 ? 'ashline-day1-v5-voiced.mp4' : (IS_V4 ? 'ashline-day1-v4-voiced.mp4' : (IS_V3 ? 'ashline-day1-v3-voiced.mp4' : (IS_V2 ? 'ashline-day1-v2-voiced.mp4' : 'ashline-day1-voiced.mp4')))));

fs.mkdirSync(QC_DIR, { recursive: true });
const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
const man = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

const NARR_TEMPO = Number(man.narrator_atempo || 1.24);
const MARGO_TEMPO = Number(man.margo_atempo || 1.06);
const MODE_PREP = process.argv.includes('--prep');
const MODE_MIX = process.argv.includes('--mix');

const lineById = new Map(man.dialogue.map((l) => [l.id, l]));

// Compute exact zero-overlap timeline strictly from real measured WAV durations!
let cursor = 0.25; // crisp lead-in before narrator speaks on Frame 1 Vista
const shots = [];
const captions = [];
const wipes = [];
const beatTiming = {};

lock.beats.forEach((b, idx) => {
  const shotId = idx + 1;
  const start = Number((idx === 0 ? 0.0 : cursor).toFixed(3));
  let dur = 0;

  if (b.speaker === 'silence') {
    dur = Number(b.silenceDurationSec || 3.8);
    beatTiming[b.id] = { start, end: Number((start + dur).toFixed(3)) };
    cursor = Number((start + dur).toFixed(3));
  } else if (b.speaker === 'ui') {
    dur = Number(b.pauseAfterSec || 4.9);
    beatTiming[b.id] = { start, end: Number((start + dur).toFixed(3)) };
    cursor = Number((start + dur).toFixed(3));
  } else {
    const line = lineById.get(b.id);
    if (!line) throw new Error(`Missing TTS line in manifest for beat ${b.id}`);
    const tempo = Number(line.atempo_override || (b.speaker === 'margo' ? MARGO_TEMPO : (b.id === 'b08' && (IS_V4 || IS_V5 || IS_V6) ? 1.28 : NARR_TEMPO)));
    const playDur = Number((line.raw_s / tempo).toFixed(3));
    const vStart = Number((idx === 0 ? 0.35 : start + 0.16).toFixed(3));
    const vEnd = Number((vStart + playDur).toFixed(3));
    const gap = Number(b.pauseAfterSec || 0.55);

    line.start = vStart;
    line.end = vEnd;
    line.play_s = playDur;
    line.atempo = tempo;

    const shotEnd = Number((vEnd + gap).toFixed(3));
    dur = Number((shotEnd - start).toFixed(3));
    beatTiming[b.id] = { start, end: shotEnd, vStart, vEnd };

    const spLabel = b.speaker === 'margo' ? (b.id === 'b12' ? 'MARGO · NO STATIC' : 'MARGO · CH 2') : null;
    if (Array.isArray(b.captionChunks) && b.captionChunks.length > 0) {
      b.captionChunks.forEach((ch, ci) => {
        const cs = Number((vStart + Number(ch.rawStart || 0) / tempo).toFixed(3));
        const isLast = ci === b.captionChunks.length - 1;
        const ceRaw = vStart + Number(ch.rawEnd || line.raw_s) / tempo;
        const ce = Number((isLast ? ceRaw + Math.min(gap * 0.65, 0.38) : ceRaw).toFixed(3));
        captions.push({ s: cs, e: ce, sp: spLabel, spAlert: b.id === 'b12', html: ch.html });
      });
    } else if (b.captionHtml) {
      const capStart = b.id === 'b10' ? Number((start + 0.48).toFixed(3)) : vStart;
      captions.push({
        s: capStart,
        e: Number((vEnd + Math.min(gap * 0.65, 0.38)).toFixed(3)),
        sp: spLabel,
        spAlert: b.id === 'b12',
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

  // Comic gutter wipes on key scene transitions (not into silence/modal/snap!)
  if (idx > 0 && !['anomaly_wire_snap', 'anomaly_tower2_split', 'dead_air_clang', 'margo_close_twist', 'choice_modal'].includes(b.shotKind)) {
    wipes.push(start);
  }
});

const DURATION = Number(cursor.toFixed(3));

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

if (MODE_PREP || (!MODE_PREP && !MODE_MIX)) {
  // 1. Update manifest with exact non-overlapping timestamps
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(man, null, 2)}\n`, 'utf8');

  // 2. Write story-config.js (zero guessed times!)
  const cfg = `// Auto-generated from real measured WAV durations + ${path.basename(LOCK_PATH)} (SHA-256: ${lock.lock.sha256.slice(0, 12)})
// ZERO overlaps! Regenerate via series/ashline/audio_scripts/build_and_mix_ashline_d1.mjs --prep ${IS_V6 ? '--v6' : IS_V5 ? '--v5' : IS_V4 ? '--v4' : ''}
window.ASHLINE_D1 = ${JSON.stringify({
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
  console.log(`Updated manifest + story-config.js -> TOTAL DURATION: ${DURATION.toFixed(2)}s (${shots.length} shots, ${captions.length} captions)`);

  // 3. Build rich stereo 48 kHz Firewatch SFX WAV (ALWAYS afade BEFORE adelay, normalize=0!)
  const ms = (sec) => Math.max(0, Math.round(sec * 1000));
  const tB02 = beatTiming.b02.start;
  const tB03 = beatTiming.b03.start;
  const tB04 = beatTiming.b04.start;
  const tB06 = beatTiming.b06.start;
  const tB06d = beatTiming.b06.end - tB06;
  const tB07 = beatTiming.b07.start;
  const tB08 = beatTiming.b08.start;
  const tB09 = beatTiming.b09.start;
  const tB10 = beatTiming.b10.start;
  const tB11 = beatTiming.b11.start;
  const tB11End = beatTiming.b11.end;
  const tB12 = beatTiming.b12.start;
  const tB12End = beatTiming.b12.end;
  const tB13 = beatTiming.b13.start;
  const tB14 = beatTiming.b14.start;

  const snapAt = Math.ceil((tB08 * 24) + 10) / 24; // exact rendered frame fIdx=10!
  const clangAt = tB11 + 3.25; // right at end of 3.8s pure dead-air drop!
  const cough1 = tB12End - 0.80; // muffled cough under floorboards right after Margo!
  const knock1 = tB12End - 0.52;
  const knock2 = tB12End - 0.24;
  const cough2 = tB13 + (IS_V6 ? 3.92 : 4.30); // aligned right inside dramatic pause before "And someone's coughing under your floor."
  const followAt = tB14 + 1.50;

  const af = [
    // Atmospheric beds: warm low mountain chord + pine wind noise (PURE DEAD AIR b11 -> tense 0.35 after clang!)
    `sine=frequency=55:duration=${DURATION},volume=0.042[dr1]`,
    `sine=frequency=82.4:duration=${DURATION},volume=0.025[dr2]`,
    `anoisesrc=color=pink:duration=${DURATION},lowpass=f=480,highpass=f=110,volume=0.048[wind]`,
    `[dr1][dr2][wind]amix=inputs=3:normalize=0,volume='if(between(t,${tB11.toFixed(2)},${clangAt.toFixed(2)}),0.008,if(gte(t,${tB08.toFixed(2)}),0.35,1.0))':eval=frame[bed]`,

    // Wildfire distant crackle rises cleanly after wire snap (muted strictly through clangAt!)
    `anoisesrc=color=brown:duration=${DURATION},lowpass=f=1400,highpass=f=220,volume='if(between(t,${tB11.toFixed(2)},${clangAt.toFixed(2)}),0.0,if(gte(t,${tB09.toFixed(2)}),0.055,0.0))':eval=frame[fire]`,

    // Distant crow caw texture in Act 1 vista (b01) + soft crickets in night signal (b07)
    `sine=frequency=680:duration=0.34,afade=t=in:st=0:d=0.04,afade=t=out:st=0.08:d=0.26,volume=0.14,adelay=${ms(1.4)}|${ms(1.4)}[crow]`,
    `sine=frequency=4100:duration=0.08,afade=t=out:st=0.01:d=0.07,volume=0.05,adelay=${ms(tB07 + 0.8)}|${ms(tB07 + 0.8)}[crk]`,

    // Radio squelch bursts (b02 intro, b07 goodnight, crisp clean click on b12)
    `anoisesrc=color=white:duration=0.14,highpass=f=900,lowpass=f=3200,afade=t=out:st=0.02:d=0.12,volume=0.18,adelay=${ms(tB02 + 0.05)}|${ms(tB02 + 0.05)}[sq1]`,
    `anoisesrc=color=white:duration=0.12,highpass=f=900,lowpass=f=3200,afade=t=out:st=0.02:d=0.10,volume=0.16,adelay=${ms(tB07 + 0.05)}|${ms(tB07 + 0.05)}[sq2]`,
    `sine=frequency=1180:duration=0.045,afade=t=out:st=0.004:d=0.041,volume=0.28,adelay=${ms(tB12 + 0.05)}|${ms(tB12 + 0.05)}[iclk]`,

    // Brass Fire Finder gear ticks (b03)
    `sine=frequency=1650:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.18,adelay=${ms(tB03 + 0.6)}|${ms(tB03 + 0.6)}[ff1]`,
    `sine=frequency=1690:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.18,adelay=${ms(tB03 + 1.0)}|${ms(tB03 + 1.0)}[ff2]`,
    `sine=frequency=1730:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.20,adelay=${ms(tB03 + 1.4)}|${ms(tB03 + 1.4)}[ff3]`,

    // Heavy iron trapdoor bolt CLACK (b04)
    `sine=frequency=210:duration=0.14,afade=t=out:st=0.01:d=0.13,volume=0.38,adelay=${ms(tB04 + 1.0)}|${ms(tB04 + 1.0)}[bl1]`,
    `sine=frequency=1420:duration=0.07,afade=t=out:st=0.005:d=0.065,volume=0.24,adelay=${ms(tB04 + 1.0)}|${ms(tB04 + 1.0)}[bl2]`,

    // Ritual montage cues (shutter clunk, pencil scratch, lantern switch click!)
    `sine=frequency=160:duration=0.16,afade=t=out:st=0.01:d=0.15,volume=0.32,adelay=${ms(tB06 + 0.45)}|${ms(tB06 + 0.45)}[sh1]`,
    `anoisesrc=color=white:duration=0.28,highpass=f=2200,lowpass=f=5000,afade=t=out:st=0.10:d=0.18,volume=0.14,adelay=${ms(tB06 + tB06d * 0.46)}|${ms(tB06 + tB06d * 0.46)}[pen]`,
    `sine=frequency=1820:duration=0.04,afade=t=out:st=0.004:d=0.036,volume=0.34,adelay=${ms(tB06 + tB06d * 0.80)}|${ms(tB06 + tB06d * 0.80)}[lsw]`,

    // Wire SNAP impact! (electrical pop + whip twang synced straight to 5f coral flash!)
    `sine=frequency=920:duration=0.38,afade=t=out:st=0.01:d=0.37,volume=0.68,adelay=${ms(snapAt)}|${ms(snapAt)}[snp1]`,
    `sine=frequency=110:duration=0.42,afade=t=out:st=0.02:d=0.40,volume=0.72,adelay=${ms(snapAt)}|${ms(snapAt)}[snp2]`,
    `anoisesrc=color=white:duration=0.09,highpass=f=1200,afade=t=out:st=0.005:d=0.085,volume=0.52,adelay=${ms(snapAt)}|${ms(snapAt)}[snp3]`,

    // Hollow white-gutter split thump (b10)
    `sine=frequency=62:duration=0.52,afade=t=out:st=0.04:d=0.48,volume=0.56,adelay=${ms(tB10 + 0.45)}|${ms(tB10 + 0.45)}[spl]`,

    // Sharp metallic stair-rung CLANG shattering dead air (boosted & tightened to 0.62s clear of b12!)
    `sine=frequency=340:duration=0.62,afade=t=out:st=0.012:d=0.608,volume=1.90,adelay=${ms(clangAt)}|${ms(clangAt)}[clg1]`,
    `sine=frequency=1120:duration=0.50,afade=t=out:st=0.008:d=0.492,volume=1.35,adelay=${ms(clangAt)}|${ms(clangAt)}[clg2]`,
    `anoisesrc=color=white:duration=0.14,highpass=f=600,lowpass=f=3200,afade=t=out:st=0.005:d=0.135,volume=0.65,adelay=${ms(clangAt)}|${ms(clangAt)}[clg3]`,

    // Muffled floorboard cough/wheeze (b12 & b13) + two frantic knocks beneath timber trapdoor (b12)!
    `anoisesrc=color=pink:duration=0.26,lowpass=f=480,highpass=f=120,afade=t=in:st=0:d=0.03,afade=t=out:st=0.06:d=0.20,volume=0.68,adelay=${ms(cough1)}|${ms(cough1)}[cg1]`,
    `sine=frequency=145:duration=0.14,afade=t=out:st=0.008:d=0.132,volume=1.68,adelay=${ms(knock1)}|${ms(knock1)}[kn1]`,
    `sine=frequency=135:duration=0.14,afade=t=out:st=0.008:d=0.132,volume=1.82,adelay=${ms(knock2)}|${ms(knock2)}[kn2]`,
    `anoisesrc=color=pink:duration=0.34,lowpass=f=420,highpass=f=110,afade=t=in:st=0:d=0.05,afade=t=out:st=0.12:d=0.22,volume=0.56,adelay=${ms(cough2)}|${ms(cough2)}[cg2]`,

    // Tension swell (b13) + Choice Modal slam (b14) + Follow chime
    `sine=frequency=52:duration=${Math.max(2, tB14 - tB13).toFixed(2)},afade=t=in:st=0:d=1.2,afade=t=out:st=${Math.max(0.5, tB14 - tB13 - 1.0).toFixed(2)}:d=1.0,volume=0.22,adelay=${ms(tB13)}|${ms(tB13)}[swl]`,
    `sine=frequency=58:duration=0.48,afade=t=out:st=0.04:d=0.44,volume=0.46,adelay=${ms(tB14)}|${ms(tB14)}[msl]`,
    `sine=frequency=1046:duration=0.35,afade=t=out:st=0.01:d=0.34,volume=0.24,adelay=${ms(followAt)}|${ms(followAt)}[fch]`,

    '[bed][fire][crow][crk][sq1][sq2][iclk][ff1][ff2][ff3][bl1][bl2][sh1][pen][lsw][snp1][snp2][snp3][spl][clg1][clg2][clg3][cg1][kn1][kn2][cg2][swl][msl][fch]amix=inputs=29:duration=longest:normalize=0,alimiter=limit=0.95[sfx]',
  ].join(';');

  console.log(`Building ${DURATION.toFixed(2)}s stereo Firewatch SFX WAV -> ${SFX_WAV}`);
  await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
  console.log(`SFX WAV ready! Dead-air window: ${tB11.toFixed(2)}s -> ${(clangAt - 0.05).toFixed(2)}s | CLANG @ ${clangAt.toFixed(2)}s`);
}

if (MODE_MIX) {
  // Refuse to mux against a stale video MP4 whose duration drifts from story-config.js!
  if (!fs.existsSync(VIDEO_IN)) throw new Error(`Missing video input: ${VIDEO_IN}`);
  const { spawnSync } = await import('node:child_process');
  const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', VIDEO_IN], { encoding: 'utf8' });
  const vidDur = parseFloat((pr.stdout || '').trim());
  if (!Number.isFinite(vidDur) || Math.abs(vidDur - DURATION) > 0.20) {
    throw new Error(`Stale ${path.basename(VIDEO_IN)} duration (${vidDur}s) does not match story-config.js (${DURATION}s). Run render.mjs first!`);
  }
  const elCount = man.dialogue.filter((l) => String(l.character || '').includes('elevenlabs')).length;
  const qwCount = man.dialogue.length - elCount;
  console.log(`Mixing ${qwCount} Qwen3-TTS + ${elCount} ElevenLabs WAVs (narrator @ ${NARR_TEMPO}x, b08 @ ${(IS_V4 || IS_V5 || IS_V6) ? 1.28 : NARR_TEMPO}x, margo @ ${MARGO_TEMPO}x) -> ${VIDEO_OUT}`);
  const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
  const filters = ['[1:a]volume=0.66[sfx]'];
  const mixTags = ['[sfx]'];

  man.dialogue.forEach((line, idx) => {
    const full = path.resolve(GEN_DIR, line.file);
    if (!fs.existsSync(full)) throw new Error(`Missing WAV: ${full}`);
    const inIdx = idx + 2;
    args.push('-i', full);
    const ms = Math.round(line.start * 1000);
    const lineTempo = Number(line.atempo || line.atempo_override || (line.speaker === 'margo' ? MARGO_TEMPO : (line.id === 'b08' && (IS_V4 || IS_V5 || IS_V6) ? 1.28 : NARR_TEMPO)));
    let fx = 'aresample=48000,highpass=f=68';
    if (line.fx === 'radio_distant') {
      // Warm analog forestry radio across the valley — boost INSIDE passband (520 Hz > highpass 320 Hz)!
      const mGain = line.id === 'b07' ? 4.60 : 2.40;
      fx += `,atempo=${lineTempo.toFixed(3)},highpass=f=320,lowpass=f=3100,equalizer=f=520:width_type=o:width=1.2:g=2.0,aecho=0.7:0.38:42|88:0.12|0.06,volume=${mGain.toFixed(2)}`;
    } else if (line.fx === 'radio_close_dry') {
      // Close, warm, dry intimate mic (NO reverb/echo!) — v5/v6 use user-provided stability-15 MP3 (-19.7 dB raw)!
      const cGain = (IS_V5 || IS_V6) ? 0.90 : 0.46;
      fx += `,atempo=${lineTempo.toFixed(3)},lowpass=f=11000,equalizer=f=185:width_type=o:width=1.3:g=1.6,volume=${cGain.toFixed(2)}`;
    } else {
      // Natural warm campfire storyteller EQ resampled to 48 kHz; add +2.5 dB @ 3.5 kHz presence on v6 b10/b13 matching b01!
      const nGain = line.id === 'b13' ? 0.96 : (line.id === 'b08' && (IS_V4 || IS_V5 || IS_V6) ? 1.00 : 1.12);
      const presence = (IS_V6 && (line.id === 'b10' || line.id === 'b13')) ? ',equalizer=f=3500:width_type=o:width=1.4:g=2.5' : '';
      fx += `,atempo=${lineTempo.toFixed(3)},lowpass=f=12000,equalizer=f=150:width_type=o:width=1.2:g=2.0${presence},volume=${nGain.toFixed(2)}`;
    }
    const tag = `[v${inIdx}]`;
    filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${ms}|${ms}${tag}`);
    mixTags.push(tag);
  });

  filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11,volume=-0.2dB,alimiter=limit=0.84:level=disabled[aout]`);
  args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', VIDEO_OUT);
  await runFF(args);
  console.log(`ASHLINE DAY 1 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
}
