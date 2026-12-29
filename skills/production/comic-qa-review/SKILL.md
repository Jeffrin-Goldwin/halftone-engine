---
name: comic-qa-review
description: Run the hybrid pre-render QA gate for VideoGen 2.5D comic-book videos — combining the deterministic Three.js spatial/grounding probe (run-qa-probe.mjs), the Narration-Visual Alignment Checker, and 3 parallel read-only critic subagents (Spatial & Art, Blind Story & Alignment, Audio & Continuity). Use before every full parallel render, when checking for floating characters/clipping/HUD overlaps/irrelevant narration, or when auditing a rendered MP4.
---

# Comic QA Review (Deterministic Probe + 3-Critic Multi-Agent Gate)

Single-agent self-review misses blind spots ("I know what I meant to draw, so it looks fine"). This skill enforces an **independent, bounded, 2-round pre-render QA gate** before spending time on a full `render.mjs --workers=8` render.

## Stage 1: Deterministic Pre-Flight Probe (~10s, $0)

1. Run the multi-frame spatial & overlay probe (3 frames per shot: `start`, `mid`, `end`):
   ```powershell
   node Trial/shared/run-qa-probe.mjs --dir "<episodeDir>"
   ```
   Outputs:
   - `qc/qa_probe_report.json` (`floating_character`, `sinking_character`, `prop_clipping`, `out_of_frame_crop`, `hud_or_caption_overlap`, `premature_reveal`, `frozen_frame`)
   - `qc/qa_shots/sXX_{start,mid,end}.jpg` (full-res frames for visual inspection)
   - `qc/qa_grid_mid_*.jpg` (labeled contact sheets: green = clean, yellow = minor/major, red = critical)
2. Run the Alignment Checker (if the episode is registered in `Trial/Platform Zero/alignment-checker/`):
   ```powershell
   npm test
   ```
3. **Hard Stop:** Fix every deterministic `critical` failure (`floating_character`, `hud_or_caption_overlap`, `premature_reveal`) **before** launching critics — don't waste critic attention on bugs math already caught!

## Stage 2: Launch 3 Parallel Read-Only Critics (`invoke_subagent`)

Spawn all **3 independent read-only `research` subagents** in parallel (use `TypeName: "research"` so critics cannot edit files behind the builder's back!):

### Critic 1 — Spatial & Comic Art QC
- **Inputs:** `qc/qa_probe_report.json`, `qc/qa_grid_mid_*.jpg`, and full-res `qc/qa_shots/*.jpg` for flagged or hero/character shots.
- **Mandate:** Inspect visually with fresh eyes for:
  - Characters floating above floor/pier/desk or sinking into geometry
  - Missing, detached, or floating contact shadows
  - Clipping limbs/props/walls or awkward Canvas2D proportions (missing neck/collar/shoulders, oversized/tiny head)
  - Disembodied props (narrated action lacking inked hand/sleeve gripping the prop)
  - HUD/caption/signage overlaps, nested caption boxes, unreadable labels over CRT static or rain
  - Premature reveals, stray flashes, ink/halftone consistency
- **Returns:** Compact table: `shotId | timestamp | severity (critical/major/minor) | defectType | visual evidence | exact fix`.

### Critic 2 — Blind Story & Narration-Visual Alignment
- **Inputs:** **ONLY** the spoken script/captions with timestamps + `qc/qa_grid_mid_*.jpg` + key `qc/qa_shots/*.jpg`. **Do NOT pass builder `visualSummary` intent notes** — grade blind like a first-time viewer!
- **Mandate:** Answer per shot:
  - *"If I heard this exact line while seeing only this frame, would it make instant sense?"*
  - Flag **irrelevant imagery**, **missing literal proof** (e.g., *"no driver"* must show empty cab), **physical logic contradictions**, **static document/UI walls** (>~5s), **weak oral flow**, and **low-weight / consequence-free ending choices** (check against `docs/choice-and-stakes-guide.md`!).
- **Returns:** Compact table: `shotId | timestamp | severity | defectType | line vs what's actually visible | exact fix`.

### Critic 3 — Audio & Continuity Auditor
- **Inputs:** Final/draft audio manifest + `generation_log.json` (or `ffprobe` durations), `volumedetect` outputs on key silence/SFX peaks, and series canon (`03_CONTINUITY_AND_PROPS.md`, `04_AUDIENCE_VOTING_AND_BRANCHES.md`).
- **Mandate:** Verify:
  - Zero overlapping voice lines (exact WAV durations fit shot windows with breathing gaps)
  - Narrator pacing fits target short-form tone & sparse voice density where intended
  - `afade` placed **before** `adelay`, `amix=...:normalize=0`, stereo `48 kHz AAC`, `-15 LUFS / -1.5 TP`
  - Dead-air silence drops actually drop quiet (`<= -50 dB` max) and SFX transients cut clearly above them
  - Cross-episode continuity (character clothing/scars, key props, rules, previous-vote branch canon)
- **Returns:** Compact table: `check | severity | evidence (measured dB / seconds) | exact fix`.

## Stage 3: Triage & Bounded Fix Loop (Max 2 Rounds)

1. Main builder consolidates all 3 critic reports into one unified defect table (deduplicating overlaps).
2. Fix **only** the failing shots for all `critical` and `major` items.
3. Re-run `run-qa-probe.mjs` + re-check changed frames with the relevant critic(s).
4. **Cap at 2 fix-and-recheck rounds.** After Round 2, escalate any remaining subjective `minor` items to the user rather than looping forever.
5. **Honesty label:** In every QA summary, explicitly state which checks ran:
   - `Deterministic Probe` (`run-qa-probe.mjs`)
   - `Multi-Agent Visual Inspection` (Critics 1–3)
   - `Recorded Fixture` (`alignment-checker --provider recorded`)
   - `Live Gemini Vision` (`GEMINI_API_KEY`) — never claim it ran if unset!
