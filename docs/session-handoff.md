# Session Handoff — Exact Repo State & Next Steps

**Last updated:** `2026-12-29`

---

## Brand & Git Repository Setup (Active!)

- **Channel / Brand Name:** **Halftone Studio**
- **Software / Engine Repo:** **Halftone Engine** (`halftone-engine` — `origin: https://github.com/Jeffrin-Goldwin/halftone-engine.git`)
- **Git Discipline:** Source-only repository (`AGENTS.md`, `README.md`, `docs/`, `engine/`, `skills/`, and `series/` bibles, locked scripts, manifests, audio scripts, and episode code — **`4.78 MB`, zero media leaks**). Rendered `.mp4` videos, `.wav`/`.mp3` audio, `frames*/`, `qc/` screenshots, `Inspiration/` media, and `.venv-qwen-tts` stay out of Git via `.gitignore` inside the local `VideoGen/` vault.
- **Auto-loaded Context:** Opening `halftone-engine/` directly in a new chat automatically loads `AGENTS.md`, `.agents/skills.json` (all 9 scripting + 2 production skills), and `docs/`.
- **Alignment Checker portability:** `resolvePlatformZeroRoot()` checks `PLATFORM_ZERO_ROOT`, legacy `../`, the local `VideoGen/Trial/Platform Zero` vault, and `series/platform-zero/`. All **19/19** tests pass when local media fixtures are present (4 media-dependent integration tests cleanly skip on a fresh media-free clone).

---

## Latest Milestone — Cleanup (1.62 GB Freed), Minimal 2-Line HUD, Choice Motive Rule & Spider-Verse FX v2!

- **Temp frame cleanup completed:** Deleted `frames_*` and `qa_shots/` across Bellview, Platform Zero, and `ep02-threejs` (**`1,656.64 MB / 1.62 GB` freed**; zero obsolete render frames remaining). All 8 final voiced `.mp4` masters, `*_grid*.jpg` contact sheets, locked scripts, generated TTS WAVs, and `Trial/Inspiration/` source videos are preserved intact.
- **Minimal 2-Line HUD spec locked** in [comic-animation-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/comic-animation-guide.md) & [style-and-fx-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/style-and-fx-guide.md): removed `.hud-loc` and `.hud-badges`; kept only `#hud-night` pill (with inline crimson `· RULE X BROKEN` scar *only* when broken) + `#hud-clock`!
- **Mutual Motive Test added** to [choice-and-stakes-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/choice-and-stakes-guide.md) & [script-style-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/script-style-guide.md), and **locked *Bellview Night 1 v3*** ([script.v3.lock.json](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Scripts/episodes/bellview-night-01/script.v3.lock.json), `164w`, `0` warnings, `SHA-256: c810d71dc3fa`) adding two frantic knocks inside the stuck elevator so Option B (`CALL THE ELEVATOR`) has a real human motive feeding cleanly into Night 2's *Empty Car* twist!
- **Spider-Verse Comic-Book Upgrade:**
  - Frame-burst study saved in [spiderverse-frame-study](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/spiderverse-frame-study) via reusable [extract-study-strip.mjs](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/extract-study-strip.mjs).
  - Reusable modules ready for Night 3+: [halftone-shader-v2.js](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/halftone-shader-v2.js) & [comic-fx.js](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/comic-fx.js).
  - **6.0s Showcase MP4 (`3.00 MB`, `144` frames, `0` probe issues):** [spiderverse-fx-demo.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/spiderverse-fx-demo/spiderverse-fx-demo.mp4) · [spiderverse_fx_grid.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/spiderverse-fx-demo/spiderverse_fx_grid.jpg).
- **Recent Approved Masters Preserved:**
  - *The Bellview — Night 2* (`70.00s`, `8.30 MB`, `-15.9 LUFS`, `7/7` fidelity PASS): [bellview-night2-voiced.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Bellview/night2/bellview-night2-voiced.mp4)
  - *The Bellview — Night 1 v2* (`85.33s`, `12.26 MB`, `-15.8 LUFS`): [bellview-night1-v2-voiced.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Bellview/night1/bellview-night1-v2-voiced.mp4)
  - *Platform Zero — Night 1 v4* (`97.20s`, `25.75 MB`, `-15.9 LUFS`): [platform-zero-night1-v4-voiced.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night1-animatic-v4/platform-zero-night1-v4-voiced.mp4)

