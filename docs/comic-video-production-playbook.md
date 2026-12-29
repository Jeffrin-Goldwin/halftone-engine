# Reusable Living Comic-Book Video Production Playbook

> **Cross-Project Playbook** distilled from building **OddStories Night 1 (2.5D Comic)** and **Platform Zero — Night 1 (`v1 → v2 → v3 → v3.1` + Qwen3-TTS + Alignment Checker)**.
> Use this checklist and set of hard-won rules for **any** future serialized vertical (`9:16`, `1080×1920`, `24 fps`) comic-book animated story — horror, sci-fi, comedy, or explainers.

---

## 1. The 7-Stage Production Pipeline (Order Matters!)

Never skip straight from raw script to rendering. Every rework cycle we hit came from doing steps out of order.

1. **Script & Oral Narration QC**
   - Read every line *aloud* (or evaluate as spoken storytelling, not screenplay notes).
   - Check for awkward fragments, missing setups (e.g., referencing *"stamped with a zero"* before mentioning a brass key), and **physical logic contradictions** (e.g., *"the doors slide open"* while a character knocks on closed glass).
   - Preserve the story and mystery; tighten exposition so visuals carry half the meaning.
2. **Voice Bible & Per-Line TTS Generation (JSON Manifest First)**
   - Design **one permanent voice profile per character** (`VoiceDesign` → audition 2–3 takes → lock 1 `reference.wav` + `reference.txt`).
   - Generate **one WAV file per dialogue line** using a JSON manifest (`audio/manifests/<episode>.json`) so retakes replace a single file instead of regenerating the whole episode.
   - **Never overwrite approved takes.** Write retakes into a separate versioned folder (e.g. `audio/generated/<ep>-v3.1/`).
3. **Measure Real Audio Durations *Before* Locking Shot Timelines**
   - **Lesson learned the hard way:** Guessed `max_duration` slots caused **17/22 lines to overlap** in our first `82s` cut (`100.8s` raw WAVs vs `82s` video!).
   - Run `ffprobe` / `generation_log.json` to sum exact durations first, add intentional breathing gaps (`0.33–1.0s`) and dead-air horror pauses (`4–5s`), then write shot start/end times to match reality.
   - Use **`atempo=1.12–1.25`** (pitch-preserved!) if a slow cloned voice needs tighter short-form pacing — zero regeneration needed!
4. **Storyboard + 5-Mode Narration-Visual Alignment Gate**
   - Build a full scene-by-scene storyboard **before** drawing or rendering a single frame.
   - Answer 6 questions per scene: *What happens? Who? Where? What must the viewer physically see? What emotion? What moves?*
   - Validate with the deterministic **Narration-Visual Alignment Checker** (`Trial/Platform Zero/alignment-checker/`) using all **5 evidence modes**: `literal`, `dramatic`, `symbolic`, `atmospheric`, `informational`.
   - Fix structural flaws on paper first (no static document walls, no floating UI badges, no disembodied self-moving props).
5. **Build Modular Visuals (Comic Craft First)**
   - Keep story data (`story-config.js`), 3D sets (`env-comic.js`), articulated rigs (`character-rigs.js`), and episode panels (`v3-story-panels.js`) cleanly separated.
   - Reuse sets across episodes (`Night 1 → 7`), swapping data and targeted new panels.
6. **Mandatory `--qc` Contact Grids *Before* Every Full Render**
   - Render a fast `10–15s` contact sheet covering **every shot** (`qc_grid_1.jpg`, `qc_grid_2.jpg`).
   - Visually inspect every tile for HUD/caption overlaps, character framing/proportions, occluded signs, missing props, and premature reveals. Fix *before* spending 4–12 min rendering thousands of frames.
7. **Parallel Render → Audio Mix → Objective Verification**
   - Clean old temporary `frames*` folders to free RAM/disk so `render.mjs --workers=N` scales up cleanly.
   - Mix stereo `48 kHz AAC` mastered to **`-15 LUFS / -1.5 TP`**.
   - Verify final MP4 with **`ffprobe`** + **`volumedetect`** on key silence/SFX peaks + full MP4 contact grid + listening end-to-end.

---

## 2. Visual & Storytelling Rules (Living Graphic Novel, Not Slideshow)

### What Makes It Feel Alive
- **Articulated 2D rigs inside 3D halftone environments:** Separate head, eyes, brows, mouth, torso, forearms, hands, and fingers — animate breathing, head turns, eye darts, blinking, and gestures **on twos (`12 fps`)** inside smooth **`24 fps` camera/light motion**.
- **Never paste flat character PNGs** as static stickers across scenes. Use reference images (`refs/*.png`) as **design locks** (face, clothes, palette, proportions), not finished shot compositions.
- **Kill static document walls:** Never trap viewers on a lined paper sheet or UI screen for 20–30s. Show the document briefly (`~4s`), then **cut directly into animated world scenes** for each important rule/clue with a compact diegetic top tag, and return to the paper *only* for the mystery payoff (e.g., scratched-out Rule 7).
- **Show physical human agency:** If narration says *"You slam the lever"*, *"Lock Gate 4"*, or *"Write it down"*, put **the character's inked hand & sleeve** physically on the prop.
- **Show literal proof of anomalies:** If narration says *"No driver"*, cut to the **empty dark driver's cab**. If *"The signal stays red"*, cut straight to the **blazing crimson signal lamp**.
- **Keep mystery clues restrained:** Never invent visuals for intentionally obscured clues (e.g., Rule 7 stays strictly a black scratch-out concealing a faint faded red-brown ink glint).
- **Consistent comic-book palette:** Thick `#101116` ink outlines, Ben-Day halftone dot shading, angular shadows, paper grain, diagonal ink-gutter wipes (`#gutter-wipe` — never raw solid red full-screen flashes!). Reserve accent red (`#C83B35`) **strictly** for danger and turning points.

