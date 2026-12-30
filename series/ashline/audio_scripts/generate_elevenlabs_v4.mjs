// Thrifty ElevenLabs Generator for ASHLINE Day 1 v4 (Margo voice ID: NcWeYO7gk2SYzLw7EAMd)
// Reads ELEVENLABS_API_KEY from repo .env without EVER printing or logging the key!
// Modes:
//   node generate_elevenlabs_v4.mjs --check   (0 credits! Shows remaining quota + supports eleven_v3/v2)
//   node generate_elevenlabs_v4.mjs --run     (generates Margo's 3 lines + optional tiny SFX clips)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REPO = path.resolve(import.meta.dirname, '..', '..', '..');
const ENV_PATH = path.join(REPO, '.env');
const LOCK_PATH = path.join(REPO, 'series', 'ashline', 'scripts', 'day-01', 'script.v4.lock.json');
const V1_NARR_DIR = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-01', 'narrator');
const V1_LOG_PATH = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-01', 'generation_log.json');
const OUT_ROOT = path.join(REPO, 'series', 'ashline', 'audio', 'generated', 'day-01-v4');
const MANIFEST_OUT = path.join(REPO, 'series', 'ashline', 'audio', 'manifests', 'ashline-day-01-v4.json');

const VOICE_ID = 'NcWeYO7gk2SYzLw7EAMd';
const DO_CHECK = process.argv.includes('--check');
const DO_RUN = process.argv.includes('--run');
const WITH_SFX = process.argv.includes('--with-sfx');

function loadEnvKey(name) {
  const txt = fs.readFileSync(ENV_PATH, 'utf8');
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    if (line.slice(0, eq).trim() === name) {
      return line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    }
  }
  throw new Error(`Missing ${name} in .env`);
}

const API_KEY = loadEnvKey('ELEVENLABS_API_KEY');
const headers = { 'xi-api-key': API_KEY, 'Content-Type': 'application/json' };

async function getQuota() {
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers });
    if (!res.ok) return { unavailable: true, status: res.status };
    const d = await res.json();
    return {
      unavailable: false,
      tier: d.tier,
      used: d.character_count,
      limit: d.character_limit,
      remaining: d.character_limit - d.character_count,
    };
  } catch (e) {
    return { unavailable: true, status: String(e) };
  }
}

async function listModels() {
  const res = await fetch('https://api.elevenlabs.io/v1/models', { headers });
  if (!res.ok) return [];
  const arr = await res.json();
  return arr.filter((m) => m.can_do_text_to_speech).map((m) => ({ id: m.model_id, name: m.name }));
}

async function checkVoice() {
  const res = await fetch(`https://api.elevenlabs.io/v1/voices/${VOICE_ID}`, { headers });
  if (!res.ok) return { ok: false, status: res.status };
  const v = await res.json();
  return { ok: true, name: v.name, category: v.category, labels: v.labels };
}

if (DO_CHECK) {
  const q = await getQuota();
  const v = await checkVoice();
  const models = await listModels();
  console.log('=== ElevenLabs Safe Check (0 credits used) ===');
  console.log(q.unavailable ? `Quota: unavailable (key lacks user_read, status=${q.status})` : `Tier: ${q.tier} | Used: ${q.used} / ${q.limit} | Remaining: ${q.remaining} credits`);
  console.log('Voice:', JSON.stringify(v));
  console.log('TTS Models:', models.length ? models.map((m) => m.id).join(', ') : '(models_read not scoped; defaulting to eleven_multilingual_v2 or eleven_v3)');
  process.exit(0);
}