---

## Previous Milestone — *Platform Zero* Night 3 ("The Passenger List") Complete!

- **Active Night 3 master (`65.500s`, `1080×1920`, `24 fps`, stereo `48 kHz AAC`, `9.33 MB`):** [platform-zero-night3-voiced.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night3-animatic/platform-zero-night3-voiced.mp4) (`atempo=1.32` narrator pace — `+0.1` faster per user request, crisp & natural; June Vale untouched at `1.00×` w/ eerie intercom bandpass+echo; dead-air drops, childlike breath, clock tick/stop, CRT snap, and rail clank verified via `volumedetect` and full audio listen).
- **SFX-only Night 3 render:** [platform-zero-night3-sfx.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night3-animatic/platform-zero-night3-sfx.mp4) (`9.29 MB`, `1,572` frames rendered in `143.7s` at **`10.9 fps`** across 7 parallel Chrome workers).
- **19-shot living graphic novel + QC grids:** [night3-animatic](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night3-animatic) · [n3_final_grid.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night3-animatic/qc/n3_final_grid.jpg) (Branch A opening `Answer the intercom` canon; 10-point visual polish pass applied before full render).
- **Night 3 Alignment Checker (`17/17` tests PASS, `89/100` avg, `0` continuity flags, `0` critical defects, `Ready to render: YES`):** [night-03-phase2-qa.json](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/alignment-checker/reports/night-03-phase2-qa.json) · [night-03-version-history.json](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/alignment-checker/reports/night-03-version-history.json) *(visual review via `recorded-visual-qc-review-n3`; live Gemini VLM NOT run because `GEMINI_API_KEY` is unset)*.
- **Temp frames status:** Cleaned Night 2 `frames_n2/` (**`1,865` files, `281.1 MB` freed**). Night 3 temp frames remain at `night3-animatic/frames_n3/` (`1,572` files, `218.9 MB`, safe to delete once approved).
- **Prior masters preserved untouched:**
  - Night 2 (`77.700s`, `13.59 MB`, `atempo=1.22`, `89/100`): [platform-zero-night2-voiced.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night2-animatic/platform-zero-night2-voiced.mp4)
  - Night 1 v3.1 (`123.20s`, `32.64 MB`, `atempo=1.22`, `94/100`): [platform-zero-night1-v3.1-voiced.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/night1-animatic-v3.1/platform-zero-night1-v3.1-voiced.mp4)
- **Reusable cross-project playbook:** [comic-video-production-playbook.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/comic-video-production-playbook.md).
- **GPU environment:** CUDA 12.8 PyTorch active inside `.venv-qwen-tts` (`torch: 2.11.0+cu128 | CUDA: True`, RTX 5060).

---

## 1. Current Folder Structure

