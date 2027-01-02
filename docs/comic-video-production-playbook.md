# Reusable Living Comic-Book Video Production Playbook

> **Cross-Project Playbook** for **Halftone Engine** (`9:16`, `1080×1920`, `24 fps` serialized animated Shorts — horror, mystery, sci-fi, comedy, or explainers across **any** series).
> Every rule below exists because breaking it caused real multi-round rework on earlier productions.

---

## 1. The 7-Stage Production Pipeline (Order Matters!)

Never skip straight from raw script to rendering. Every rework cycle comes from doing steps out of order.

1. **Script, Dialogue Audit & Verbatim Subtitle Plan**
   - Read every line *aloud* as spoken storytelling (never screenplay shorthand or slogan/brochure lines).
   - Run **Critic 4 Stage A** (`skills/production/dialogue-voice-auditor/SKILL.md`) *before* spending TTS credits: anti-slogan check, cover-the-names test, playable verbs/subtext, physical-state match.
   - Check physical logic contradictions (e.g., an action matching the opposite physical state described in dialogue) and lock approved scripts with `node engine/script-pipeline/lock-script.mjs` (`script.lock.json` with SHA-256 hash).
   - **Verbatim Subtitle Rule (Mandatory):** Subtitles must **match what the voice actually says word-for-word** — never abbreviated paraphrases. For multi-sentence lines, author `captionChunks` (`rawStart`, `rawEnd`, `html`) aligned to real `silencedetect` pauses inside each WAV and scaled by `atempo`.
2. **Voice Bible & Per-Line TTS Generation (JSON Manifest First)**
   - Lock **one permanent voice reference per character** (local Qwen3-TTS `VoiceDesign → Base` for zero-cost narration, or metered ElevenLabs `eleven_v3` / user-provided takes for high-emotion lead acting — **track free monthly credit caps strictly**).
   - **Stability guidance for high-panic acting:** For breathless/trapped/screaming lines in ElevenLabs, lower stability (`~0.15` or `eleven_v3` `stability: 0.0` + `[acting tags]`); never leave panic beats on calm `0.5+` defaults.
   - Generate **one file per dialogue line** from `audio/manifests/<episode>.json`. **Never overwrite approved takes** — version every cut (`day-01-v4/`, `day-01-v5/`).
3. **Measure Real Audio Durations & Speech Pauses *Before* Locking Shot Timelines**
   - Run `ffprobe` for exact `raw_s` and `silencedetect=noise=-32dB:d=0.14` for exact sentence-pause timestamps before generating `story-config.js` and `captionChunks`.
   - Use pitch-preserved **`atempo=1.14–1.32`** to tighten sluggish reads (zero regeneration credits needed!).
4. **Storyboard + Generalized 5-Mode Alignment Gate**
   - Answer 6 questions per scene: *What happens? Who? Where? What must the viewer physically see? What emotion? What moves?*
   - Validate via **`engine/alignment-checker/`** using all **5 evidence modes**: `literal`, `dramatic`, `symbolic`, `atmospheric`, `informational`.
   - Prefer **one crisp full-frame `9:16` visual reveal** over cramped top/bottom split panels with wasted black bands.
5. **Build Modular Visuals (Follow `comic-animation-guide.md` Anti-Bug Checklist)**
   - Keep story data (`story-config.js`), 3D sets (`*-sets.js`), articulated rigs (`character-rigs.js`), and Canvas2D panels (`*-panels.js`) cleanly separated.