if (DO_RUN) {
  const qBefore = await getQuota();
  if (!qBefore.unavailable) console.log(`Quota before: ${qBefore.used}/${qBefore.limit} (${qBefore.remaining} left)`);

  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
  const spoken = lock.beats.filter((b) => b.speaker !== 'silence' && b.speaker !== 'ui');
  const v1Log = JSON.parse(fs.readFileSync(V1_LOG_PATH, 'utf8'));

  fs.mkdirSync(path.join(OUT_ROOT, 'narrator'), { recursive: true });
  fs.mkdirSync(path.join(OUT_ROOT, 'margo'), { recursive: true });
  fs.mkdirSync(path.join(OUT_ROOT, 'sfx'), { recursive: true });

  const log = {};
  const dialogue = [];

  // 1. Copy original locked NARRATOR WAVs untouched (0 credits, user loves his tone!)
  for (const b of spoken) {
    if (b.speaker === 'narrator') {
      const src = path.join(V1_NARR_DIR, `${b.id}.wav`);
      const dst = path.join(OUT_ROOT, 'narrator', `${b.id}.wav`);
      fs.copyFileSync(src, dst);
      log[b.id] = v1Log[b.id];
      dialogue.push({
        id: b.id,
        speaker: 'narrator',
        character: 'narrator',
        raw_s: v1Log[b.id].duration_s,
        fx: 'none',
        file: `narrator/${b.id}.wav`,
        text: b.ttsText || b.text,
        pauseAfterSec: b.pauseAfterSec ?? 0.5,
      });
    }
  }

  // 2. Choose best expressive model supported (default eleven_v3 if accessible, fallback eleven_multilingual_v2!)
  const models = await listModels();
  const hasV3 = models.length === 0 ? true : models.some((m) => m.id === 'eleven_v3');
  let modelId = process.argv.includes('--v2-model') ? 'eleven_multilingual_v2' : (hasV3 ? 'eleven_v3' : 'eleven_multilingual_v2');
  console.log(`Selected ElevenLabs model: ${modelId}`);

  // Critic 4 Stage A APPROVED human lines! (Total ~225 chars — ~2.2% of 10k monthly free credits!)
  const margoSpecs = {
    b02: {
      v3: "[warm, tired, soft exhale] Hey, Tower One—you made it up. Left the old pot on... sorry if it's awful.",
      v2: "Hey, Tower One—you made it up. Left the old pot on... sorry if it's awful.",
      settings: { stability: 0.42, similarity_boost: 0.80, style: 0.35, use_speaker_boost: true },
    },
    b07: {
      v3: "[soft, quiet, tired] Alright, I'm turning in. Get some rest... I'll catch you at sunrise.",
      v2: "Alright, I'm turning in. Get some rest... I'll catch you at sunrise.",
      settings: { stability: 0.50, similarity_boost: 0.80, style: 0.28, use_speaker_boost: true },
    },
    b12: {
      v3: "[panicked, breathless, tight voice] The line's dead—smoke's everywhere. [short gasp] Please... open the hatch.",
      v2: "The line's dead—smoke's everywhere. Please... open the hatch.",
      settings: { stability: 0.24, similarity_boost: 0.82, style: 0.68, use_speaker_boost: true },
    },
  };

  // Measure MP3 -> convert cleanly to 48 kHz mono WAV via ffmpeg
  const { execFileSync } = await import('node:child_process');

  for (const b of spoken) {
    if (b.speaker !== 'margo') continue;
    const spec = margoSpecs[b.id];
    const mp3Path = path.join(OUT_ROOT, 'margo', `${b.id}.mp3`);
    const wavPath = path.join(OUT_ROOT, 'margo', `${b.id}.wav`);

    if (!fs.existsSync(wavPath)) {
      const promptText = modelId === 'eleven_v3' ? spec.v3 : spec.v2;
      const payload = {
        text: promptText,
        model_id: modelId,
        voice_settings: modelId === 'eleven_v3'
          ? { stability: b.id === 'b12' ? 0.0 : 0.5 }
          : spec.settings,
      };
      let res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      // Safe fallback to eleven_multilingual_v2 WITHOUT bracket tags if v3 isn't enabled on this key/tier!
      if (!res.ok && modelId === 'eleven_v3') {
        console.log(`  [v3 HTTP ${res.status}] falling back cleanly to eleven_multilingual_v2 (no tags!)`);
        modelId = 'eleven_multilingual_v2';
        res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ text: spec.v2, model_id: modelId, voice_settings: spec.settings }),
        });
      }
      if (!res.ok) throw new Error(`TTS ${b.id} HTTP ${res.status}: ${await res.text()}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(mp3Path, buf);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mp3Path, '-ar', '48000', '-ac', '1', wavPath]);
      const usedTxt = modelId === 'eleven_v3' ? spec.v3 : spec.v2;
      console.log(`  [ElevenLabs ${modelId}] ${b.id} generated (${usedTxt.length} chars)`);
    } else {
      console.log(`  [skip cached] ${b.id}`);
    }

    const durStr = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wavPath], { encoding: 'utf8' }).trim();
    const dur = Number(parseFloat(durStr).toFixed(3));
    log[b.id] = {
      character: 'margo-elevenlabs',
      speaker: 'margo',
      model: modelId,
      voice_id: VOICE_ID,
      duration_s: dur,
      sample_rate: 48000,
      text: b.text,
      tts_prompt: modelId === 'eleven_v3' ? spec.v3 : spec.v2,
      output: `margo/${b.id}.wav`,
      timestamp: new Date().toISOString(),
    };
    dialogue.push({
      id: b.id,
      speaker: 'margo',
      character: 'margo-elevenlabs',
      raw_s: dur,
      fx: b.id === 'b12' ? 'radio_close_dry' : 'radio_distant',
      file: `margo/${b.id}.wav`,
      text: b.ttsText || b.text,
      pauseAfterSec: b.pauseAfterSec ?? 0.5,
    });
  }

  // Optional tiny high-value SFX via ElevenLabs Sound Generation (ONLY 2 ultra-short clips!)
  if (WITH_SFX) {
    const sfxSpecs = [
      { id: 'stair_clang', duration_seconds: 1.5, prompt: 'Single sharp metallic boot clang on an old iron fire lookout stair rung in silent mountain night forest, crisp echo' },
      { id: 'hatch_knocks', duration_seconds: 1.5, prompt: 'Two urgent muffled knuckles knocking frantically beneath a heavy bolted wooden trapdoor floor, quiet tense cabin' },
      { id: 'muffled_cough', duration_seconds: 1.2, prompt: 'Single quiet muffled female cough from smoky air underneath wooden floorboards, tense distant sound' },
    ];
    for (const sf of sfxSpecs) {
      const mp3P = path.join(OUT_ROOT, 'sfx', `${sf.id}.mp3`);
      const wavP = path.join(OUT_ROOT, 'sfx', `${sf.id}.wav`);
      if (fs.existsSync(wavP)) { console.log(`  [skip sfx] ${sf.id}`); continue; }
      const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
        method: 'POST',
        headers,
        body: JSON.stringify({ text: sf.prompt, duration_seconds: sf.duration_seconds, prompt_influence: 0.6 }),
      });
      if (!res.ok) {
        console.log(`  [SFX warn] ${sf.id} HTTP ${res.status} — keeping synthesized fallback`);
        continue;
      }
      fs.writeFileSync(mp3P, Buffer.from(await res.arrayBuffer()));
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mp3P, '-ar', '48000', '-ac', '2', wavP]);
      console.log(`  [ElevenLabs SFX] ${sf.id} (${sf.duration_seconds}s)`);
    }
  }

  // Sort dialogue strictly in script order!
  const order = new Map(spoken.map((b, i) => [b.id, i]));
  dialogue.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

  fs.writeFileSync(path.join(OUT_ROOT, 'generation_log.json'), `${JSON.stringify(log, null, 2)}\n`, 'utf8');
  const manifest = {
    episode: 'ashline-day-01-v4',
    lockSha256: lock.lock.sha256,
    narrator_atempo: 1.14,
    margo_atempo: 1.00,
    dialogue,
  };
  fs.writeFileSync(MANIFEST_OUT, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  const qAfter = await getQuota();
  if (!qAfter.unavailable && !qBefore.unavailable) {
    console.log(`Quota after:  ${qAfter.used}/${qAfter.limit} (${qAfter.remaining} left) | Spent this run: ${qAfter.used - qBefore.used} credits!`);
  }
  console.log(`DONE -> ${MANIFEST_OUT}`);
}
