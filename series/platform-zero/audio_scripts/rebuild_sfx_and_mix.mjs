// Fast zero-re-encode audio remux for Platform Zero Night 1 (123.2s)
// Fixes afade-before-adelay order so EVERY SFX (key clink, footsteps, PA static, lever fail,
// train rumble, brake hiss, AND the 3 glass knocks in dead silence!) rings out properly!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const ANIM = path.join(ROOT, 'night1-animatic');
const VIDEO_IN = path.join(ANIM, 'platform-zero-night1-finalcut-full.mp4');
const SFX_WAV = path.join(ANIM, 'qc_full', 'sfx_fixed_123s.wav');
const VIDEO_SFX_OUT = path.join(ANIM, 'platform-zero-night1-finalcut-full-fixedsfx.mp4');
const VIDEO_VOICED_OUT = path.join(ANIM, 'platform-zero-night1-voiced-full.mp4');
const MANIFEST_PATH = path.join(ROOT, 'audio', 'manifests', 'night-01-full.json');
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const GEN_DIR = path.join(ROOT, 'audio', 'generated', manifest.episode);
const DURATION = 123.2;

const af = [
  `sine=frequency=48:duration=${DURATION},volume=0.05[d1]`,
  `sine=frequency=51.8:duration=${DURATION},volume=0.035[d2]`,
  `anoisesrc=color=brown:duration=${DURATION},lowpass=f=190,volume=0.085[rumble]`,
  `sine=frequency=120:duration=${DURATION},volume='if(lt(t,6.7),if(gt(sin(t*37),0.2),0.025,0.004),0.007)'[hum]`,
  // Key clink @ 16.9s
  "sine=frequency=2100:duration=0.18,afade=t=out:st=0.01:d=0.17,volume=0.22,adelay=16900|16900[ck1]",
  "sine=frequency=3250:duration=0.14,afade=t=out:st=0.01:d=0.13,volume=0.14,adelay=16900|16900[ck2]",
  // Rule 2 echoing footsteps @ 40.2, 41.2, 42.2s
  "sine=frequency=115:duration=0.10,afade=t=out:st=0.01:d=0.09,volume=0.18,adelay=40200|40200[fs1]",
  "sine=frequency=112:duration=0.10,afade=t=out:st=0.01:d=0.09,volume=0.22,adelay=41200|41200[fs2]",
  "sine=frequency=118:duration=0.10,afade=t=out:st=0.01:d=0.09,volume=0.26,adelay=42200|42200[fs3]",
  // PA static bursts @ 44.8s & 115.0s
  "anoisesrc=color=white:duration=1.1,bandpass=f=1800:width_type=h:w=1400,afade=t=out:st=0.3:d=0.8,volume=0.10,adelay=44800|44800[pas1]",
  "anoisesrc=color=white:duration=2.1,bandpass=f=1600:width_type=h:w=1500,afade=t=out:st=1.0:d=1.1,volume=0.14,adelay=115000|115000[pas2]",
  // Rule clicks & Rule 7 scratch thud @ 67.9s
  "sine=frequency=640:duration=0.05,afade=t=out:st=0.01:d=0.04,volume=0.10,adelay=34800|34800[rc1]",
  "sine=frequency=640:duration=0.05,afade=t=out:st=0.01:d=0.04,volume=0.10,adelay=48950|48950[rc4]",
  "sine=frequency=640:duration=0.05,afade=t=out:st=0.01:d=0.04,volume=0.12,adelay=59950|59950[rc6]",
  "sine=frequency=145:duration=0.28,afade=t=out:st=0.02:d=0.26,volume=0.28,adelay=67900|67900[r7]",
  // Gate 4 clank @ 77.9s + CRT beep @ 79.9s + clock ticks (82–86s)
  "sine=frequency=265:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.24,adelay=77900|77900[clank]",
  "sine=frequency=920:duration=0.08,afade=t=out:st=0.01:d=0.07,volume=0.14,adelay=79900|79900[crtb]",
  "sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.12,adelay=82000|82000[tk1]",
  "sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.12,adelay=83000|83000[tk2]",
  "sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.12,adelay=84000|84000[tk3]",
  "sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.14,adelay=85000|85000[tk4]",
  "sine=frequency=1050:duration=0.03,afade=t=out:st=0.005:d=0.025,volume=0.16,adelay=86000|86000[tk5]",
  // 12:16 AM ping @ 87.6s + override lever fail @ 93.4s
  "sine=frequency=520:duration=0.35,afade=t=out:st=0.02:d=0.33,volume=0.20,adelay=87600|87600[p0ping]",
  "sine=frequency=135:duration=0.45,afade=t=out:st=0.05:d=0.40,volume=0.28,adelay=93400|93400[levfail]",
  // Heavy train rumble + brake hiss -> DEAD SILENCE (104.5–114.9s)!
  "sine=frequency=62:duration=6.2,afade=t=in:st=0:d=0.5,afade=t=out:st=4.6:d=1.6,volume=0.26,adelay=97100|97100[trhit]",
  "anoisesrc=color=pink:duration=2.3,bandpass=f=2400:width_type=h:w=900,afade=t=out:st=0.7:d=1.6,volume=0.12,adelay=100400|100400[brake]",
  // THREE unmistakable glass knocks ringing ALONE in dead silence (111.1, 112.4, 113.7s) — boosted for phone speakers!
  "sine=frequency=195:duration=0.14,afade=t=out:st=0.004:d=0.136,volume=1.15,adelay=111100|111100[k1a]",
  "sine=frequency=980:duration=0.055,afade=t=out:st=0.002:d=0.053,volume=0.55,adelay=111100|111100[k1b]",
  "sine=frequency=190:duration=0.14,afade=t=out:st=0.004:d=0.136,volume=1.25,adelay=112400|112400[k2a]",
  "sine=frequency=960:duration=0.055,afade=t=out:st=0.002:d=0.053,volume=0.62,adelay=112400|112400[k2b]",
  "sine=frequency=185:duration=0.15,afade=t=out:st=0.004:d=0.146,volume=1.35,adelay=113700|113700[k3a]",
  "sine=frequency=940:duration=0.06,afade=t=out:st=0.002:d=0.058,volume=0.70,adelay=113700|113700[k3b]",
  // PA sub boom @ 115.0s
  "sine=frequency=56:duration=2.6,afade=t=in:st=0:d=0.05,afade=t=out:st=1.5:d=1.1,volume=0.28,adelay=115000|115000[paboom]",
  "[d1][d2][rumble][hum]amix=inputs=4:normalize=0,volume='if(between(t,104.5,114.9),0.015,1.0)':eval=frame[bed]",
  "[bed][ck1][ck2][fs1][fs2][fs3][pas1][pas2][rc1][rc4][rc6][r7][clank][crtb][tk1][tk2][tk3][tk4][tk5][p0ping][levfail][trhit][brake][k1a][k1b][k2a][k2b][k3a][k3b][paboom]amix=inputs=30:duration=longest:normalize=0,alimiter=limit=0.95[sfx]"
].join(';');