### Mobile `9:16` (`1080×1920`) Safe-Zone & Layout Checklist
- Keep **HUD** top-left (`top: 152px`), **diegetic rule tags / speech bubbles** below HUD (`top: 378–418px`), **captions** strictly at `top: 1212px` (`#caption-bar > span` direct child selector!).
- Never overlap overlays on top of key diegetic text (e.g., place clock & reaction inset **side-by-side**, never covering the departure board behind them).
- Give headers/status labels on noisy/static backgrounds (like CRT snow) a **solid dark pill backdrop** so noise never eats legibility.
- Hide/push future reveal assets far off-camera (`train.visible = trainZ > -40`) so they never peek early before their reveal shot.
- Use comic-book **proportions** on custom Canvas2D portraits: include neck, collar flaps, squared shoulders, and properly scaled heads (`~1.9–2.1×` when using rig head helpers).

---

## 3. Audio, Qwen3-TTS & FFmpeg Mastering Lessons

### Qwen3-TTS Workflow (Reusable Across Every Episode)
- **Two models:** `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` (creates initial character voices) → `Qwen/Qwen3-TTS-12Hz-1.7B-Base` (reusable voice cloning from locked `reference.wav` + `reference.txt`).
- **Keep emotion out of permanent voice design:** Put fear, urgency, or whispering into per-line metadata (`night-01.json`) rather than baking extreme emotion into the reference recording.
- **Keep voice pacing in mind:** Slow, breathy reference recordings clone slow pacing onto *every* line. Fix lightly post-hoc with **pitch-preserved FFmpeg `atempo=1.15–1.22`**, OR record a slightly brisker reference take upfront.
- **Windows RTX 50-series (Blackwell) gotcha:**
  - `pip install -U qwen-tts` can silently overwrite CUDA PyTorch with **`torch+cpu` (`cuda: False`)**. Verify with `torch.cuda.is_available()` and install **`cu128` PyTorch LAST**.
  - **`uv`-created venvs have NO `pip.exe`!** Use:
    ```powershell
    uv pip install --python "<venv>\Scripts\python.exe" --reinstall torch torchaudio --index-url https://download.pytorch.org/whl/cu128
    ```
  - **Offline HuggingFace quirk:** `qwen_tts` passes `fix_mistral_regex=True`, which triggers an online `model_info()` check even when cached. Resolve the local snapshot folder (`~/.cache/huggingface/hub/models--.../snapshots/<hash>`) directly to run 100% offline.
- **Harmless warnings safe to ignore:** `flash-attn is not installed`, `'sox' is not recognized`, `HF_HUB_DISABLE_SYMLINKS_WARNING`.

### Critical FFmpeg Audio Bugs & Mastering Rules
1. **ALWAYS put `afade` *BEFORE* `adelay`!**
   - **Bug we caught:** `sine=...,adelay=111100|111100,afade=t=out:st=0.004:d=0.106` faded out to `0.000` at `t = 0.11s` — **111 seconds before the knock played** (`-56 dB`, completely silent!).
   - **Correct order:** `sine=...,afade=t=out:st=0.004:d=0.136,volume=1.25,adelay=111100|111100[k]`
2. **Use `amix=...:normalize=0` with explicit gains** instead of `normalize=1` (which divides every input by `N`, burying sparse SFX in 30-channel mixes!).
3. **Always export stereo 48 kHz AAC** (`-ar 48000 -ac 2 -c:a aac -b:a 192k`) after duplicating mono voices cleanly via `pan=stereo|c0=c0|c1=c0`.
4. **Master to `-15 LUFS / -1.5 TP`** with `loudnorm=I=-15:TP=-1.5:LRA=11`.
5. **Horror sound design punch > extra VFX:**
   - Hard **dead-silence drop** (`volume='if(between(t,104.5,114.9),0.015,1.0)':eval=frame` dropping bed to **`-66 dB` max**) before key scares!
   - Layer low body + crisp high transient for physical SFX (e.g., glass knocks: `190 Hz` + `960 Hz`, peaking `-16 → -9 dB`, `+50 dB` above dead air!).
   - Filter diegetic speakers distinctly (`pa_radio`: `highpass=420,lowpass=2600,aecho=...`; room voice: gentle short `aecho`).
6. **Never trust audio by eye — measure with `volumedetect` AND listen!**
   - Check every key SFX/silence gap window (`ffmpeg -ss T -t D -i out.mp4 -af volumedetect -f null -`).

