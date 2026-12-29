// Non-destructive stereo mixer for Platform Zero Night 01 v3.1 (123.2s)
// Uses verified fixed SFX WAV (sfx_fixed_123s.wav) + night-01-v3.1.json manifest.
// Automatically uses nar-020_v31.wav if generated, OR cleanly falls back to existing nar-020.wav
// (logging explicitly which WAV was muxed — NEVER overwriting any existing WAV!).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const V31_DIR = path.join(ROOT, 'night1-animatic-v3.1');
const VIDEO_IN = path.join(V31_DIR, 'platform-zero-night1-v3.1-sfx.mp4');
const SFX_WAV = path.join(ROOT, 'night1-animatic', 'qc_full', 'sfx_fixed_123s.wav');
const VIDEO_OUT = path.join(V31_DIR, 'platform-zero-night1-v3.1-voiced.mp4');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'manifests', 'night-01-v3.1.json'), 'utf8'));
const BASE_GEN_DIR = path.join(ROOT, 'audio', 'generated', 'night-01-v3.1');
const FALLBACK_DIR = path.join(ROOT, 'audio', 'generated', 'night-01');

const args = ['-y', '-v', 'error', '-i', VIDEO_IN, '-i', SFX_WAV];
const filters = ['[1:a]volume=0.58[sfx]'];
const mixTags = ['[sfx]'];

const usedRetakes = [];
const usedFallbacks = [];

const tempoArg = process.argv.find((a) => a.startsWith('--tempo='));
const NARR_TEMPO = tempoArg ? Number.parseFloat(tempoArg.split('=')[1]) : 1.15;

console.log(`Narrator pitch-preserved atempo: ${NARR_TEMPO.toFixed(2)}x (nar-020_v31 >= 1.20x to clear Knock 1 @ 111.1s)`);

manifest.dialogue.forEach((line, idx) => {
  let full = path.resolve(BASE_GEN_DIR, line.output);
  if (!fs.existsSync(full)) {
    const fallback = path.join(FALLBACK_DIR, line.character, `${line.id}.wav`);
    if (!fs.existsSync(fallback)) throw new Error(`Missing WAV: ${full} (and fallback ${fallback})`);
    usedFallbacks.push(line.id);
    full = fallback;
  } else if (line.output.includes('night-01-v3.1')) {
    usedRetakes.push(line.id);
  }
  const inIdx = idx + 2;
  args.push('-i', full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'pa_radio') {
    fx += ',highpass=f=420,lowpass=f=2600,aecho=0.8:0.5:110|240:0.28|0.16,volume=1.35';
  } else if (line.fx === 'rook_room') {
    fx += ',aecho=0.7:0.4:55:0.15,volume=1.20';
  } else {
    // Pitch-preserved speed polish for slow Qwen3-TTS narrator clone
    const tempo = line.id === 'nar-020' ? Math.max(1.20, NARR_TEMPO) : NARR_TEMPO;
    if (tempo > 1.01) fx += `,atempo=${tempo.toFixed(3)}`;
    fx += ',volume=1.22';
  }
  const tag = `[v${inIdx}]`;
  filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${ms}|${ms}${tag}`);
  mixTags.push(tag);
});

console.log(`v3.1 Retake WAVs used: [${usedRetakes.join(', ') || 'none yet'}]`);
if (usedFallbacks.length) console.log(`Fallback WAVs used (pending retake): [${usedFallbacks.join(', ')}]`);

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
console.log(`V3.1 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
