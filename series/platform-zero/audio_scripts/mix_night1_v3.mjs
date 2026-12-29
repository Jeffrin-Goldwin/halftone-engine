// Fast stereo mixer for Platform Zero Night 1 v3 Living Graphic Novel (123.2s)
// Combines v3 video + verified fixed SFX WAV + 22 untouched Qwen3-TTS WAVs -> platform-zero-night1-v3-voiced.mp4
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const V3_DIR = path.join(ROOT, 'night1-animatic-v3');
const VIDEO_IN = path.join(V3_DIR, 'platform-zero-night1-v3-sfx.mp4');
const SFX_WAV = path.join(ROOT, 'night1-animatic', 'qc_full', 'sfx_fixed_123s.wav');
const VIDEO_OUT = path.join(V3_DIR, 'platform-zero-night1-v3-voiced.mp4');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifests', 'night-01-full.json'), 'utf8'));
const GEN_DIR = path.join(ROOT, 'audio', 'generated', manifest.episode);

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
  if (line.fx === 'pa_radio') fx += ',highpass=f=420,lowpass=f=2600,aecho=0.8:0.5:110|240:0.28|0.16,volume=1.35';
  else if (line.fx === 'rook_room') fx += ',aecho=0.7:0.4:55:0.15,volume=1.20';
  else fx += ',volume=1.22';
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

await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});
console.log(`V3 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