```text
VideoGen/
├── docs/                                    # ← THIS documentation folder
│   ├── README.md                            # Start here + next-session opener prompt
│   ├── comic-video-production-playbook.md   # ★ Cross-project 7-stage playbook & checklist!
│   ├── decisions-and-learnings.md           # Tool audits, cost comparison, gotchas
│   ├── style-and-fx-guide.md                # Winning 2.5D FX CSS/GLSL recipes
│   └── session-handoff.md                   # Exact state & next actions (this file)
├── Scripts/                                 # Everything scripting-related
│   ├── .agents/skills/                      # 9 vetted skills (Vyral promos stripped!)
│   │   ├── sw-character-conflict/
│   │   ├── sw-dialogue/
│   │   ├── sw-scene-craft/
│   │   ├── sw-series-engine-bible/
│   │   ├── sw-sitcom-comedy/
│   │   ├── sw-workflow/
│   │   ├── viral-captions-and-ctas/
│   │   ├── viral-hooks/
│   │   └── viral-youtube-shorts/
│   ├── story-bible.md                       # Living English story bible (S4/S6)
│   ├── synergy-city-story-bible.md          # Original world bible (kept untouched)
│   └── episodes/
│       ├── ep02-one-tiny-change.md          # Draft 1 (old Flow/Veo cut — superseded)
│       └── ep02-one-tiny-change-v2.md       # ★ ACTIVE SCRIPT (45s, 8 beats, 2 voices!)
└── Trial/                                   # Video analysis, assets & renders
    ├── .agents/skills/                      # cinematic-director, hyperframes*, media-use, rea-video, watch
    ├── Inspiration/
    │   ├── Spiderverse/                     # 3 Spider-Verse reference webm videos
    │   └── OddStories/                      # 3 Odd Hour Tales MP4s (Night 1–3, 96–105s)
    ├── Inspiration_Analysis/                # rea-video outputs + master blueprints
    │   ├── spider-verse-style-blueprint.md
    │   ├── sunflower/ · trailer/ · peter-parker/
    │   ├── oddstories-style-blueprint.md    # ★ Reverse-engineered Odd Hour Tales formula
    │   ├── oddstories-synergy-agent-prompt.md # ★ Ready-to-paste engineered agent prompt
    │   └── oddstories/                      # rea-video reports (DfQTUGYxxyb, DfSN-evRgcr, DfU44xdRZa4)
    ├── oddstories-night1-25d/               # ★ APPROVED 96.2s 2.5D COMIC TONE BENCHMARK!
    │   ├── vendor/three.min.js              # Pinned Three.js r147 UMD
    │   ├── src/
    │   │   ├── halftone-shader.js           # GLSL 3-band toon + 45° Ben-Day dots + ink outline
    │   │   ├── sprites-comic.js             # Procedural 2D comic standees (8 Keeper poses + Moss + Harlan)
    │   │   ├── lighthouse-sets.js           # 7 reusable 3D halftone sets + live radio/clock/plaque canvases
    │   │   └── story-config.js              # Data-driven 17-shot timeline, rules, captions, FX cues
    │   ├── index.html                       # Full 2.5D Three.js + HUD + Rules + Choice Modal engine
    │   ├── render.mjs                       # ★ Parallel multi-worker CDP renderer (--qc / --workers=8)
    │   ├── qc/                              # qc_grid.jpg + final_grid.jpg (16-frame contact grids!)
    │   ├── frames/                          # Raw 2,309 rendered frame JPEGs (deletable to free disk)
    │   └── oddstories-night1-25d.mp4        # ★ APPROVED 96.2s MP4 (36.16 MB, ref preview audio!)
    ├── ep02-one-tiny-change/                # Google Flow / Veo experiment
    │   ├── refs/                            # Patch.png, Scope Creep guy.png, Rollback hero.png, YAML warrior.png
    │   ├── clips/                           # 11 Flow/Veo MP4 clips (720×1280, 24fps)
    │   ├── project/                         # Editable HyperFrames index.html + copied clips
    │   ├── veo-production-pack.md
    │   ├── jobs.json                        # Ready-to-run gemini-omni-1.2-flash batch (paid API)
    │   └── ep02-one-tiny-change-FINAL.mp4   # ★ 52s Flow/Veo FINAL cut (with FX + captions)
    └── ep02-threejs/                        # ★ WINNING 2.5D HYBRID ENGINE
        ├── vendor/three.min.js              # Pinned Three.js r147 UMD (works offline on file://)
        ├── sprites/                         # Clean transparent PNG cutouts (border flood-fill!)
        │   ├── patch_front.png
        │   ├── patch_3q.png
        │   ├── creeper_tiny.png
        │   └── creeper_titan.png
        ├── src/
        │   ├── halftone-shader.js           # GLSL 3-band toon + 45° Ben-Day dots + ink outline
        │   ├── characters.js                # Old pure-3D character rigs (kept for reference)
        │   ├── office-set.js                # 3D Synergy Corp halftone office + props
        │   └── sprites-data.js              # Base64-embedded PNG sprites (zero CORS!)
        ├── audio/                           # ★ Drop self-recorded voice WAV/MP3s here!
        ├── index.html                       # Pure-3D 11s smoke test
        ├── render.mjs                       # CDP renderer for pure-3D smoke test
        ├── ep02-threejs-smoketest.mp4       # 11s pure-3D prototype
        ├── index-25d.html                   # ★ 2.5D Hybrid 5s smoke test
        ├── render-25d.mjs                   # ★ CDP renderer for 2.5D Hybrid
        └── ep02-25d-smoketest-5s.mp4        # ★ APPROVED 5s 2.5D Hybrid preview (35s render!)
```

