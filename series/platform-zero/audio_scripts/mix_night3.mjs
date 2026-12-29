// Stereo -15 LUFS Mixer for Platform Zero Night 3 ("The Passenger List", 65.5s)
// Narrator at pitch-preserved 1.32x (+0.1 faster per user request!), June Vale untouched 1.00x w/ eerie intercom FX!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const N3_DIR = path.join(ROOT, 'night3-animatic');
const GEN_DIR = path.join(ROOT, 'audio', 'generated', 'night-03');
const VIDEO_IN = path.join(N3_DIR, 'platform-zero-night3-sfx.mp4');
const VIDEO_OUT = path.join(N3_DIR, 'platform-zero-night3-voiced.mp4');
const TEMPO = process.argv.find((a) => a.startsWith('--tempo='))?.split('=')[1] ?? '1.32';

const LINES = [
  { id: 'n3-nar-001',  start: 0.20,  fx: 'narr',     file: 'narrator/n3-nar-001.wav' },
  { id: 'n3-june-001', start: 3.95,  fx: 'intercom', file: 'little-girl/n3-june-001.wav' },
  { id: 'n3-nar-002',  start: 6.70,  fx: 'narr',     file: 'narrator/n3-nar-002.wav' },
  { id: 'n3-nar-003',  start: 11.20, fx: 'narr',     file: 'narrator/n3-nar-003.wav' },
  { id: 'n3-nar-004',  start: 14.85, fx: 'narr',     file: 'narrator/n3-nar-004.wav' },
  { id: 'n3-nar-005',  start: 18.95, fx: 'narr',     file: 'narrator/n3-nar-005.wav' },
  { id: 'n3-nar-006',  start: 21.85, fx: 'narr',     file: 'narrator/n3-nar-006.wav' },
  { id: 'n3-nar-007',  start: 25.25, fx: 'narr',     file: 'narrator/n3-nar-007.wav' },
  { id: 'n3-nar-008',  start: 30.15, fx: 'narr',     file: 'narrator/n3-nar-008.wav' },
  { id: 'n3-nar-009',  start: 34.10, fx: 'narr',     file: 'narrator/n3-nar-009.wav' },
  { id: 'n3-nar-010',  start: 36.45, fx: 'narr',     file: 'narrator/n3-nar-010.wav' },
  { id: 'n3-nar-011',  start: 41.80, fx: 'narr',     file: 'narrator/n3-nar-011.wav' },
  { id: 'n3-nar-012',  start: 45.75, fx: 'narr',     file: 'narrator/n3-nar-012.wav' },
  { id: 'n3-nar-013',  start: 49.35, fx: 'narr',     file: 'narrator/n3-nar-013.wav' },
  { id: 'n3-nar-014',  start: 51.75, fx: 'narr',     file: 'narrator/n3-nar-014.wav' },
  { id: 'n3-nar-015',  start: 54.40, fx: 'narr',     file: 'narrator/n3-nar-015.wav' },
];

const args = ['-y', '-v', 'error', '-i', VIDEO_IN];
const filters = ['[0:a]volume=0.82[sfx]'];
const mixTags = ['[sfx]'];

LINES.forEach((line, idx) => {
  const full = path.join(GEN_DIR, line.file);
  if (!fs.existsSync(full)) throw new Error(`Missing Night 3 WAV: ${full}`);
  const inIdx = idx + 1;
  args.push('-i', full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'intercom') {
    fx += ',highpass=f=380,lowpass=f=2800,aecho=0.8:0.45:90|180:0.24|0.12,volume=1.38';
  } else {
    fx += `,atempo=${TEMPO},volume=1.24`;
  }
  const tag = `[v${inIdx}]`;
  filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${ms}|${ms}${tag}`);
  mixTags.push(tag);
});

filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[aout]`);
args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', VIDEO_OUT);

console.log(`Mixing Night 3 (narrator atempo=${TEMPO}x, June 1.00x intercom FX)...`);
await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
});
console.log(`NIGHT 3 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