6. **Mandatory Pre-Render & Final QA Gate (`comic-qa-review` — All 5 Critics Must Green-Light!)**
   - Run `node engine/run-qa-probe.mjs --dir <episodeDir>` (`qc/qa_probe_report.json` + `qc/qa_grid_mid_1.jpg`).
   - Run `node engine/verify-script-fidelity.mjs --lock <lock.json> --manifest <manifest.json> --story-config <story-config.js> --probe <probe.json>`.
   - Fix all deterministic `critical`/`major` issues first, then launch **all 5 parallel read-only critics** (`Spatial & Art`, `Blind Zero-Hint Alignment`, `Audio & Continuity`, `Dialogue & Voice Performance`, **`Cold-Scroller Critic`**).
   - **Hard green-light rule:** After every fix pass, **re-run ALL 5 critics in parallel on the rebuilt build until every single critic returns `PASS` (`0` critical, `0` major)**. Log exact round counts and verdicts!
7. **Parallel Render → Stale-Guard Audio Mix → Objective Verification**
   - Clean temporary `frames*` folders, run `node render.mjs --workers=8`.
   - **Add a duration guard before `--mix`:** refuse to mux if `ffprobe(sfx.mp4).duration` drifts `> 0.20s` from `story-config.js`.
   - Mix stereo `48 kHz AAC` mastered to **`-15 LUFS / -1.5 TP`**.
   - Verify final MP4 with `ffprobe`, `ebur128`, **`volumedetect`** on *every* voice line + silence/SFX peak, and inspect a fresh **final 4×4 MP4 contact grid** (`qc/final_grid_*.jpg`).

---

## 2. Visual & Storytelling Rules (Living Graphic Novel, Not Slideshow)

### What Makes It Feel Alive
- **Articulated 2D rigs inside 3D halftone environments:** Separate head, eyes, brows, mouth, torso, forearms, hands, and fingers — animate breathing, head turns, eye darts, blinking, and gestures **on twos (`12 fps`)** inside smooth **`24 fps` camera/light motion**.
- **Never paste flat character PNGs** as static stickers across scenes. Use reference images (`refs/*.png`) as **design locks** (face, clothes, palette, proportions), not finished shot compositions.
- **Kill static document walls:** Never trap viewers on a lined paper sheet or UI screen for 20–30s. Show the document briefly (`~4s`), then **cut directly into animated world scenes** for each important rule/clue with a compact diegetic top tag, and return to the paper *only* for the mystery payoff (e.g., scratched-out Rule 7).
- **Show physical human agency:** If narration says *"You slam the lever"*, *"Slide the bolt"*, *"Lock the gate"*, or *"Write it down"*, put **the character's inked hand & sleeve** physically on the prop.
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
   - **Bug:** `sine=...,adelay=111100|111100,afade=t=out:st=0.004:d=0.106` fades out at `t = 0.11s` — **111 seconds before the cue plays** (completely silent!).
   - **Correct order:** `sine=...,afade=t=out:st=0.004:d=0.136,volume=1.25,adelay=111100|111100[k]`
2. **Use `amix=...:normalize=0` with explicit gains** instead of `normalize=1` (which divides every input by `N`, burying sparse SFX in multi-channel mixes!).
3. **Always compensate FFmpeg `aecho` gain drop (~11 dB!) and keep EQ boosts INSIDE the passband!**
   - **Bug we caught:** `highpass=f=360,lowpass=f=2800,equalizer=f=220:...` placed the warmth boost *below* the highpass filter, and `aecho=0.7:0.38:42|88:0.12|0.06` silently dropped RMS by **`~11.4 dB`**!
   - **Fix:** Place boosts inside the passband (`highpass=320,lowpass=3100,equalizer=f=520:...`) and **measure every single processed line** via `volumedetect` before mixing so mixed TTS providers (e.g., `24 kHz` Qwen3-TTS narrator + `48 kHz` ElevenLabs character) sit within **`±1.5 dB`** of each other!
4. **Always export stereo 48 kHz AAC** (`-ar 48000 -ac 2 -c:a aac -b:a 192k`) after resampling all mono voices to `48 kHz` and duplicating cleanly via `pan=stereo|c0=c0|c1=c0`.
5. **Master to `-15 LUFS / -1.5 TP` with `alimiter=limit=0.84:level=disabled`!**
   - Without `level=disabled`, FFmpeg's default `alimiter` auto-makeup boosts loudness past `-14 LUFS / +0.2 dBFS`! Use: `loudnorm=I=-15:TP=-1.5:LRA=11,volume=-0.2dB,alimiter=limit=0.84:level=disabled`.