const runFF = (args) => new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});

console.log('1/2 Generating fixed 123.2s stereo SFX WAV...');
await runFF(['-y', '-v', 'error', '-filter_complex', af, '-map', '[sfx]', '-t', String(DURATION), '-ar', '48000', '-ac', '2', SFX_WAV]);

console.log('2/2 Remuxing SFX + 22 untouched Qwen3-TTS WAVs (zero video re-encode)...');
const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
const filters = ['[1:a]volume=0.58[sfx]'];
const mixTags = ['[sfx]'];

manifest.dialogue.forEach((line, idx) => {
  const full = path.join(GEN_DIR, line.output);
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
    fx += ',volume=1.22';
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
  VIDEO_VOICED_OUT,
);
await runFF(args);

// Also refresh SFX-only finalcut MP4 cleanly
await runFF([
  '-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV,
  '-filter_complex', '[1:a]loudnorm=I=-15:TP=-1.5:LRA=11[aout]',
  '-map', '0:v:0', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
  '-shortest', '-movflags', '+faststart',
  VIDEO_SFX_OUT,
]);
fs.renameSync(VIDEO_SFX_OUT, VIDEO_IN);

console.log(`DONE! Fixed SFX + 22 voices -> ${VIDEO_VOICED_OUT} (${(fs.statSync(VIDEO_VOICED_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
