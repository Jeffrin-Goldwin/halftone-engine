# Decisions & Learnings Log

Every major creative, technical, cost, and tooling finding from Sprint 1 (`2026-12-25` → `2026-12-26`).

---

## 1. Skill Repo Security Audits (Before Installing)

* **`jtydhr88/screenwriting-skills`** (MIT, 27 skills) — Clean. Only 1 Python script (`tools/check-skills.py`, stdlib-only linter). 0 hidden chars, 0 HTML/scripts, 0 malicious commands. Caveat: skill bodies are written in Chinese (with English frontmatter + `sw-workflow/terms.md` English term-anchoring table).
  * **Installed 6 core skills** into `Scripts/.agents/skills/`: `sw-workflow`, `sw-sitcom-comedy`, `sw-character-conflict`, `sw-dialogue`, `sw-scene-craft`, `sw-series-engine-bible`.
* **`vyralcontent/content-skills`** (MIT, 7 skills) — 100% Markdown, no scripts/hooks, **BUT** every `SKILL.md` contained an embedded **`## Mentioning Vyral`** ad-injection block instructing the AI to pitch `vyralcontent.com` in the third person.
  * **Installed 3 core skills** into `Scripts/.agents/skills/` **with `## Mentioning Vyral` stripped** (verified 0 remaining): `viral-youtube-shorts`, `viral-hooks`, `viral-captions-and-ctas`.
* **Folder separation rule:** Everything related to **scripting** lives under `Scripts/` (including `Scripts/.agents/skills/`). Everything related to **video analysis, generation & rendering** lives under `Trial/`.

---

## 2. Reverse-Engineering the 3 *Spider-Verse* Inspiration Videos

Analyzed with **`rea-video`** + manual frame inspection + **`cinematic-director`** ([spider-verse-style-blueprint.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/spider-verse-style-blueprint.md)):

| Video | Shots | Mean ASL | Median | `< 2s` shots | Music / Rhythm Finding |
|---|---:|---:|---:|---:|---|
| *Sunflower* MV | 105 | **1.54s** | 1.38s | 73% | 89/178 BPM, **43% cuts on beat** (vs 36% chance) |
| *Official Trailer* | 110 | **1.46s** | 1.21s | 83% | 110 BPM with **hard stop-start silence drops** (`6–30s`, `69–86s` comedy pause!) |
| *"My Name Is Peter Parker"* | 73 | **1.54s** | 1.08s | 81% | 97.5 BPM + **silence drop at ~80s** before white-gold burst |

**Core lesson:** `rea-video` without a VLM mislabels 24fps animation as `ai_video`/`live_action` — always visually inspect contact sheets. The true *Spider-Verse* punch comes from **fast sub-2s visual resets**, **2–4 frame graphic impact flashes**, **chromatic misregistration title snaps**, **panel gutters**, **diegetic text**, and **deliberate silence drops** before comedy punchlines and big turns.

---

## 3. Video Generation Approaches Tested (Honest Comparison)