6. **Horror sound design punch > extra VFX (Phone-Audible Bed + Tight Gaps!):**
   - **Never rely on sub-bass (`50–85 Hz`) sine drones alone** — phone speakers roll off below `150–200 Hz`, leaving pauses sounding like dead dropouts (`33.1%` silence on Day 1, `29.7%` on Day 2B-v3). Layer **phone-audible midrange ambience (`180–900 Hz`)** (subtle pine wind/rain, analog radio hum, low wood creaks, filtered harmonic overtones around `165/220/330 Hz`) around `-30` to `-26 dB` under narration so pauses stay tense and alive.
   - **Tight inter-shot gaps:** Keep normal spoken shot gaps at **`0.25–0.55s`**, and start frame-0 audio + caption by **`0.0–0.15s`**. Reserve `>= 1.5s` pure dead-air drops (`volume='if(between(t,S,E),0.008,1.0)':eval=frame` down to `<= -55 dB`) **strictly** for the intentional pre-reveal scare!
   - Layer low body + crisp high transient for physical SFX (knocks, metallic clangs, wire snaps) peaking `+45–68 dB` above dead air!
   - Filter diegetic speakers distinctly (`radio_distant`: bandpass + short echo; `radio_close_dry`: open full-bandwidth dry close-mic for twist contrast).
7. **Standard Mobile Color Encoding (`yuv420p` + `bt709`):**
   - Export H.264 with `-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709` (avoid JPEG full-range `yuvj420p` / `bt470bg`, which can slightly crush dark shadows on mobile players).
8. **Never trust audio by eye — measure with `volumedetect` AND listen!**
   - Check every voice line, silence drop, total silence %, and SFX window in the **actual final MP4** (`ffmpeg -ss T -to E -i out.mp4 -af volumedetect -f null -`).

---

## 4. Narration-Visual Alignment Checker Playbook

Located in `engine/alignment-checker/` (zero-dependency Node 24 TypeScript; works across **all series** via `generic-series-loader.ts` + per-series canon files):
- **5 Evidence Modes** (never lower scoring thresholds to force passes!):
  - `literal` — scene physically depicts the exact event/props/action.
  - `dramatic` — scene dramatizes a rule/concept inside the living world (e.g., sliding a trapdoor bolt or locking a gate instead of reading lined paper).
  - `symbolic` — stylized graphic metaphor tied to real story subject.
  - `atmospheric` — establishes mood/absence/time shift (e.g., empty ridge/room after years abandoned).
  - `informational` — direct legible document/plaque read (e.g., scratched rule line or riveted sign).
- **Split-action boundary guard:** Require `> 0.25s` overlap (with fallback `> 0.05s`) so a `0.10s` edit cut never bleeds Shot A's action into Shot B.
- **Note on Phase 1 entity lexicon:** `deterministic-narration-provider.ts` still includes legacy *Platform Zero* keyword rules (`noah`, `rule-sheet`) to preserve its `15/15` regression suite; for new series, rely on `3w` visual-alignment scores, continuity canon, and `readyForRender` alongside the 4 read-only critics.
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
[ ] 14. Publishing & Metadata Check:
    - YouTube Shorts: Video language = English (auto-subtitles!), Title/desc language = English,
      5-9 focused tags, added to series playlist, mutual Related Video link (ep N <-> ep N-1),
      consistent AI disclosure policy, pinned story-theory comment, peak upload slot (avoid midnight NYE).
    - Instagram Reels: bright high-contrast cover checked in 3:4 profile grid crop (zero clipped headers!),
      cold-viewer line 1 caption (zero em dashes!), 4-5 niche hashtags, pinned comment, evergreen bio.
```
