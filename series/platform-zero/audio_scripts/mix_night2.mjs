// Stereo -15 LUFS Mixer for Platform Zero Night 2 ("The Empty Train", 77.7s)
// Narrator at pitch-preserved 1.22x (user-preferred pace!), June Vale untouched 1.00x w/ intercom radio FX!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero';
const N2_DIR = path.join(ROOT, 'night2-animatic');
const GEN_DIR = path.join(ROOT, 'audio', 'generated', 'night-02');
const VIDEO_IN = path.join(N2_DIR, 'platform-zero-night2-sfx.mp4');
const VIDEO_OUT = path.join(N2_DIR, 'platform-zero-night2-voiced.mp4');

const LINES = [
  { id: 'n2-nar-001',  start: 0.20,  fx: 'narr',     file: 'narrator/n2-nar-001.wav' },
  { id: 'n2-nar-002',  start: 3.25,  fx: 'narr',     file: 'narrator/n2-nar-002.wav' },
  { id: 'n2-nar-003',  start: 9.25,  fx: 'narr',     file: 'narrator/n2-nar-003.wav' },
  { id: 'n2-nar-004',  start: 14.90, fx: 'narr',     file: 'narrator/n2-nar-004.wav' },
  { id: 'n2-nar-005',  start: 19.30, fx: 'narr',     file: 'narrator/n2-nar-005.wav' },
  { id: 'n2-nar-006',  start: 26.15, fx: 'narr',     file: 'narrator/n2-nar-006.wav' },
  { id: 'n2-nar-007',  start: 31.70, fx: 'narr',     file: 'narrator/n2-nar-007.wav' },
  { id: 'n2-nar-008',  start: 36.95, fx: 'narr',     file: 'narrator/n2-nar-008.wav' },
  { id: 'n2-june-001', start: 39.85, fx: 'intercom', file: 'little-girl/n2-june-001.wav' },
  { id: 'n2-nar-009',  start: 42.00, fx: 'narr',     file: 'narrator/n2-nar-009.wav' },
  { id: 'n2-nar-010',  start: 44.55, fx: 'narr',     file: 'narrator/n2-nar-010.wav' },
  { id: 'n2-june-002', start: 51.75, fx: 'intercom', file: 'little-girl/n2-june-002.wav' },
  { id: 'n2-nar-011',  start: 55.35, fx: 'narr',     file: 'narrator/n2-nar-011.wav' },
  { id: 'n2-nar-012',  start: 60.75, fx: 'narr',     file: 'narrator/n2-nar-012.wav' },
  { id: 'n2-nar-013',  start: 64.55, fx: 'narr',     file: 'narrator/n2-nar-013.wav' },
  { id: 'n2-nar-014',  start: 69.00, fx: 'narr',     file: 'narrator/n2-nar-014.wav' },
];

const args = ['-y', '-v', 'error', '-i', VIDEO_IN];
const filters = ['[0:a]volume=0.80[sfx]'];
const mixTags = ['[sfx]'];

LINES.forEach((line, idx) => {
  const full = path.join(GEN_DIR, line.file);
  if (!fs.existsSync(full)) throw new Error(`Missing Night 2 WAV: ${full}`);
  const inIdx = idx + 1;
  args.push('-i', full);
  const ms = Math.round(line.start * 1000);
  let fx = 'aresample=48000,highpass=f=70';
  if (line.fx === 'intercom') {
    // Eerie disconnected cream intercom bandpass + faint ghostly echo, untouched 1.00x child pitch!
    fx += ',highpass=f=380,lowpass=f=2800,aecho=0.8:0.45:90|180:0.24|0.12,volume=1.35';
  } else {
    fx += ',atempo=1.22,volume=1.22';
  }
  const tag = `[v${inIdx}]`;
  filters.push(`[${inIdx}:a]${fx},pan=stereo|c0=c0|c1=c0,adelay=${ms}|${ms}${tag}`);
  mixTags.push(tag);
});

filters.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[aout]`);
args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', VIDEO_OUT);

await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
});
console.log(`NIGHT 2 VOICED MASTER DONE -> ${VIDEO_OUT} (${(fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(2)} MB)`);
