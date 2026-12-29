// Reusable consecutive-frame burst extractor for Spider-Verse / reference animation study
// Usage:
//   node Trial/shared/extract-study-strip.mjs --input "<video>" --start <sec> --frames 12 --out "<strip.jpg>"
//   node Trial/shared/extract-study-strip.mjs --preset spiderverse
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const name = k.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) { args[name] = next; i++; }
      else args[name] = true;
    }
  }
  return args;
}

function extractStrip({ input, start, frames = 12, fps = 24, tile = '4x3', width = 420, out }) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const dur = (frames / fps) + 0.08;
  const vf = `fps=${fps},scale=${width}:-2,tile=${tile}:padding=6:color=black`;
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-ss', String(start),
    '-t', dur.toFixed(3),
    '-i', input,
    '-vf', vf,
    '-frames:v', '1',
    out,
  ], { stdio: 'inherit' });
  console.log(`Saved strip -> ${out}`);
}

const args = parseArgs(process.argv.slice(2));
if (args.preset === 'spiderverse') {
  const svDir = path.join(repoRoot, 'Trial', 'Inspiration', 'Spiderverse');
  const outDir = path.join(repoRoot, 'Trial', 'Inspiration_Analysis', 'spiderverse-frame-study');
  const files = fs.readdirSync(svDir).filter((f) => /\.(webm|mp4|mkv|mov)$/i.test(f));
  const find = (sub) => {
    const hit = files.find((f) => f.toLowerCase().includes(sub));
    return hit ? path.join(svDir, hit) : null;
  };
  const peter = find('peter parker');
  const trailer = find('trailer');
  const sunflower = find('sunflower');
  const jobs = [
    peter && { input: peter, start: 27.10, out: path.join(outDir, '01_peter_impact_flash.jpg') },
    peter && { input: peter, start: 43.28, out: path.join(outDir, '02_peter_split_panel.jpg') },
    peter && { input: peter, start: 68.25, out: path.join(outDir, '03_peter_triptych_bonk.jpg') },
    peter && { input: peter, start: 76.12, out: path.join(outDir, '04_peter_radial_burst.jpg') },
    trailer && { input: trailer, start: 4.50, out: path.join(outDir, '05_trailer_cmy_title.jpg') },
    trailer && { input: trailer, start: 113.28, out: path.join(outDir, '06_trailer_coral_impact.jpg') },
    sunflower && { input: sunflower, start: 38.45, out: path.join(outDir, '07_sunflower_sticker_wipe.jpg') },
  ].filter(Boolean);
  for (const job of jobs) extractStrip(job);
} else if (args.input && args.start && args.out) {
  extractStrip({
    input: path.resolve(args.input),
    start: Number(args.start),
    frames: Number(args.frames || 12),
    fps: Number(args.fps || 24),
    tile: args.tile || '4x3',
    width: Number(args.width || 420),
    out: path.resolve(args.out),
  });
} else {
  console.log('Usage: node Trial/shared/extract-study-strip.mjs --preset spiderverse');
  console.log('   or: node Trial/shared/extract-study-strip.mjs --input <file> --start <sec> --frames 12 --out <strip.jpg>');
  process.exit(1);
}
