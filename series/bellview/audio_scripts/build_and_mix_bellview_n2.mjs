// Stereo 70.0s SFX bed + 12-line Qwen3-TTS Mixer for "The Bellview — Night 2 / 7"
// Narrator @ 1.28x pitch-preserved, Maren pitched gently -2.5st w/ cold-glass lowpass!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Bellview';
const N2_DIR = path.join(ROOT, 'night2');
const QC_DIR = path.join(N2_DIR, 'qc');
fs.mkdirSync(QC_DIR, { recursive: true });

const SFX_WAV = path.join(QC_DIR, 'sfx_bellview_n2.wav');
const VIDEO_IN = path.join(N2_DIR, 'bellview-night2-sfx.mp4');
const VIDEO_OUT = path.join(N2_DIR, 'bellview-night2-voiced.mp4');
const GEN_DIR = path.join(ROOT, 'audio', 'generated', 'night-02');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifests', 'bellview-night-02.json'), 'utf8'));
const TEMPO = Number(manifest.narrator_atempo || 1.28);
const SFX_ONLY = process.argv.includes('--sfx-only');
const DURATION = 70.0;

const af = [
  `sine=frequency=46:duration=${DURATION},volume=0.045[d1]`,
  `sine=frequency=50.5:duration=${DURATION},volume=0.028[d2]`,
  `anoisesrc=color=pink:duration=${DURATION},lowpass=f=660,highpass=f=180,volume=0.032[rain]`,
  // Call button click @ 0.45s + descending elevator cable groan @ 0.9s + doors slide @ 4.8s
  'sine=frequency=1650:duration=0.05,afade=t=out:st=0.004:d=0.046,volume=0.28,adelay=450|450[cbtn]',
  'sine=frequency=68:duration=3.2,afade=t=in:st=0:d=0.3,afade=t=out:st=2.2:d=1.0,volume=0.24,adelay=900|900[elvd]',
  'anoisesrc=color=brown:duration=1.1,lowpass=f=320,afade=t=in:st=0:d=0.15,afade=t=out:st=0.7:d=0.4,volume=0.18,adelay=4800|4800[doorop]',
  // Faint water drip inside empty cab @ 9.1s
  'sine=frequency=1220:duration=0.07,afade=t=out:st=0.004:d=0.066,volume=0.16,adelay=9100|9100[cdrip]',
  // Blueprint rustle @ 18.2s
  'anoisesrc=color=white:duration=0.6,bandpass=f=1800:width_type=h:w=1200,afade=t=out:st=0.2:d=0.4,volume=0.06,adelay=18200|18200[bp]',
  // Ritual: bolt CLACK @ 34.25s, key tap @ 36.65s, lamp chain CLICK @ 38.65s
  'sine=frequency=240:duration=0.16,afade=t=out:st=0.01:d=0.15,volume=0.34,adelay=34250|34250[bolt1]',
  'sine=frequency=1480:duration=0.06,afade=t=out:st=0.005:d=0.055,volume=0.22,adelay=34250|34250[bolt2]',
  'sine=frequency=2450:duration=0.12,afade=t=out:st=0.006:d=0.114,volume=0.18,adelay=36650|36650[ktap]',
  'sine=frequency=1750:duration=0.05,afade=t=out:st=0.004:d=0.046,volume=0.28,adelay=38650|38650[lamp]',
  // Two crisp fingernail taps on cold glass @ 48.25s & 48.75s!
  'sine=frequency=980:duration=0.05,afade=t=out:st=0.002:d=0.048,volume=0.58,adelay=48250|48250[tap1]',
  'sine=frequency=940:duration=0.05,afade=t=out:st=0.002:d=0.048,volume=0.64,adelay=48750|48750[tap2]',
  // PURE DEAD AIR (49.10–52.90s) -> ONE muffled knock against cold glass @ 51.38s!
  'sine=frequency=175:duration=0.16,afade=t=out:st=0.004:d=0.156,volume=1.18,adelay=51380|51380[knk1a]',
  'sine=frequency=690:duration=0.06,afade=t=out:st=0.002:d=0.058,volume=0.52,adelay=51380|51380[knk1b]',
  // Tension swell under narrated dilemma @ 58.64s -> Modal slam @ 65.00s!
  'sine=frequency=52:duration=5.8,afade=t=in:st=0:d=1.2,afade=t=out:st=4.4:d=1.4,volume=0.18,adelay=58640|58640[dilsw]',
  'sine=frequency=58:duration=0.46,afade=t=out:st=0.04:d=0.42,volume=0.34,adelay=65000|65000[cmslam]',
  // Duck bed dead during n2_b11 (49.10–52.90s)!
  "[d1][d2][rain]amix=inputs=3:normalize=0,volume='if(between(t,49.1,52.9),0.012,1.0)':eval=frame[bed]",
  '[bed][cbtn][elvd][doorop][cdrip][bp][bolt1][bolt2][ktap][lamp][tap1][tap2][knk1a][knk1b][dilsw][cmslam]amix=inputs=16:duration=longest:normalize=0,alimiter=limit=0.95[sfx]',
].join(';');

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

console.log(`1/2 Building 70.0s stereo SFX WAV -> ${SFX_WAV}`);
await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
if (SFX_ONLY) { console.log('SFX-only build complete!'); process.exit(0); }

console.log(`2/2 Mixing 12 WAVs (narrator @ ${TEMPO}x, Maren -2.5st cold-glass FX) -> ${VIDEO_OUT}`);
const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
const filters = ['[1:a]volume=0.62[sfx]'];
const mixTags = ['[sfx]'];

manifest.dialogue.forEach((line, idx) => {
  const full = path.join(GEN_DIR, line.file);
  if (!fs.existsSync(full)) throw new Error(`Missing WAV: ${full}`);
  const inIdx = idx + 2;
  args.push('-i', full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'outside_glass') {
    // Lower ~2.5 semitones to read as adult woman + cold-glass muffled lowpass!
    fx = 'asetrate=24000*0.86,aresample=48000,atempo=1.163,highpass=f=180,lowpass=f=1450,aecho=0.7:0.45:75:0.18,volume=1.42';
  } else {
    fx += `,atempo=${TEMPO.toFixed(3)},volume=1.24`;
  }
  const tag = `[v${inIdx}]`;
  filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${ms}|${ms}${tag}`);
  mixTags.push(tag);
});

filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[aout]`);
args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', VIDEO_OUT);
await runFF(args);
console.log(`BELLVIEW NIGHT 2 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
