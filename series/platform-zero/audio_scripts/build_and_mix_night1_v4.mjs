// Build stereo 97.2s SFX bed + mix Night 1 v4 (1.32x narrator, 1.00x Rook & PA, -15 LUFS / -1.5 TP)
// Rule enforced: ALWAYS put afade BEFORE adelay, amix normalize=0!
// Usage:
//   node build_and_mix_night1_v4.mjs --sfx-only   -> generates sfx_v4_97s.wav only
//   node build_and_mix_night1_v4.mjs              -> builds SFX + muxes voiced master MP4
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const V4_DIR = path.join(ROOT, 'night1-animatic-v4');
const QC_DIR = path.join(V4_DIR, 'qc');
fs.mkdirSync(QC_DIR, { recursive: true });

const SFX_WAV = path.join(QC_DIR, 'sfx_v4_97s.wav');
const VIDEO_IN = path.join(V4_DIR, 'platform-zero-night1-v4-sfx.mp4');
const VIDEO_OUT = path.join(V4_DIR, 'platform-zero-night1-v4-voiced.mp4');
const GEN_BASE = path.join(ROOT, 'audio', 'generated');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifests', 'night-01-v4.json'), 'utf8'));
const TEMPO = Number.parseFloat(process.argv.find((a) => a.startsWith('--tempo='))?.split('=')[1] ?? String(manifest.narrator_atempo));
const SFX_ONLY = process.argv.includes('--sfx-only');
const DURATION = 97.2;

const af = [
  `sine=frequency=48:duration=${DURATION},volume=0.05[d1]`,
  `sine=frequency=51.8:duration=${DURATION},volume=0.035[d2]`,
  `anoisesrc=color=brown:duration=${DURATION},lowpass=f=190,volume=0.085[rumble]`,
  `sine=frequency=120:duration=${DURATION},volume='if(lt(t,5.1),if(gt(sin(t*37),0.2),0.025,0.004),0.007)'[hum]`,
  // Key clink @ 13.75s (Shot 4 key_handoff)
  'sine=frequency=2100:duration=0.18,afade=t=out:st=0.01:d=0.17,volume=0.22,adelay=13750|13750[ck1]',
  'sine=frequency=3250:duration=0.14,afade=t=out:st=0.01:d=0.13,volume=0.14,adelay=13750|13750[ck2]',
  // Rule 1, 4, 6 clicks
  'sine=frequency=640:duration=0.05,afade=t=out:st=0.01:d=0.04,volume=0.10,adelay=26970|26970[rc1]',
  'sine=frequency=640:duration=0.05,afade=t=out:st=0.01:d=0.04,volume=0.10,adelay=37870|37870[rc4]',
  'sine=frequency=640:duration=0.05,afade=t=out:st=0.01:d=0.04,volume=0.12,adelay=46320|46320[rc6]',
  // Rule 2 echoing footsteps @ 31.1, 32.0, 32.9s
  'sine=frequency=115:duration=0.10,afade=t=out:st=0.01:d=0.09,volume=0.18,adelay=31100|31100[fs1]',
  'sine=frequency=112:duration=0.10,afade=t=out:st=0.01:d=0.09,volume=0.22,adelay=32000|32000[fs2]',
  'sine=frequency=118:duration=0.10,afade=t=out:st=0.01:d=0.09,volume=0.26,adelay=32900|32900[fs3]',
  // PA static bursts @ 34.6s (Rule 3) & 88.2s ("Welcome back, Noah.")
  'anoisesrc=color=white:duration=1.0,bandpass=f=1800:width_type=h:w=1400,afade=t=out:st=0.25:d=0.75,volume=0.10,adelay=34600|34600[pas1]',
  'anoisesrc=color=white:duration=1.9,bandpass=f=1600:width_type=h:w=1500,afade=t=out:st=0.9:d=1.0,volume=0.14,adelay=88200|88200[pas2]',
  // Rule 7 scratch thud @ 52.65s
  'sine=frequency=145:duration=0.28,afade=t=out:st=0.02:d=0.26,volume=0.28,adelay=52650|52650[r7]',
  // Gate 4 clank @ 59.35s + CRT beep @ 60.9s + clock ticks (61.8–64.8s)
  'sine=frequency=265:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.24,adelay=59350|59350[clank]',
  'sine=frequency=920:duration=0.08,afade=t=out:st=0.01:d=0.07,volume=0.14,adelay=60900|60900[crtb]',
  'sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.12,adelay=62000|62000[tk1]',
  'sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.13,adelay=63000|63000[tk2]',
  'sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.15,adelay=64000|64000[tk3]',
  // 12:16 AM ping @ 66.20s + override lever fail @ 70.35s
  'sine=frequency=520:duration=0.35,afade=t=out:st=0.02:d=0.33,volume=0.22,adelay=66200|66200[p0ping]',
  'sine=frequency=135:duration=0.45,afade=t=out:st=0.05:d=0.40,volume=0.28,adelay=70350|70350[levfail]',
  // Heavy train rumble + brake hiss -> DEAD SILENCE (78.60–88.15s)!
  'sine=frequency=62:duration=5.4,afade=t=in:st=0:d=0.4,afade=t=out:st=4.0:d=1.4,volume=0.26,adelay=73000|73000[trhit]',
  'anoisesrc=color=pink:duration=2.1,bandpass=f=2400:width_type=h:w=900,afade=t=out:st=0.6:d=1.5,volume=0.12,adelay=75600|75600[brake]',
  // THREE glass knocks ringing ALONE in dead silence (84.60, 85.90, 87.15s — matches night1-panels.js!)
  'sine=frequency=195:duration=0.14,afade=t=out:st=0.004:d=0.136,volume=1.15,adelay=84600|84600[k1a]',
  'sine=frequency=980:duration=0.055,afade=t=out:st=0.002:d=0.053,volume=0.55,adelay=84600|84600[k1b]',
  'sine=frequency=190:duration=0.14,afade=t=out:st=0.004:d=0.136,volume=1.25,adelay=85900|85900[k2a]',
  'sine=frequency=960:duration=0.055,afade=t=out:st=0.002:d=0.053,volume=0.62,adelay=85900|85900[k2b]',
  'sine=frequency=185:duration=0.15,afade=t=out:st=0.004:d=0.146,volume=1.35,adelay=87150|87150[k3a]',
  'sine=frequency=940:duration=0.06,afade=t=out:st=0.002:d=0.058,volume=0.70,adelay=87150|87150[k3b]',
  // PA sub boom @ 88.20s + Rule Reminder slam @ 90.05s + Choice Modal slam @ 92.30s
  'sine=frequency=56:duration=2.1,afade=t=in:st=0:d=0.05,afade=t=out:st=1.2:d=0.9,volume=0.28,adelay=88200|88200[paboom]',
  'sine=frequency=82:duration=0.32,afade=t=out:st=0.03:d=0.29,volume=0.30,adelay=90050|90050[rrslam]',
  'sine=frequency=64:duration=0.45,afade=t=out:st=0.04:d=0.41,volume=0.32,adelay=92300|92300[cmslam]',
  // Dead-air drop between 78.60s and 88.15s!
  "[d1][d2][rumble][hum]amix=inputs=4:normalize=0,volume='if(between(t,78.6,88.15),0.015,1.0)':eval=frame[bed]",
  '[bed][ck1][ck2][rc1][rc4][rc6][fs1][fs2][fs3][pas1][pas2][r7][clank][crtb][tk1][tk2][tk3][p0ping][levfail][trhit][brake][k1a][k1b][k2a][k2b][k3a][k3b][paboom][rrslam][cmslam]amix=inputs=30:duration=longest:normalize=0,alimiter=limit=0.95[sfx]',
].join(';');

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

