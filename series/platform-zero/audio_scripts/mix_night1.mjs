// Zero-dependency Node 24 + FFmpeg Final Mixer for Platform Zero Night 1
// Combines generated per-line Qwen3-TTS WAVs (per manifests/night-01.json) with subtle per-character FX
// (PA radio bandpass + echo + static, Rook gentle room) OVER the existing Final Cut horror SFX track!
// Masters to -15 LUFS / -1.5 TP -> platform-zero-night1-voiced-82s.mp4
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const MANIFEST_PATH = path.join(ROOT, 'audio', 'manifests', 'night-01.json');
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const GEN_DIR = path.join(ROOT, 'audio', 'generated', manifest.episode);
const VIDEO_IN = path.join(ROOT, 'night1-animatic', 'platform-zero-night1-finalcut-82s.mp4');
const VIDEO_OUT = path.join(ROOT, 'night1-animatic', 'platform-zero-night1-voiced-82s.mp4');

const available = [];
const missing = [];
for (const line of manifest.dialogue) {
  const full = path.join(GEN_DIR, line.output);
  if (fs.existsSync(full)) available.push({ ...line, full });
  else missing.push(line.id);
}

console.log(`Found ${available.length}/${manifest.dialogue.length} dialogue WAVs.`);
if (missing.length) console.log(`Missing: ${missing.join(', ')}`);
if (!available.length) {
  console.error('No generated WAV files found yet. Run create_voice_profiles.py and generate_dialogue.py first!');
  process.exit(1);
}

const args = ['-y', '-v', 'error', '-i', VIDEO_IN]; // input 0 = video + baked SFX bed
const filters = ['[0:a]volume=0.72[sfx]'];
const mixTags = ['[sfx]'];

available.forEach((line, idx) => {
  const inIdx = idx + 1;
  args.push('-i', line.full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'pa_radio') {
    fx += ',highpass=f=420,lowpass=f=2600,aecho=0.8:0.5:110|240:0.28|0.16,volume=1.35';
  } else if (line.fx === 'rook_room') {
    fx += ',aecho=0.7:0.4:55:0.15,volume=1.18';
  } else {
    fx += ',volume=1.25';
  }
  const tag = `[v${inIdx}]`;
  filters.push(`[${inIdx}:a]${fx},adelay=${ms}|${ms}${tag}`);
  mixTags.push(tag);
});

filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[aout]`);

args.push(
  '-filter_complex', filters.join(';'),
  '-map', '0:v:0', '-map', '[aout]',
  '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-shortest',
  '-movflags', '+faststart',
  VIDEO_OUT,
);

await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});
console.log(`VOICED FINAL CUT DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
