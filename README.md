# Halftone Engine

Offline `9:16` (`1080×1920`, `24 fps`) 2.5D comic-book video production engine for **Halftone Studio**.

Combines **Three.js Ben-Day halftone 3D environments**, **2D comic characters** (procedural Canvas2D rigs or cutout PNG standees), **Qwen3-TTS local voices**, **deterministic QA + 3-critic visual review**, and **parallel headless Chrome CDP + FFmpeg rendering** — \$0 cloud rendering cost.

## Pipeline (Start to Finish)

1. **Script & Lock** — Draft with `skills/scripting/` (`sw-*` + `viral-*`), pass oral QC & the Mutual Motive choice test, freeze with `engine/script-pipeline/lock-script.mjs` (`script.lock.json`).
2. **Per-Line TTS** — Generate per-line WAVs locally with Qwen3-TTS from JSON manifests (`engine/audio/setup_qwen_tts.ps1`). Never overwrite approved takes.
3. **Real Timing & Alignment** — Measure exact WAV durations before locking shot timelines; verify with `engine/alignment-checker/`.
4. **2.5D Comic Build** — Build modular Three.js r147 halftone sets (`engine/halftone-shader-v2.js`), `onTwos`/`onThrees` comic FX (`engine/comic-fx.js`), minimal 2-line HUD, and `window.ComicQA` hook (`engine/qa-probe.js`).
5. **Pre-Render QA Gate** — Run `engine/run-qa-probe.mjs`, `engine/verify-script-fidelity.mjs`, and the 3 parallel read-only critic agents (`skills/production/comic-qa-review/`).
6. **Parallel Render** — Render `24 fps` frames across up to 8 headless Chrome CDP workers (`node render.mjs --workers=8`).
7. **FFmpeg Audio Master & Verify** — Mix stereo `48 kHz AAC` to `-15 LUFS / -1.5 TP` (`afade` before `adelay`, `amix=...:normalize=0`) and verify with `ffprobe` + `volumedetect`.

## What's Tracked in Git vs. Kept Local

- **Tracked:** `AGENTS.md`, `docs/`, `engine/`, `skills/`, and `series/` source files (bibles, locked scripts, manifests, `.js`/`.mjs`/`.py`/`.html`).
- **Ignored (`.gitignore`):** Rendered `.mp4` videos, `.wav`/`.mp3` audio, `frames*/`, `qc/` screenshots, reference `Inspiration/` videos, `.venv*` environments, and raw images.

## Quick Commands

```powershell
# Lock an approved script
node engine/script-pipeline/lock-script.mjs <draft.json> <script.lock.json>

# Run pre-render spatial/HUD/motion QA probe
node engine/run-qa-probe.mjs --dir <episodeDir>

# Verify script-to-screen fidelity
node engine/verify-script-fidelity.mjs --lock <script.lock.json> --manifest <manifest.json> --story-config <story-config.js> --probe <qa_probe_report.json>

# Run Alignment Checker tests
cd engine/alignment-checker; npm test
```

See [AGENTS.md](AGENTS.md) and [docs/comic-video-production-playbook.md](docs/comic-video-production-playbook.md) for the full production guide.
