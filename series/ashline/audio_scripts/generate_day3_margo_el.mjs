// Generate ONLY 2 ultra-lean ElevenLabs eleven_v3 Margo WAVs for ASHLINE Day 3 (97 chars total!)
// Reads ELEVENLABS_API_KEY silently from .env — NEVER prints or logs the key!
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const ENV_PATH = path.join(REPO, '.env');
const VOICE_ID = 'NcWeYO7gk2SYzLw7EAMd';

function loadKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  if (!fs.existsSync(ENV_PATH)) throw new Error('Missing .env');
  const txt = fs.readFileSync(ENV_PATH, 'utf8');
  const m = txt.match(/^ELEVENLABS_API_KEY=(.+)$/m);
  if (!m) throw new Error('ELEVENLABS_API_KEY not found in .env');
  return m[1].trim().replace(/^["']|["']$/g, '');
}

async function synthLine(key, text, stability, outWav) {
  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  const tmpMp3 = outWav.replace(/\.wav$/i, '.mp3');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      model_id: 'eleven_v3',
      voice_settings: { stability, similarity_boost: 0.78, style: 0.0, use_speaker_boost: true },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`ElevenLabs HTTP ${res.status}: ${body.slice(0, 220)}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(tmpMp3, buf);
  const ff = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', tmpMp3, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', outWav], { stdio: 'inherit' });
  fs.rmSync(tmpMp3, { force: true });
  if (ff.status !== 0) throw new Error(`ffmpeg convert failed for ${outWav}`);
  const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outWav], { encoding: 'utf8' });
  return Number(parseFloat(pr.stdout).toFixed(3));
}

async function main() {
  const key = loadKey();
  const jobs = [
    { id: 'b07a', stability: 0.0, text: "[panting] Tower One... don't touch channel two!" },
    { id: 'b07b', stability: 0.5, text: "[whisper] Don't listen to her. Turn off the static." },
  ];
  const totalChars = jobs.reduce((a, j) => a + j.text.length, 0);
  console.log(`Generating 2 ElevenLabs eleven_v3 Margo lines for Day 3 (${totalChars} chars total, ~${(totalChars / 100).toFixed(2)}% of 10k cap)...`);

  const outDir = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-03', 'margo');
  const outLog = [];
  for (const j of jobs) {
    const wavPath = path.join(outDir, `${j.id}.wav`);
    const dur = await synthLine(key, j.text, j.stability, wavPath);
    outLog.push({ id: j.id, dur_s: dur, chars: j.text.length, stability: j.stability, text: j.text });
    console.log(`  [day-03] ${j.id}: ${dur.toFixed(2)}s (${j.text.length} chars, stability=${j.stability})`);
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '..', 'margo_log.json'), `${JSON.stringify(outLog, null, 2)}\n`, 'utf8');
  console.log(`DONE! Day 3 ElevenLabs spend: ${totalChars} chars.`);
}

main().catch((err) => { console.error(err.message); process.exit(1); });
