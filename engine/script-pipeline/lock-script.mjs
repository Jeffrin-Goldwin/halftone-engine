// Validate a structured episode script draft and freeze it as script.lock.json with a canonical SHA-256 hash.
// Zero external dependencies (Node 24+).
//
// Usage:
//   node Scripts/script-pipeline/lock-script.mjs --in <script.draft.json> [--out <script.lock.json>] [--dry-run]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  const eq = process.argv.find((a) => a.startsWith(`${flag}=`));
  return eq ? eq.slice(flag.length + 1) : fallback;
}

const inPath = getArg('--in');
if (!inPath) {
  console.error('Usage: node Scripts/script-pipeline/lock-script.mjs --in <script.draft.json> [--out <script.lock.json>] [--dry-run]');
  process.exit(1);
}
const DRY_RUN = process.argv.includes('--dry-run');
const absIn = path.resolve(inPath);
const absOut = path.resolve(getArg('--out', absIn.replace(/\.draft\.json$/i, '.lock.json').replace(/\.json$/i, '.lock.json')));

const GENRE_WORD_LIMITS = {
  'rules-horror': [110, 170],
  'heist-logic': [120, 200],
  'confined-thriller': [115, 180],
  'workplace-comedy': [95, 165],
};

function canonicalJson(obj) {
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return `[${obj.map(canonicalJson).join(',')}]`;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

const raw = fs.readFileSync(absIn, 'utf8');
const doc = JSON.parse(raw);

const errors = [];
const warnings = [];

for (const key of ['slug', 'series', 'episode', 'genre', 'targetDurationSec', 'sets', 'beats', 'endingChoice']) {
  if (doc[key] === undefined || doc[key] === null) errors.push(`Missing top-level field: ${key}`);
}

const sets = Array.isArray(doc.sets) ? doc.sets : [];
if (doc.maxReusableSets && sets.length > doc.maxReusableSets) {
  errors.push(`Too many sets (${sets.length} > maxReusableSets=${doc.maxReusableSets})`);
}

const beats = Array.isArray(doc.beats) ? doc.beats : [];
const seenIds = new Set();
let spokenWords = 0;
let deadAirTotal = 0;
let maxSingleSilence = 0;
let spokenLineCount = 0;

for (const b of beats) {
  if (!b.id) { errors.push(`Beat missing id: ${JSON.stringify(b)}`); continue; }
  if (seenIds.has(b.id)) errors.push(`Duplicate beat id: ${b.id}`);
  seenIds.add(b.id);
  if (!b.shotKind) errors.push(`[${b.id}] missing shotKind`);
  if (!b.speaker) errors.push(`[${b.id}] missing speaker`);
  if (!b.mustSeeVisual || String(b.mustSeeVisual).trim().length < 10) {
    errors.push(`[${b.id}] mustSeeVisual must be concrete (>= 10 chars)`);
  }
  if (!b.hud || !b.hud.clock) warnings.push(`[${b.id}] missing hud.clock`);

  const pause = Number(b.pauseAfterSec ?? 0);
  if (pause < 0) errors.push(`[${b.id}] negative pauseAfterSec`);
  deadAirTotal += pause;
  if (b.speaker === 'silence') {
    const silDur = Number(b.silenceDurationSec ?? pause);
    deadAirTotal += silDur;
    if (silDur > maxSingleSilence) maxSingleSilence = silDur;
  } else if (pause > maxSingleSilence) {
    maxSingleSilence = pause;
  }

  if (b.speaker !== 'silence' && b.speaker !== 'ui') {
    const w = countWords(b.text);
    if (w === 0) errors.push(`[${b.id}] spoken beat has empty text`);
    spokenWords += w;
    spokenLineCount++;
  }
}

// Word count & pacing check vs docs/script-style-guide.md
const [minW, maxW] = GENRE_WORD_LIMITS[doc.genre] || [100, 190];
const targetDur = Number(doc.targetDurationSec || 96);
const estSpokenSec = spokenWords / 2.2; // natural measured TTS rate ~2.2 wps (slightly slower w/ deliberate pauses)
const estVoicePct = (estSpokenSec / Math.max(1, targetDur)) * 100;

if (spokenWords < minW) warnings.push(`Spoken word count (${spokenWords}) below ${doc.genre} envelope [${minW}..${maxW}]`);
if (spokenWords > maxW) warnings.push(`Spoken word count (${spokenWords}) above ${doc.genre} envelope [${minW}..${maxW}]`);
if (doc.genre === 'rules-horror' && maxSingleSilence < 3.0) {
  warnings.push(`Max silence drop (${maxSingleSilence.toFixed(1)}s) is under 3.0s — consider a dead-air drop before the scare/twist.`);
}

// Choice-stakes validation (docs/choice-and-stakes-guide.md)
const ec = doc.endingChoice || {};
for (const side of ['optionA', 'optionB']) {
  const opt = ec[side];
  if (!opt || !opt.label || !opt.costBadge || !opt.hudScar) {
    errors.push(`endingChoice.${side} must include label, costBadge, and hudScar (no consequence-free choices!)`);
  }
}
if (!ec.question || countWords(ec.question) > 6) {
  warnings.push(`endingChoice.question should be crisp (<= 6 words); got "${ec.question || ''}"`);
}
if (!ec.ruleReminderCards || !Array.isArray(ec.ruleReminderCards) || ec.ruleReminderCards.length < 1) {
  warnings.push(`endingChoice.ruleReminderCards missing — re-anchor exact rule/stakes 3–6s before the modal!`);
}

// Compute canonical hash over script payload (excluding lock metadata)
const payload = { ...doc };
delete payload.lock;
const lockHash = crypto.createHash('sha256').update(canonicalJson(payload)).digest('hex');

console.log(`=== Script Validator: ${doc.slug} (${doc.genre}) ===`);
console.log(`Sets: ${sets.length} | Beats: ${beats.length} (${spokenLineCount} spoken) | Words: ${spokenWords} [target ${minW}-${maxW}]`);
console.log(`Est. spoken: ~${estSpokenSec.toFixed(1)}s / ${targetDur}s (${estVoicePct.toFixed(0)}% density) | Max silence: ${maxSingleSilence.toFixed(1)}s | Hash: ${lockHash.slice(0, 12)}`);

if (warnings.length) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log(`  [WARN] ${w}`);
}
if (errors.length) {
  console.log('\nErrors (BLOCKED FROM LOCKING):');
  for (const e of errors) console.log(`  [ERR]  ${e}`);
  process.exit(1);
}

if (DRY_RUN) {
  console.log('\nDRY-RUN PASS — schema valid (not written).');
  process.exit(0);
}

const locked = {
  ...payload,
  lock: {
    status: 'LOCKED',
    lockedAt: new Date().toISOString(),
    sha256: lockHash,
    metrics: {
      beatCount: beats.length,
      spokenLineCount,
      spokenWords,
      estimatedSpokenSec: Number(estSpokenSec.toFixed(2)),
      estimatedVoiceDensityPct: Number(estVoicePct.toFixed(1)),
      maxSingleSilenceSec: Number(maxSingleSilence.toFixed(2)),
    },
  },
};
fs.writeFileSync(absOut, `${JSON.stringify(locked, null, 2)}\n`, 'utf8');
console.log(`\nLOCKED -> ${absOut}`);