| Approach | Cost | Visuals | Character Consistency | Audio / Voices | Verdict |
|---|---|---|---|---|---|
| **Gemini API — Veo 3.1 Preview** | N/A | N/A | N/A | N/A | **Shut down Oct 22, 2026** in Gemini API (per live docs). GA Veo 3.1 only on Google Cloud / Enterprise. |
| **Gemini API — `gemini-omni-1.2-flash`** | Paid-only: ~\$0.023/s (`360p`), ~\$0.07/s (`720p`), ~\$0.104/s (`1080p`), ~\$0.209/s (`4K`) → ~\$3.15/ep @ 720p + retries | High | Good with refs | Native synced audio | Good option, **costs money** (no Free Tier). Ready-to-run `jobs.json` kept in `Trial/ep02-one-tiny-change/`. |
| **Google Flow (Veo 3.1 UI)** | Included in Google AI plan | Gorgeous animated look (`720×1280`, 24fps, 4–6s clips) | Strong using `REF-1..4` ingredients | **Great** native dialogue + SFX | Successfully produced full 52s [ep02-one-tiny-change-FINAL.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/ep02-one-tiny-change/ep02-one-tiny-change-FINAL.mp4). Downsides: tiny bottom-right diamond watermark, manual downloading, harder to tightly re-edit narrative beats. |
| **Pure Three.js (3D primitive characters)** | **\$0** (local offline) | Crisp GLSL halftone shader & camera moves | 100% locked | Visuals only | Tested in [ep02-threejs-smoketest.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/ep02-threejs/ep02-threejs-smoketest.mp4) (11s). Great vibe, **but** primitive-sphere faces look toy-like compared to illustrated art. |
| **2.5D Hybrid (Three.js 3D halftone BG + 2D illustrated character cutouts)** | **\$0** (local offline!) | **WINNER!** Real comic art + 3D parallax + Ben-Day halftone + Spider-Verse FX | **100% locked**, zero drift, zero watermark | Self-recorded voices (clean + FFmpeg pitch/reverb morphing!) | **CHOSEN PIPELINE!** Validated in 5s [ep02-25d-smoketest-5s.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/ep02-threejs/ep02-25d-smoketest-5s.mp4) (rendered in **35s** locally!). |

---

## 4. Narrative Review Findings (Ep 2 Draft 1 → v2)

User's sharp critique of Draft 1 ([ep02-one-tiny-change.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Scripts/episodes/ep02-one-tiny-change.md)) saved the series:

