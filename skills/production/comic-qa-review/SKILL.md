---
name: comic-qa-review
description: Run the hybrid pre-render and final QA gate for Halftone Engine 2.5D comic-book videos — combining the deterministic Three.js spatial/grounding probe (run-qa-probe.mjs), script fidelity verification, the generalized Narration-Visual Alignment Checker, and 5 parallel read-only critic subagents (Spatial & Art, Blind Zero-Hint Alignment, Audio & Continuity, Dialogue & Voice Performance, Cold-Scroller Critic). Re-run ALL 5 critics after every fix pass until every single agent gives the green light (PASS, 0 critical, 0 major).
---

# Comic QA Review (Deterministic Probe + 5-Critic Multi-Agent Gate)

Single-agent self-review misses blind spots ("I know what I meant to draw, so it looks fine"). This skill enforces an **independent 5-critic gate** — and **every single critic must be re-run after fixes until all 5 return `PASS` (`0` critical, `0` major)** before shipping!

## Stage 1: Deterministic Pre-Flight Probe (~20s, $0)

1. Run the multi-frame spatial & overlay probe (3 frames per shot: `start`, `mid`, `end`):
   ```powershell
   node engine/run-qa-probe.mjs --dir "<episodeDir>"
   ```
   Outputs:
   - `qc/qa_probe_report.json` (`floating_character`, `sinking_character`, `prop_clipping`, `out_of_frame_crop`, `hud_or_caption_overlap`, `premature_reveal`, `frozen_frame`)
   - `qc/qa_shots/sXX_{start,mid,end}.jpg` (full-res frames for visual inspection)
   - `qc/qa_grid_mid_1.jpg` (labeled contact sheet: green = clean, yellow = minor/major, red = critical)
2. Run script-to-screen fidelity & Alignment Checker:
   ```powershell
   node engine/verify-script-fidelity.mjs --lock <script.lock.json> --manifest <manifest.json> --story-config <story-config.js> --probe <qa_probe_report.json>
   npm --prefix engine/alignment-checker test
   ```
3. **Hard Stop:** Fix every deterministic `critical` / `major` failure (`floating_character`, `sinking_character`, `hud_or_caption_overlap`, `premature_reveal`) **before** launching critics!

## Stage 2: Launch 5 Parallel Read-Only Critics (`invoke_subagent`)

