// Generate ONLY 4 ultra-lean ElevenLabs eleven_v3 Margo WAVs for ASHLINE Day 2A + Day 2B (~346 chars total!)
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
    { slug: 'day-02a', id: 'b03', stability: 0.0, text: "[panicked] Wait—close it! I'm not in your tower. [gasp] I never asked you to open it." },
    { slug: 'day-02a', id: 'b08', stability: 0.5, text: "[soft, calm] Morning, Tower One. Did you sleep alright? ...Your hatch looks unlatched." },
    { slug: 'day-02b', id: 'b03', stability: 0.0, text: "[panicked] No—stay inside! [gasp] That wasn't rescue. Nobody else has flares up here." },
    { slug: 'day-02b', id: 'b07', stability: 0.5, text: "[hushed] Wait... Dispatch checked the roster. [sigh] Nobody's supposed to be in Tower One." },
  ];
  const totalChars = jobs.reduce((a, j) => a + j.text.length, 0);
  console.log(`Generating 4 ElevenLabs eleven_v3 Margo lines (${totalChars} chars total, ~${(totalChars / 100).toFixed(1)}% of 10k cap)...`);

  const outLog = [];
  for (const j of jobs) {
    const wavPath = path.join(REPO, 'series', 'ashline', 'audio', 'generated', j.slug, 'margo', `${j.id}.wav`);
    const dur = await synthLine(key, j.text, j.stability, wavPath);
    outLog.push({ slug: j.slug, id: j.id, dur_s: dur, chars: j.text.length, stability: j.stability });
    console.log(`  [${j.slug}] ${j.id}: ${dur.toFixed(2)}s (${j.text.length} chars, stability=${j.stability})`);
  }
  console.log(`DONE! Total ElevenLabs spend this batch: ${totalChars} chars.`);
}

main().catch((err) => { console.error(err.message); process.exit(1); });