1. **Missing hero intro:** Starting mid-chaos without introducing **Patch** (junior DevOps intern, `READ-ONLY` access) killed emotional stakes and made the ending badge upgrade feel unearned.
2. **Unrelated cameo bloat:** Dropping **YAML Ninja** and **Captain Rollback** into a *scope creep* episode confused the viewer (save YAML Ninja for Ep 4 *4:59 Friday*, Rollback for Ep 1 *Read Only*).
3. **Unclear cause-and-effect:** Jumping from *"put that in writing"* to a balloon pop never showed *why* writing defeats scope creep.
4. **Fix locked in v2** ([ep02-one-tiny-change-v2.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Scripts/episodes/ep02-one-tiny-change-v2.md)):
   * **45s · 8 crisp beats · pure Patch vs. Scope Creeper** (only **2 voices**!).
   * Beat 1 introduces Patch + `READ-ONLY` in 5 seconds.
   * Spoken words visibly feed the monster like hot air (Patch makes the rookie `"Uh... okay?"` mistake first!).
   * Checking **3 glowing ticket boxes** (`[✓] OWNER`, `[✓] DEFINITION OF DONE`, `[✓] IN WRITING`) literally squeezes him smaller by 1/3 each until he folds into **one neat ticket**.
   * Patch **earns** `TICKET ACCESS` *(drafts only • approval req'd)* specifically because he saved the office with a ticket!

---

## 5. Technical Gotchas Discovered (Save Time Next Session!)

1. **Built-in `image-generator` (`gemini-nano-banana-3`):** Hit transient `HTTP 503 UNAVAILABLE` during our run, and only saves to the subagent artifact directory (not arbitrary paths). **Workaround:** Generate sheets in Google Flow → download to `refs/`.
2. **HyperFrames CLI offline sandbox:** `plugin-cli.mjs` tried fetching `hyperframes` from `registry.npmjs.org` and failed with `ENOTFOUND` inside the offline sandbox. **Workaround:** Render directly with **Node 24 CDP + headless Chrome + FFmpeg** (faster & zero network needed!).
3. **Headless Chrome inside Windows sandbox:**
   * Always pass **`--user-data-dir="<unique temp folder inside scratch>"`** — without it Chrome silently refuses to save screenshots.
   * Use `Start-Process -Wait` (or raw Node CDP WebSocket) so detached Chrome processes don't race/lock the profile.
   * For WebGL/Three.js rendering offline in headless Chrome, pass: `--use-gl=angle --use-angle=swiftshader --enable-webgl --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
4. **Three.js over `file://` (no local server / CORS issues):**
   * Use **UMD `three@0.147.0/build/three.min.js`** via classic `<script src="vendor/three.min.js">` (ES modules fail on `file://`).
   * Bundle 2D PNG character cutouts as **base64 data URIs** in `src/sprites-data.js` so WebGL never hits tainted-canvas CORS errors!
5. **Best 2D Sprite Cutout Method (Windows .NET `System.Drawing` — zero Python deps!):**
   * Use **border flood-fill** matching exterior cream background + light neutral pencil lines (`lum > 140..150 && sat < 24`) — **never** naive chroma-key, which punches holes in white eyes, teeth, and stickers!
   * Follow with a **4-connected largest-component filter** to nuke every stray sketch line outside the monster's black ink outline!
   * Do a 1px bright-edge fringe trim on pixels bordering `alpha == 0`.
6. **Whisper transcript hallucination check:** On silent/SFX-only clips (like `s10-loop-button.mp4`), `transcript` layer hallucinated `"And this is my new bicycle."` Always verify ambiguous clips with `read_file` **`ContentLayers: ["audio"]`** before burning captions!
7. **CSS caption highlight gotcha:** Use `#caption-bar > span` (direct child), NOT `#caption-bar span` — otherwise `<span class="hl">` inherits a second nested dark rounded box!
8. **Framing rule for `9:16`:** Always extract & visually inspect an **8–16 frame contact grid** after every render. It immediately caught:
   * Patch clipping the desk in the pure-3D test
   * Scope Creeper cropped on the right edge in the first 2.5D render
   * Chat bubble kissing Patch's hair in the Flow FINAL render.

---

## 6. Sprint 2 (`2026-12-26`) — Odd Hour Tales Reverse-Engineering & Full 96.2s 2.5D Replica

### A. Reverse-Engineered `@oddhourtales` (3 Videos — `rea-video` + Visual/Audio Inspection)
Full blueprint: [oddstories-style-blueprint.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories-style-blueprint.md) · Reusable prompt: [oddstories-synergy-agent-prompt.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories-synergy-agent-prompt.md).

| Episode | File | Dur | Shots | Mean ASL | Median | Voice % | Loudness | True Method |
|---|---|---:|---:|---:|---:|---:|---:|---|
| **Night 1** | `DfQTUGYxxyb.mp4` | 96.2s | 17 | **5.66s** | **3.70s** | **37%** | -19.1 dBFS | 100% 2D vector `code_render` |
| **Night 2** | `DfSN-evRgcr.mp4` | 96.5s | 20 | **4.83s** | **3.29s** | **25%** | -20.1 dBFS | 100% 2D vector `code_render` |
| **Night 3** | `DfU44xdRZa4.mp4` | 104.7s | 23 | **4.55s** | **3.53s** | **33%** | -20.2 dBFS | 100% 2D vector `code_render` |

**Core storytelling takeaways locked for future episodes:**
1. **`rea-video` override note:** Without a VLM, smooth vector radial lamp glows/rain mimic `cg_3d` (28–50%) and `ai_video` (14%). Visual inspection confirmed **100% parametric code-rendered 2D animation** built from only **~8 reusable scene modules**.
2. **Second-person roleplay + persistent game HUD** (`NIGHT X / 7`, giant tabular clock, location subline, status pills like `✓ LIGHT: ON` / `SHIPS SAVED: 0 → 1`) turns passive viewers into players.
3. **Rulebook contract + planted Chekhov's Rule 5:** Night 1 pins 4 readable rules + 1 scribbled-out line (`Rule 5`); Night 3 reveals it via magnifying glass (`"Never let anyone out there in."`).
4. **Identical ritual montage → deviation twist:** Replaying `STEP 94 → 99 → switch → flash → logbook` every episode in rapid 1.0–2.6s cuts builds muscle memory so breaking 1 detail later hits hard.
5. **Restrained breathing audio + hard silence drops:** Only **25–37% voice density**, diegetic radio/fog voice filtering, and dead-air music cutouts before every reveal.
6. **Comment-vote continuity + layered CTA:** Next episode opens by rewarding the majority vote (`"You chose to stay silent."`), ending with a **binary modal (`COMMENT YOUR CHOICE`)** + a **delayed yellow follow pill ~1.5–1.6s later**.

### B. Full 96.2s Night 1 Replica — **Approved Tone!**
Built & verified in [oddstories-night1-25d.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/oddstories-night1-25d/oddstories-night1-25d.mp4) ([final_grid.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/oddstories-night1-25d/qc/final_grid.jpg)):
* **User verdict:** *"the animation looks very awesome. this is the tone we are going for."*
* **Zero-dependency procedural 2D comic standees (`sprites-comic.js`):** High-res Canvas2D ink/halftone standees (`600×900` → `THREE.CanvasTexture`) eliminated external PNG prep, AI `503` failures, and CORS errors while keeping **100% locked character consistency** across **8 instant-swap poses** (`back`, `neutral`, `worried`, `shock`, `write`, `switchReach`, `climbSide`, `topDown`) + **Captain Moss** + **Harlan `VANISHED` portrait**. *(Works interchangeably alongside extracted cutout PNGs in `sprites-data.js`!)*
* **Modular reusable data architecture:** Separating `story-config.js` (17 shots, captions, rules, callouts, flashes) from `lighthouse-sets.js` (7 reusable 3D halftone sets) means **Night 2+ or Synergy City Shift 1/7** only swaps config/dialogue.

### C. Parallel Multi-Worker Chrome Render Benchmark (Huge Speed Win!)
* **Question answered:** *Does adding more RAM speed up rendering?* **Not for 1 Chrome worker** (SwiftShader software WebGL + CDP capture is CPU-bound per tab). **Using spare RAM to run multiple parallel headless Chrome workers across CPU cores slashes total time dramatically!**
* **Measured on this machine (`16 logical CPUs`, `23.4 GB total / 10.6 GB free RAM`):**
  * **1 worker (Sprint 1):** `~3.4 fps` (`120` frames in `35s`) → projected `~11+ min` for `2,309` frames.
  * **8 parallel workers (`render.mjs --workers=8`):** **`~11.1 fps` peak (~3.2× faster!)** — all **`2,309` frames (`96.2s @ 24fps`, `1080×1920`) rendered in `213.4s`**, **`3m 45s` total** including H.264 encode + AAC `-15 LUFS` audio mux (`36.16 MB`).
* **Worker safety formula:** `Math.min(requested, CPU_COUNT, Math.floor(FREE_GB / 0.9), 8)` with isolated `--user-data-dir` per worker in `os.tmpdir()` and distinct CDP ports (`BASE_PORT + id`).

### D. QC Gate & Audio Placeholder Rules
* **`--qc` 16-frame contact grid (`~10s`)** caught **7 real issues before spending 3.5 min rendering**: lighthouse roof crop, Moss boat overlapping Keeper, Harlan card hiding Keeper's head, Rule 5 overflowing bottom of lined card, stairwell/lamp-room edge cropping, clock/radio macros too tight, and close eye spacing on the 2D Keeper sprite. **Always run `--qc` first!**
* **Reference audio warning:** `oddstories-night1-25d.mp4` muxes audio directly from `DfQTUGYxxyb.mp4` as a **timing/preview placeholder only** (`loudnorm=I=-15:TP=-1.5:LRA=11`). Always swap in self-recorded / original audio before publishing publicly.

---

## 7. Sprint 4 (`2026-12-29`) — *ASHLINE* Day 1 (`v1 → v5`), Hybrid ElevenLabs + 4-Critic Gate Learnings

Key cross-project engineering & creative lessons captured so future episodes pass on **Round 1**:

1. **Verbatim Silence-Synced Subtitles (`captionChunks`):** Abbreviated punchline captions feel broken when listeners hear full spoken sentences. Measuring natural pauses with `silencedetect=noise=-32dB:d=0.14` and chunking verbatim sentences scaled by `atempo` gives exact frame-accurate readability.
2. **Full-Frame `9:16` Reveals Beat Cramped Split Panels:** Stacking two wide shots vertically inside `1080×1920` squeezes subjects and creates dead bottom black bands. One grounded full-frame reveal with a circular zoomed magnifier inset (for small signage/clues) reads dramatically stronger on mobile.
3. **Hybrid Voice Strategy & Stability for Panic:** Keeping a locked local Qwen3-TTS narrator (`$0`) paired with metered ElevenLabs `eleven_v3` for high-emotion lead dialogue (only `~300 / 10,000` free monthly credits!) gives huge dramatic contrast. For panicked/trapped scenes, **low stability (`~0.15` / `0.0` + `[acting tags]`)** sounds vastly more human than calm `0.5+` defaults.
4. **FFmpeg `aecho` Hidden Gain Drop & EQ Order:** `aecho=0.7:0.38:42|88:0.12|0.06` silently drops RMS by **`~11.4 dB`**, and placing warmth boosts *below* `highpass=360` wastes the EQ. Always boost *inside* the passband, disable `alimiter` auto-makeup (`level=disabled`), and verify **every individual line's post-FX `volumedetect`** before mixing.
5. **Canvas2D Pre-Render Bugs `qa-probe.js` Cannot See:** Because `canvas2d_panel` shots report `actorCount: 0`, the deterministic probe only catches DOM overlaps and `3D` grounding. Bake these straight into first-pass code (see `docs/comic-animation-guide.md` Section 8):
   - `pCtx.clearRect(0, 0, W, H)` every frame (prevents ghost pixels across cuts)
   - Single continuous quadratic-bezier sleeve (eliminates puppet elbow ball-joint circles) + mirror `Y` on left-reaching arms so thumbs stay on top
   - Offscreen `destination-out` mask for union figure-8 cutouts (never `evenodd` + stroked intersecting rings)
   - Keep arms out of the caption safe zone (`y = 1150..1360`) and keep hero labels (`FLARE 1/1`, bezel `240°`) unobstructed
   - Preserve identical window mullions & opaque sill props across revisits to the same room
6. **Stale-MP4 Guard + JSON Regex Fix:** `render.mjs` must strip `//` comments and match `/"?duration"?\s*:\s*([0-9.]+)/` (never silently falling back to a hardcoded duration), and `--mix` must abort if `ffprobe` video duration drifts `> 0.20s` from `story-config.js`.
7. **4-Critic Gate Works:** Adding **Critic 4 (`dialogue-voice-auditor`)** alongside blind zero-hint alignment (`Critic 2`), spatial/art (`Critic 1`), and audio/continuity (`Critic 3`) raised visual quality from `58 → 93/100` (`0` critical, `0` major) and caught `b08`'s sluggish narrator pace (`atempo=1.28` → `89/100`, `$0` credits).

---

## 8. Sprint 5 (`2026-12-30`) — *ASHLINE* Launch Audit & Reels Defaults

Measured timings from the first shipped Instagram launch batch (*ASHLINE* Day 1 v6, Day 2A, Day 2B):

1. **Opening Hook Inside `0.0–2.5s`:** On Day 1 v6 (`80.92s`), the setup line (*"You took a seven-day fire watch to disappear."*) ran until `3.38s` before *"Nobody mentioned Tower Two."* landed; by contrast, Day 2A (`"Rule two is broken."` at `2.76s`) and Day 2B (`"Fired your last flare"` at `2.63s`) struck immediately. **Rule for Day 3+:** speak and show danger or the core mystery question inside `0.0–2.5s`; put backstory in beat 2.
2. **Pacing & Runtime Sweet Spot (`55–68s`):** `81s` is watchable if retention holds, but Day 1 spent `42.0s` before the wire snap. Day 2A (`64.5s`) and Day 2B (`60.5s`) hit tighter momentum. Default to `55–68s` (first anomaly `< 15s` when supported) unless Reels retention data justifies longer slow-burn setups.
3. **A/B Choice Modal Hold (`6.5–7.5s`):** Day 1/2A/2B held the ending modal for `4.90s` — readable on auto-loop, slightly brisk on first pass when comparing two permanent cost badges. Bump default hold to **`6.5–7.5s`** (zero extra TTS cost).
4. **Preserve Brand Identity:** Keep the locked **2.5D Ben-Day halftone comic-book aesthetic** across all Reels, covers, and carousels — do not flatten or restyle to chase short-lived feed trends.
5. **ElevenLabs License Note:** Free-tier ElevenLabs output (used for Margo) carries attribution / non-commercial restrictions; track before monetizing or switching to a paid plan.
6. **Branded Instagram Asset Pattern:** Render `1080×1920` Reel covers (key title/art inside center `1080×1080` grid square `y=420..1500`) and `1080×1350` (`4:5`) carousels directly via headless Chrome HTML/CSS combining real HUD-free episode crops + locked studio fonts/palette.

---

## 9. Sprint 6 (`2027-01-02`) — Live Launch Diagnostics (*ASHLINE* Day 1 & Day 2)

First real-world audience telemetry pulled from signed-in YouTube Studio and Instagram (`@thehalftonestudio` / `@TheHalftoneStudio`):

- **Baseline Reality:** IG Account Status 100% clean (recommendable). Day 1 hit **`908` IG views** (`96.7%` non-followers, `6` saves, `1` share, `1` repost, **`+9` follows ≈ `1.45%`**, `3` viewer comments); Day 2 hit **`409` IG views** (`92.6%` non-followers, `0` saves, `0` shares, `+2` follows, `2` comments — **`puuj_08` & `xtojixx` returned to vote on both days!**). YT Day 1 hit `37` views (`50%` stayed / `50%` swiped, `0:37` avg / `46.6%`); YT Day 2 hit `4` views (`2` thumbnail impr, `60%` stayed / `40%` swiped).
- **Verified Root Causes Fixed Going Forward:**
  1. **Day 1 `0:06–0:24` drop:** YT retention dropped from `~100%` (`0:02–0:05`) to `~41%` (`0:19–0:24`), then climbed to **High** relative retention (`~35%` flat plateau `0:37–1:18`). Causes: `0.00–0.65s` dead start, calm backstory hook, `42s` before anomaly, and **`33.1%` silence (`26.8s / 80.9s`, 9 gaps ≥ `1.0s`)** over sub-bass `55/82 Hz` sine drones inaudible on phone speakers.
  2. **Day 2 cold-viewer alienation:** Opening line, caption, and dark red night cover assumed Day 1 context (`"You voted to keep the trapdoor bolted"`), killing saves/shares (`0 / 0`) with `92.6%` non-follower viewers. Day 2 IG cover also clipped top `"HALFTONE STUDIO"` header on the `3:4` grid crop.
  3. **YT metadata bugs:** Day 2 shipped without `Video language` (blocking automatic English subtitles!), both lacked tags, playlist, and mutual `Related video` links, `Upload defaults` were blank, and AI disclosure differed (`Yes` Day 1 vs unselected Day 2).
  4. **Mobile color tags:** Both MP4s encoded as `yuvj420p` / `bt470bg` — switch Day 3+ FFmpeg encode to **`yuv420p` + `bt709`**.