---

## 2. Installed Plugins / External Tools

* **Gemini API plugin** installed (`antigravity-plugins-official/plugin/gemini-api`) — provides live docs MCP + `gemini-omni-flash-api` skill. *(No `GEMINI_API_KEY` set yet; not needed for the free local 2.5D Three.js pipeline!)*
* **Local binaries & hardware verified:** `node v24.19.0`, `ffmpeg`, `ffprobe`, `rea-video`, **Google Chrome** (`C:\Program Files\Google\Chrome\Application\chrome.exe`), Windows `.NET System.Drawing`.
* **Render machine specs:** **`16 logical CPUs`**, **`23.4 GB total RAM`** (`~10.6 GB free` typical) → **`render.mjs --workers=8`** sustains **`~11.1 fps` peak** (~3.2× faster than single-worker ~3.4 fps; `2,309` frames in `213.4s`, `3m 45s` total w/ FFmpeg encode).
* **No Three.js skill installed yet** — if desired in the next session, consider cloning & security-reviewing `CloudAI-X/threejs-skills` before installing into `Trial/.agents/skills/`.

---

## 3. Exact Next Steps (Pick Your Next Track!)

### Track 1 — Build **OddStories × Synergy City** (*Shift 1 / 7: Server Room Rules*)
* Reuse `Trial/oddstories-night1-25d/`'s **approved tone, HUD, Rules sheet, parallel `--workers=8` renderer, and `--qc` gate**!
* Use the ready-to-paste engineered prompt in [oddstories-synergy-agent-prompt.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories-synergy-agent-prompt.md).
* Swap **Patch / Scope Creeper** sprites (cutouts from `Trial/ep02-threejs/src/sprites-data.js` or new procedural poses in `sprites-comic.js`) into **3D Synergy Corp halftone rooms**.

### Track 2 — Build **Night 2** (Continuing Greywick Rock Lighthouse)
* Reuse `Trial/oddstories-night1-25d/`'s **exact 7 3D sets & sprites** — mostly a `story-config.js` swap + daytime `12:00 PM` light variant + door porthole Harlan-cap scene!
* Before publishing Night 1 or Night 2, **replace the placeholder reference audio** (`DfQTUGYxxyb.mp4`) with original self-recorded narrator/Moss/radio voices + ambience/SFX.

### Track 3 — Finish Full **45s Synergy City Ep 2 v2** (*"One Tiny Change"*)
Full line sheet is in [ep02-one-tiny-change-v2.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Scripts/episodes/ep02-one-tiny-change-v2.md):
* **Patch (`p01.wav`–`p07.wav`)** — normal voice (slightly nervous → calm deadpan)
* **Scope Creeper (`c01.wav`–`c05.wav`)** — normal upbeat voice (**FFmpeg** will pitch-shift & add reverb: tiny `+25%`, medium `0%`, titan `-25% + reverb`, shrinking sweep, whisper echo!)
* Upgrade `Trial/ep02-threejs/` renderer to use the new **parallel multi-worker `render.mjs --workers=8`** (`45s = 1,080` frames → **`~95s` render!**).

### Housekeeping Option
* Delete `Trial/oddstories-night1-25d/frames/` (2,309 temporary JPEGs) whenever you want to reclaim disk space; the final MP4 and `qc/` grids are already saved.
