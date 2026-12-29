# Halftone Engine — Project Rules (Halftone Studio)

This repository is **Halftone Engine**, the offline 2.5D comic-book video production engine powering **Halftone Studio** (`9:16`, `1080×1920`, `24 fps` serialized animated Shorts: Three.js Ben-Day halftone 3D environments + 2D comic characters + Qwen3-TTS voices + parallel headless Chrome CDP & FFmpeg rendering).

> **Git discipline:** This repo tracks **only source, docs, bibles, locked scripts, voice manifests, skills, and learnings**. Rendered `.mp4` videos, `.wav`/`.mp3` audio, `frames*/`, `qc/` screenshots, `Inspiration/` media, and `.venv*` environments stay **out of Git** (see `.gitignore`).

## Repository Layout
- **`docs/`** — Playbooks, locked visual style, animation contract, choice-stakes guide, script style guide, decisions log, session handoff, and `docs/blueprints/` style analyses.
- **`engine/`** — Reusable core pipeline tools:
  - `halftone-shader-v2.js`, `comic-fx.js`, `vendor/three.min.js` (pinned r147 UMD for offline `file://`)
  - `qa-probe.js` & `run-qa-probe.mjs` (deterministic spatial/HUD/motion QA probe)
  - `verify-script-fidelity.mjs` (end-to-end check against `script.lock.json`)
  - `extract-study-strip.mjs` (frame-burst study tool)
  - `script-pipeline/` (`lock-script.mjs`, `SCRIPT_PIPELINE.md`)
  - `alignment-checker/` (zero-dependency Node 24 5-mode narration-visual alignment checker)
  - `audio/setup_qwen_tts.ps1` (Windows CUDA 12.8 Qwen3-TTS setup script)
  - `spiderverse-fx-demo/` (FX showcase source)
- **`skills/`** — Agent skills auto-registered via `.agents/skills.json`:
  - `skills/scripting/` (9 skills: `sw-*` screenwriting craft + `viral-*` short-form packaging)
  - `skills/production/` (`comic-threejs-animator`, `comic-qa-review`)
- **`series/`** — Per-series canon bibles, locked scripts, voice manifests/profiles (`.txt`/`.json`), audio scripts, and episode animation source code (no media outputs):
  - `series/platform-zero/`
  - `series/bellview/`
  - `series/oddstories-night1-25d/` (reference benchmark source)

## Required Reading (Start of Production Tasks)
When starting a new chat session in this repo for any episode, script, or pipeline task, read:
1. `docs/README.md`
2. `docs/comic-video-production-playbook.md` (7-stage pipeline, living comic rules, TTS/FFmpeg mastering)
3. `docs/comic-animation-guide.md` (Three.js r147 grounding, `SURFACES`, `onTwos`, minimal 2-line HUD, `window.ComicQA`)
4. `docs/style-and-fx-guide.md` (locked 2.5D halftone art direction & UI kit)
5. `docs/choice-and-stakes-guide.md` (6 pillars & Mutual Motive Test for interactive choices)
6. `docs/script-style-guide.md` (word budget, voice density, multi-genre matrix)
7. `docs/session-handoff.md` (current state & next steps)
8. `docs/decisions-and-learnings.md` (what worked/broke, narrative lessons, render benchmarks)

When continuing a series, also read its canon bible (e.g., `series/platform-zero/bible/README.md`, `01_STORY_BIBLE.md`, `03_CONTINUITY_AND_PROPS.md`, `04_AUDIENCE_VOTING_AND_BRANCHES.md`).

## 7-Stage Pipeline & Script Rules
1. **Script & lock:** Activate relevant skills in `skills/scripting/` (`sw-*` + `viral-*`; note `sw-*` skill bodies are in Chinese — always respond in the user's language and anchor technical terms in English per `skills/scripting/sw-workflow/terms.md`). Apply oral narration QC, sparse voice density (`28–42%`, `125–155w` for `90–105s` suspense Shorts), high-stakes choices passing the Mutual Motive Test, and lock approved scripts with `node engine/script-pipeline/lock-script.mjs` (`script.lock.json` with SHA-256 hash).
2. **Voice Bible & per-line TTS:** Keep one locked voice reference per character. Generate per-line WAVs from JSON manifests into versioned local output folders (never overwrite approved takes).
3. **Real audio timing first:** Measure exact WAV durations (`ffprobe` / `generation_log.json`) before locking `story-config.js` shot timelines. Use pitch-preserved `atempo` (`1.15–1.32`) for brisk pacing.
4. **Storyboard & Alignment Checker:** Validate scenes across the 5 evidence modes (`literal`, `dramatic`, `symbolic`, `atmospheric`, `informational`) via `engine/alignment-checker/`. Enforce living comic rules: no static document walls, physical hand/sleeve agency on props, literal visual proof of anomalies, restrained mystery clues.
5. **Modular 2.5D build:** Follow `comic-threejs-animator` (`SURFACES`, feet-at-`y=0` pivots, contact shadows, `onTwos`/`onThrees` cadence, minimal 2-line HUD, `window.ComicQA`). Note: episode `index.html` files load `vendor/three.min.js` locally; copy `engine/vendor/three.min.js` into an episode's `vendor/` folder (or adjust `<script src>`) before rendering.
6. **Mandatory pre-render QA gate (`comic-qa-review`, max 2 fix rounds):**
   - Run `node engine/run-qa-probe.mjs --dir <episodeDir>` (`qc/qa_probe_report.json` + `qc/qa_grid_mid_*.jpg`).
   - Run `node engine/verify-script-fidelity.mjs --lock <script.lock.json> --manifest <manifest.json> --story-config <story-config.js> --probe <qa_probe_report.json>`.
   - Fix all deterministic `critical` issues, then run **3 parallel read-only critics** (`Spatial & Art`, `Blind Story & Alignment`, `Audio & Continuity`).
7. **Parallel render, FFmpeg master & verify:** Clean temporary `frames*` folders, run `node render.mjs --workers=8`, mix stereo `48 kHz AAC` mastered to **`-15 LUFS / -1.5 TP`**, and verify silence/SFX peaks with `volumedetect`.

## Windows / FFmpeg Rules
- In FFmpeg audio mixes, **always** put `afade` **before** `adelay`, use `amix=...:normalize=0`, export stereo `48 kHz AAC` (`-ar 48000 -ac 2 -c:a aac -b:a 192k`), and verify with `volumedetect`.
- In Windows PowerShell 5.1, use `;` (not `&&`/`||`) and keep `.ps1` scripts pure ASCII.
- Never commit rendered media, temporary frames, raw generated images, secrets, or `.venv*` folders.