Spawn all **5 independent read-only `research` subagents** in parallel (use `TypeName: "research"` so critics cannot edit files behind the builder's back!):

### Critic 1 — Spatial & Comic Art QC
- **Inputs:** `qc/qa_probe_report.json`, `qc/qa_grid_mid_*.jpg`, and full-res `qc/qa_shots/*.jpg` for flagged or hero/character shots.
- **Mandate:** Inspect visually with fresh eyes for:
  - Characters floating above floor/pier/desk or sinking into geometry
  - Missing, detached, or floating contact shadows
  - Clipping limbs/props/walls, wooden ball-joint elbow seams, upside-down thumbs on left-reaching arms, or arms crossing the caption safe zone (`y=1150..1360`)
  - Disembodied props (narrated action lacking inked hand/sleeve gripping the prop), occluded hero labels (`FLARE 1/1`, latches, bezel ticks), or cramped `9:16` split panels with dead black bands
  - Room/window continuity breaks (vanishing mullions or sill props across revisits to the same interior) and offscreen mask bleed
  - HUD/caption/signage overlaps, nested caption boxes, unreadable labels over CRT static or rain
  - Premature reveals, stray flashes, flat bubble smoke, ink/halftone consistency
- **Returns:** Compact table: `shotId | timestamp | severity (critical/major/minor) | defectType | visual evidence | exact fix`.

### Critic 2 — Blind Story & Narration-Visual Alignment
- **Inputs:** **ONLY** the spoken script/captions with timestamps + `qc/qa_grid_mid_1.jpg` + key `qc/qa_shots/*.jpg`. **Do NOT pass builder `visualSummary` intent notes** — grade blind like a first-time viewer!
- **Mandate:** Answer per shot:
  - *"If I heard this exact line while seeing only this frame, would it make instant sense?"*
  - **Verbatim Subtitle Check:** Confirm displayed subtitles match the spoken audio **word-for-word** (no abbreviated paraphrases or truncated endings).
  - Flag **irrelevant imagery**, **missing literal proof**, **physical logic contradictions**, **static document/UI walls** (>~5s), **cramped split framing**, and **low-weight / consequence-free ending choices** (check against `docs/choice-and-stakes-guide.md`!).
- **Returns:** Compact table: `shotId | timestamp | severity | defectType | line vs what's actually visible | exact fix`.

### Critic 3 — Audio & Continuity Auditor
- **Inputs:** Final/draft audio manifest + `generation_log.json` (or `ffprobe` durations), **per-line post-FX `volumedetect` outputs** (mandatory when mixing TTS providers!), `volumedetect` on key silence/SFX peaks, and series canon.
- **Mandate:** Verify:
  - Zero overlapping voice lines (exact WAV durations fit shot windows with breathing gaps)
  - **Per-line post-FX loudness parity** (`±1.5–2 dB` across narrator vs characters; watch for FFmpeg `aecho` `~11 dB` gain drop!)
  - EQ boost placed **inside** bandpass (`highpass < boost < lowpass`), zero echo on dry close-mic twist lines
  - `afade` placed **before** `adelay`, `amix=...:normalize=0`, stereo `48 kHz AAC`, `alimiter=limit=0.84:level=disabled`, **`-15 LUFS / -1.5 TP`**, and stale-MP4 duration guard before `--mix`
  - Dead-air silence drops actually drop quiet (`<= -55 dB` max) and SFX transients cut clearly above them
  - Cross-episode continuity (character clothing/scars, key props, rules, previous-vote branch canon)
- **Returns:** Compact table: `check | severity | evidence (measured dB / seconds) | exact fix`.

### Critic 4 — Dialogue & Voice Performance (`dialogue-voice-auditor`)
- **Inputs:** Locked script (`script.lock.json`), spoken WAVs (`read_file` audio playback!), and audio manifest.
- **Mandate:** Run **Stage A** (pre-TTS anti-slogan, cover-the-names, playable verb/subtext, physical-state match) and **Stage B** (post-TTS emotional arc, naturalness/uncanny-valley check, timbre continuity, radio contrast). Never spend metered API credits before Stage A passes!
- **Pass bar:** Every spoken line scores **`>= 85/100`** on both `writtenScore` and `perfScore` with **`0` critical/uncanny flags**.
- **Returns:** Compact table: `beatId | speaker | writtenScore/100 | perfScore/100 | playableVerb | severity | evidence | exact fix`.

### Critic 5 — Cold-Scroller Critic (`cold-scroller-critic`)
- **Inputs:** **ONLY** viewer-facing artifacts (`qc/final_grid_*.jpg` / `qc/qa_grid_mid_1.jpg`, `s01_start.jpg`, ending modal, rendered MP4 audio clips, and planned YT/IG title/caption/cover). **Do NOT pass builder notes or lore bibles!**
- **Mandate:** Judge brutally as a zero-context stranger scrolling muted with thumb hovering over swipe:
  - `0.0–2.5s` scroll-stop hook (bright/high-contrast frame 0, instant sound + caption, zero insider recap barrier!)
  - Retention/swipe traps (`> 5s` static holds, broken dead-air gaps, cute/out-of-genre chimes breaking dread!)
  - Pause/rewatch/save/share triggers, `6.5–7.5s` readable A/B modal with zero visual bias, cover `3:4` grid-crop safety, zero em dashes.
- **Pass bar:** `>= 85/100`, **`0` critical**, **`0` major**.
- **Returns:** Compact table: `timestamp / surface | severity | swipeRisk | evidence | exact fix` + `Estimated 3s Stay Odds`.

## Stage 3: Triage & Green-Light Re-Run Loop (Mandatory!)

1. Main builder consolidates all **5 critic** reports into one unified defect table (deduplicating overlaps).
2. Fix **every** `critical` and `major` item across visuals, script, audio, DSP, and packaging.
3. Re-run `run-qa-probe.mjs` + `verify-script-fidelity.mjs` + **re-run ALL 5 parallel read-only critics** on the rebuilt build!
4. **Hard Green-Light Rule:** Do **NOT** ship or declare an episode complete until **all 5 critics independently return `PASS` (`0` critical, `0` major)** on the **latest** build. Never rely on builder self-check alone after Round 1 fixes! (If a subjective dispute persists after 3 full rounds, escalate explicitly to the user with exact critic citations.)
5. **Honesty label:** In every QA summary, explicitly state which checks ran, **how many rounds each critic ran**, and each critic's final verdict/score:
   - `Deterministic Probe` (`run-qa-probe.mjs`)
   - `Script Fidelity` (`verify-script-fidelity.mjs`)
   - `Multi-Agent Inspection` (Critics 1–5 + round count & final `PASS` scores)
   - `Recorded Fixture` (`alignment-checker --provider recorded`)
   - `Live Gemini Vision` (`GEMINI_API_KEY`) — never claim it ran if unset!