---

## 4. Narration-Visual Alignment Checker Playbook

Located in `Trial/Platform Zero/alignment-checker/` (zero-dependency Node 24 TypeScript):
- **5 Evidence Modes** (never lower scoring thresholds to force passes!):
  - `literal` — scene physically depicts the exact event/props/action.
  - `dramatic` — scene dramatizes a rule/concept inside the living world (e.g., Rule 1 rattling Gate 4 instead of reading lined paper).
  - `symbolic` — stylized graphic metaphor tied to real story subject.
  - `atmospheric` — establishes mood/absence/time shift (e.g., 1998 empty bench & caution tape).
  - `informational` — direct legible document/sheet read (e.g., scratched Rule 7).
- **Split-action boundary guard:** Require `> 0.25s` overlap (with fallback `> 0.05s`) so a `0.10s` edit cut never bleeds Shot A's action into Shot B (e.g., lever slam vs red signal lock).
- **Weighted score (unchanged across all episodes):**
  - Narration relevance `30%` · Action accuracy `20%` · Character consistency `15%` · Environment consistency `15%` · Emotional alignment `10%` · Visual storytelling `10%`.
  - Bands: `90–100` Excellent · `80–89` Good · `65–79` Needs improvement · `<65` Rejected.
  - **Critical defects override** the effective score to `Rejected` (`≤ 64`), and **confidence is tracked separately** from quality score.
- **Validation honesty rule:** Always label reports explicitly as **Deterministic**, **Recorded Visual Review**, or **Live Gemini Vision (`GEMINI_API_KEY`)** — never claim a live VLM ran if it didn't.
- **Non-destructive versioning:** Preserve previous episodes, baseline fixtures, tests, and `*-version-history.json` files untouched on every iteration (`v1 → v2 → v3 → v3.1`).
- **Regex parser gotcha:** When parsing JS array constants (`QC_A`, `QC_B`) out of `render.mjs`, always **strip `//` comments first** so `parseFloat("// comment 21.0")` doesn't silently return `NaN` and skip QC frames!

---

## 5. Rendering Performance, RAM & Windows PowerShell Gotchas

- **Parallel Chrome CDP (`render.mjs --workers=N`):**
  - Single worker (SwiftShader WebGL): `~3.4–4.0 fps` (~`12.5 min` for `2,957` frames).
  - **8 parallel workers:** **`~8.7–11.5 fps`** (`~4.5–6 min` for `2,957` frames — **~2.5–3.2× faster!**).
  - Safe formula: `Math.min(requested, CPU_COUNT, Math.floor(FREE_GB / 0.9), 8)`.
- **Cleanup frees RAM & disk immediately:** Deleting 8 old `frames*` JPEG folders freed **`2.41 GB` disk** and unlocked `1 → 8` parallel workers (`1.2 GB → 9.3 GB` free RAM).
- **Three.js offline rule:** Always use pinned UMD `vendor/three.min.js` (r147) via `<script>` tags — never ES modules over `file://`. Base64-embed external PNGs to prevent WebGL CORS canvas taint.
- **Windows PowerShell 5.1 gotchas:**
  - No `&&` or `||` — use `;` and check `$LASTEXITCODE`.
  - Keep `.ps1` scripts **pure ASCII** (em-dashes `—` break PS 5.1 ANSI parsing!).
  - Validate `.ps1` files with `[System.Management.Automation.Language.Parser]::ParseFile(...)`.
  - Use `node` or explicit Python paths instead of bare `python` (which can hit Windows Store stubs).
  - Avoid complex inline single-quote nesting in `node -e` — prefer writing clean `.mjs` scripts.

---

## 6. Copy-Paste Checklist for Starting Any New Episode / Project

```text
[ ] 1. Script & oral read-through QC (no fragments, no logic contradictions, mystery intact)
[ ] 2. Lock 1 permanent voice reference per character (do NOT regenerate per episode)
[ ] 3. Generate per-line WAVs from JSON manifest into audio/generated/<ep>/ (never overwrite!)
[ ] 4. Measure EXACT WAV durations -> design shot timeline with 0 overlaps + dead-air beats
[ ] 5. Check voice tempo (tune pitch-preserved --tempo=1.15..1.22 if narrator feels slow)
[ ] 6. Write full storyboard (6 alignment Qs + evidenceMode per scene; kill static text walls)
[ ] 7. Run Alignment Checker (Phase 1 + continuity canon) BEFORE building/rendering
[ ] 8. Build modular comic panels + rigged acting + physical hands on props
[ ] 9. Render --qc contact grids & inspect EVERY tile visually (fix overlaps/proportions first!)
[ ] 10. Clean old frames* folders -> full parallel render (--workers=8)
[ ] 11. Mix stereo 48kHz -15 LUFS (afade BEFORE adelay, normalize=0, dead-silence drop!)
[ ] 12. Verify final MP4: ffprobe + volumedetect on SFX/silence + final MP4 grid + listen!
[ ] 13. Run Phase 2 Alignment QA & snapshot version history (separate from prior cuts)
```