console.log(`1/2 Building 97.2s stereo SFX WAV -> ${SFX_WAV}`);
await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);
if (SFX_ONLY) {
  console.log('SFX-only build complete!');
  process.exit(0);
}

console.log(`2/2 Mixing 22 approved WAVs (narrator atempo=${TEMPO.toFixed(2)}x, Rook & PA 1.00x) -> ${VIDEO_OUT}`);
const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
const filters = ['[1:a]volume=0.58[sfx]'];
const mixTags = ['[sfx]'];

manifest.dialogue.forEach((line, idx) => {
  const full = path.join(GEN_BASE, line.file);
  if (!fs.existsSync(full)) throw new Error(`Missing WAV: ${full}`);
  const inIdx = idx + 2;
  args.push('-i', full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'pa_radio') {
    fx += ',highpass=f=420,lowpass=f=2600,aecho=0.8:0.5:110|240:0.28|0.16,volume=1.35';
  } else if (line.fx === 'rook_room') {
    fx += ',aecho=0.7:0.4:55:0.15,volume=1.20';
  } else {
    fx += `,atempo=${TEMPO.toFixed(3)},volume=1.24`;
  }
  const tag = `[v${inIdx}]`;
  filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${ms}|${ms}${tag}`);
  mixTags.push(tag);
});

filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[aout]`);
args.push(
  '-filter_complex', filters.join(';'),
  '-map', '0:v:0', '-map', '[aout]',
  '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
  '-shortest', '-movflags', '+faststart',
  VIDEO_OUT,
);
await runFF(args);
console.log(`NIGHT 1 V4 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
