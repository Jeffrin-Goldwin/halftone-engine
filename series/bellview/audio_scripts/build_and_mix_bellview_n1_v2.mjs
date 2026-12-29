// Stereo 85.35s SFX bed + 17-line Qwen3-TTS Mixer for "The Bellview — Night 1 / 7 v2"
// Non-destructive: outputs bellview-night1-v2-voiced.mp4 (v1 preserved untouched!)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Bellview';
const N1_DIR = path.join(ROOT, 'night1');
const QC_DIR = path.join(N1_DIR, 'qc');
fs.mkdirSync(QC_DIR, { recursive: true });

const SFX_WAV = path.join(QC_DIR, 'sfx_bellview_n1_v2.wav');
const VIDEO_IN = path.join(N1_DIR, 'bellview-night1-v2-sfx.mp4');
const VIDEO_OUT = path.join(N1_DIR, 'bellview-night1-v2-voiced.mp4');
const GEN_DIR = path.join(ROOT, 'audio', 'generated', 'night-01');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifests', 'bellview-night-01-v2.json'), 'utf8'));
const TEMPO = Number(manifest.narrator_atempo || 1.28);
const SFX_ONLY = process.argv.includes('--sfx-only');
const DURATION = 85.35;

const af = [
  `sine=frequency=46:duration=${DURATION},volume=0.045[d1]`,
  `sine=frequency=50.5:duration=${DURATION},volume=0.03[d2]`,
  `anoisesrc=color=pink:duration=${DURATION},lowpass=f=680,highpass=f=180,volume=0.032[rain]`,
  'sine=frequency=1100:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.10,adelay=1500|1500[tk1]',
  'sine=frequency=1100:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.10,adelay=3500|3500[tk2]',
  'sine=frequency=1100:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.11,adelay=48000|48000[tk3]',
  'sine=frequency=1100:duration=0.03,afade=t=out:st=0.004:d=0.026,volume=0.12,adelay=49500|49500[tk4]',
  'sine=frequency=68:duration=1.6,afade=t=in:st=0:d=0.25,afade=t=out:st=0.9:d=0.7,volume=0.24,adelay=37000|37000[r5]',
  'sine=frequency=240:duration=0.16,afade=t=out:st=0.01:d=0.15,volume=0.34,adelay=42750|42750[bolt1]',
  'sine=frequency=1480:duration=0.06,afade=t=out:st=0.005:d=0.055,volume=0.22,adelay=42750|42750[bolt2]',
  'sine=frequency=2450:duration=0.12,afade=t=out:st=0.006:d=0.114,volume=0.18,adelay=45350|45350[ktap]',
  'sine=frequency=1750:duration=0.05,afade=t=out:st=0.004:d=0.046,volume=0.28,adelay=46680|46680[lamp]',
  'sine=frequency=1320:duration=0.85,afade=t=out:st=0.72:d=0.13,volume=0.24,adelay=52100|52100[ph1a]',
  'sine=frequency=1680:duration=0.85,afade=t=out:st=0.72:d=0.13,volume=0.20,adelay=52100|52100[ph1b]',
  'sine=frequency=1320:duration=0.85,afade=t=out:st=0.72:d=0.13,volume=0.26,adelay=54600|54600[ph2a]',
  'sine=frequency=1680:duration=0.85,afade=t=out:st=0.72:d=0.13,volume=0.22,adelay=54600|54600[ph2b]',
  'sine=frequency=2850:duration=0.14,afade=t=out:st=0.005:d=0.135,volume=0.16,adelay=58200|58200[hkcl]',
  'sine=frequency=72:duration=0.55,afade=t=out:st=0.06:d=0.49,volume=0.32,adelay=62600|62600[elv]',
  'sine=frequency=980:duration=0.04,afade=t=out:st=0.003:d=0.037,volume=0.22,adelay=65900|65900[cut]',
  // Dead air (66.20–70.10s) -> drip -> lonely brass service-bell DING @ 68.57s!
  'sine=frequency=1180:duration=0.07,afade=t=out:st=0.004:d=0.066,volume=0.18,adelay=67550|67550[drip]',
  'sine=frequency=1760:duration=1.45,afade=t=out:st=0.015:d=1.435,volume=0.88,adelay=68570|68570[bell1]',
  'sine=frequency=3520:duration=0.95,afade=t=out:st=0.008:d=0.942,volume=0.42,adelay=68570|68570[bell2]',
  'sine=frequency=840:duration=0.05,afade=t=out:st=0.004:d=0.046,volume=0.20,adelay=70050|70050[iclk]',
  // Subtle bass tension swell under narrated b17 (73.64s) -> Choice Modal slam @ 80.35s!
  'sine=frequency=54:duration=5.8,afade=t=in:st=0:d=1.2,afade=t=out:st=4.4:d=1.4,volume=0.18,adelay=73640|73640[dilswell]',
  'sine=frequency=60:duration=0.46,afade=t=out:st=0.04:d=0.42,volume=0.34,adelay=80350|80350[cmslam]',
  "[d1][d2][rain]amix=inputs=3:normalize=0,volume='if(between(t,66.2,70.1),0.012,1.0)':eval=frame[bed]",
  '[bed][tk1][tk2][tk3][tk4][r5][bolt1][bolt2][ktap][lamp][ph1a][ph1b][ph2a][ph2b][hkcl][elv][cut][drip][bell1][bell2][iclk][dilswell][cmslam]amix=inputs=23:duration=longest:normalize=0,alimiter=limit=0.95[sfx]',
].join(';');

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

console.log(`1/2 Building 85.35s stereo SFX WAV -> ${SFX_WAV}`);
await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
if (SFX_ONLY) { console.log('SFX-only build complete!'); process.exit(0); }

console.log(`2/2 Mixing 17 WAVs (narrator @ ${TEMPO}x, voice_407 @ 1.00x intercom FX) -> ${VIDEO_OUT}`);
const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
const filters = ['[1:a]volume=0.62[sfx]'];
const mixTags = ['[sfx]'];

manifest.dialogue.forEach((line, idx) => {
  const full = path.resolve(GEN_DIR, line.file);
  if (!fs.existsSync(full)) throw new Error(`Missing WAV: ${full}`);
  const inIdx = idx + 2;
  args.push('-i', full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'intercom') {
    fx += ',highpass=f=450,lowpass=f=2450,aecho=0.8:0.45:80|190:0.22|0.12,volume=1.38';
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
console.log(`BELLVIEW NIGHT 1 V2 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
