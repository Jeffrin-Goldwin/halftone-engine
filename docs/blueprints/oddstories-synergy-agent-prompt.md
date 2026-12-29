# Engineered AI Agent Prompt — OddStories × Synergy City (2.5D Hybrid Three.js)

> **How to use:** Copy the fenced prompt below and paste it into your coding AI agent (or a fresh session in this repo). Fill in the **3 bracketed slots** (`[TOPIC / SCENARIO]`, `[EPISODE NUMBER & DAY/SHIFT]`, `[AUDIO PATH]`) — everything else already locks in your **OddStories storytelling architecture**, **Synergy City 2.5D Hybrid Three.js visual style**, **exact CSS/GLSL recipes**, and **offline Windows rendering learnings** from [docs/](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/README.md).

---

```text
You are building a vertical 9:16 (1080×1920, 24fps) interactive serialized video in **Three.js + HTML/CSS/SVG overlays** — rendered 100% offline & free via **Node 24 CDP + headless Chrome + FFmpeg**.

BEFORE writing code, read these project files so you follow our exact locked pipeline, shader, and learnings:
1. `docs/README.md`, `docs/style-and-fx-guide.md`, `docs/decisions-and-learnings.md`, `docs/session-handoff.md`
2. `Trial/Inspiration_Analysis/oddstories-style-blueprint.md`
3. `Trial/ep02-threejs/src/halftone-shader.js`, `Trial/ep02-threejs/src/office-set.js`, `Trial/ep02-threejs/index-25d.html`, `Trial/ep02-threejs/render-25d.mjs`
4. `Scripts/story-bible.md` (if building a Synergy City episode)

## 1. PROJECT BRIEF (FILL IN THESE 3 SLOTS)
- **Episode / Scenario:** [e.g., "Synergy City — On-Call Shift 1/7: The Server Room Rules" OR exact story premise]
- **Series Slot & Previous Choice:** [e.g., "Pilot (Night/Shift 1 of 7)" OR "Follow-up: viewers voted STAY SILENT"]
- **Voice Audio Input:** [e.g., "Silent visual animatic with timing stubs + caption track" OR "Sync to recorded files in Trial/<project>/audio/"]
- **Target Runtime:** 60–75 seconds (tighter than OddStories' 96–105s, punchier comedy/tension hybrid)
- **Output Directory:** `Trial/<project-slug>/`

## 2. STORYTELLING ENGINE (REPLICATE `@oddhourtales` MECHANICS!)
Build the episode on a **data-driven JSON scene timeline** (`story-config.js`) so future episodes only swap state/lines — NOT engine code. Structure the script using ALL 7 OddStories storytelling beats:

1. **Cold Open / Hook (0–6s — 2nd-person `"You..."` OR previous-vote payoff):**
   - No logo, no intro fade. Frame 1 already shows tension + diegetic clock/status.
   - Establish **who you are**, **your constraint** (e.g., `READ-ONLY` / 7-shift timer), and **the danger**.
   - Three-layer hook (`viral-hooks`): striking motion visual + <2s punchy spoken line + 3–6 word CMY-split hook title.
2. **Lore / Stakes + Hard Rulebook (6–22s):**
   - Introduce the missing predecessor / past incident in 1 sentence.
   - Display a **Newsprint `#F4EFE6` "Rules" sheet** (bold `#0D0D12` ink border) with **4 short, concrete, countable rules** animating in line-by-line (pen-stroke or slam-in) + **1 scribbled-out / redacted Rule 5** (Chekhov's gun planted for a future episode!).
   - Hold readable frames long enough to read muted, using subtle camera zoom + animated red-marker highlights so it never feels static.
3. **Muscle-Memory Ritual Montage (mid-episode, ~8–12s total, FAST `1.0–2.2s` cuts!):**
   - Create a repeatable 4-shot progression sequence (e.g., walking corridor → giant counter badge `STEP 94` / `RACK 94` → overhead POV reaching `99` → flipping main breaker/switch → **full-screen white-yellow bloom flash** → HUD badge flips to `ACTIVE / OK`).
   - Reusing these exact 4 shots in future episodes builds muscle memory so breaking 1 detail later hits hard!
4. **Logbook / Ticket Entry Stamp (~3–4s):**
   - Typewriter/handwritten entry animation inside a floating card (`"Shift 1. Quiet."`). Shows duty before dread hits.
5. **Time Jump + Rule Escalation (~5–8s):**
   - Macro insert of analog/digital clock snapping to the forbidden hour (e.g., `2:59 → 3:00 AM` or `4:58 → 4:59 PM`), flashing alert-red device / Slack / radio (`CH 16` / `#prod-alerts`), moody rain/server-rack window beat.
6. **The Anomaly + HARD SILENCE DROP (~8–12s):**
   - **Kill ambient music/drone dead to silence (`0%`)** right as the rule is broken or inverted.
   - Deliver the eerie/comedic twist (e.g., the alert mimics *your own voice*, the monster is *100% hot air*, a shadowy figure wears the predecessor's badge).
   - Emphasize with a **2–4 frame posterized coral/yellow halftone impact flash** + quick comic shake.
7. **Binary Choice Modal + Delayed Follow Pill (final `6–8s`):**
   - Dim the 3D scene behind a **#000000 dramatic vignette** (echoing our iconic badge slam!).
   - Pop in a tilted (`-1.5°` to `0°`) **Newsprint `#F4EFE6` comic modal card** (`10px solid #0D0D12`, offset drop shadow `16px 16px 0 #FF1E8E` or `#0D0D12`):
     - Red `#E63946` uppercase context eyebrow (the exact rule/threat!)
     - Huge bold decision question (e.g., `DO YOU ANSWER?` / `DO YOU DEPLOY?`)
     - Two side-by-side pill buttons with thick `#0D0D12` borders & hard shadows: **Green `#2A9D8F`** (Option A) vs **Alert Red `#E63946`** (Option B)
     - Micro-copy footer: `COMMENT YOUR CHOICE · MAJORITY DECIDES WHAT HAPPENS NEXT`
   - **1.5 seconds after the modal lands**, pop a **`#FFD166` yellow follow pill** underneath: `FOLLOW TO SEE SHIFT 2` (with `easeOutBack` spring pop).

## 3. REUSABLE SCENE MODULES (3D THREE.JS + 2D CUTOUTS)
Build modular functions inside `src/` so every scene supports state props (`time`, `shift`, `statusBadges`, `dangerMode`, `activePose`):
- `sceneExterior`: Stylized halftone skyline / building exterior with rain streaks, sweeping beam or flashing rooftop beacon, parallax fog (`#0B1626` / `#132338`).
- `sceneDoorThreshold`: Heavy office/server door with round porthole/glass slot where an ominous silhouette or prop can be swapped dynamically.
- `sceneDeskWatch`: Reuse/extend `src/office-set.js` — halftone desk, glowing monitor/radio dial, yellow desk lamp light cone, coffee mug, potted fern, floating 3D sticky notes, rain window behind.
- `sceneProgressionHall`: Hallway/stairwell with giant diegetic counter sign (`94 → 99`) + `sceneOverheadPOV` top-down shot.
- `sceneCoreSwitch`: Towering server rack / Fresnel lamp core + dramatic switch flip + full-screen radial bloom flash!
- `scenePropInserts`: Clean close-up canvases/planes for clock (`2:59 → 3:00`), radio/terminal dial, portrait photo, rain window, magnifying-glass paper pan (`Rules` & `Logbook`).

## 4. WINNING 2.5D VISUAL STYLE & COMIC FX (NON-NEGOTIABLE!)
Apply EVERY locked recipe from `docs/style-and-fx-guide.md`:
- **Pipeline:** `1080×1920` (`9:16`), **`24 fps` timeline** (smooth camera dollies, UI pops, shakes), **stepped `12 fps` ("on-twos") character animation** via `const onTwos = (t) => Math.floor(t * 12) / 12;`.
- **Palette Lock:**
  - Synergy Teal `#0E7C86` · Electric Cyan `#3CE6F0` / `#00E5FF` · Sticky-Note Yellow `#FFD166` · Alert Red `#E63946` · Coral Flash `#E8746D` · Hot Magenta `#FF1E8E` · Newsprint White `#F4EFE6` · Pure Ink Black `#0D0D12` · Safe-Choice Green `#2A9D8F`
- **3D Shading (`src/halftone-shader.js`):** 3-band quantized cel shading + **45° screen-space Ben-Day halftone dots** (`uDotScale: 9.5–14`) + hard-edged comic rim light + **inverted-hull `#0D0D12` BackSide ink outlines**.
- **2D Characters (`src/sprites-data.js`):**
  - Load PNGs as **base64 data URIs** (never external file URLs — avoids WebGL CORS taint on `file://`).
  - Pivot anchored at **feet (`y = 0`)** + soft comic oval drop-shadow disc (`opacity: 0.42`).
  - `MeshBasicMaterial({ map, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })`.
  - Billboard horizontally toward camera (`mesh.lookAt(camera.position.x, worldY, camera.position.z)`).
  - Instant texture swaps on reaction beats + subtle 12fps squash-and-stretch breathing!
  - *(If extracting new sprites from reference sheets on Windows, use `.NET System.Drawing` **border flood-fill** + **4-connected largest-component filter** + **1px bright-fringe trim** — NEVER naive chroma-key, which punches holes in white eyes/teeth!)*
- **Signature Comic Overlays:**
  - Global `#halftone-vignette` + `14px solid #0D0D12` comic panel border.
  - **Yellow Callout Bar** (`#FFD166`, `7px solid #0D0D12`, `10px 10px 0 #0D0D12`, `rotate(2deg)`, `easeOutBack`). Red `#E63946` variant for alert/status pills.
  - **CMY Chromatic-Split Titles** (`-webkit-text-stroke: 9px #0D0D12`, `paint-order: stroke fill`, magenta `#FF1E8E` left / cyan `#00E5FF` right snapping `22px → 9px` over `0.25–0.35s`).
  - **2–4 frame Posterized Impact Flashes** (`0.08–0.125s`, coral `#E8746D` or burst `#FFD166` + Ben-Day dots + SVG jagged rays).
  - **Radial Speed Lines** (`repeating-conic-gradient` masked outward) on sudden pops/reveals.
  - **Persistent Diegetic HUD** (compact comic-bordered corner cluster: red dot `SHIFT 1/7`, bold tabular clock `6:42 PM`, location subline, status pills like `✓ LIGHT: ON` / `PROD: UP` / `ACCESS: READ-ONLY`).
- **Safe-Zone Typography (`1080×1920`):**
  - Keep ALL critical titles/HUD/modals cleanly inside YouTube Shorts safe zones (`top: 260–310px` for top headers; compact corner HUD slightly inset so platform chrome never covers text; **bottom captions at `top: ≤ 1205px`**).
  - Style captions with **`#caption-bar > span`** (DIRECT child selector — NEVER `#caption-bar span`, or nested `.hl` spans get double boxes!). Highlight 1 keyword per chunk in **`#FFD166`** (key noun/verb) or **`#FF5964`** (danger/time).
- **Zero Baked Text in AI Plates:** All rules, clock digits, terminal UI, badges, titles, and choice buttons are rendered crisply in HTML/CSS/SVG/Canvas!

## 5. OFFLINE RENDERING & WINDOWS GOTCHAS (MANDATORY!)
- Use **UMD `three@0.147.0/build/three.min.js`** via classic `<script src="vendor/three.min.js">` (ES modules fail on `file://`).
- Expose deterministic `window.renderAt(t)` and `window.__ready = true` so our Node 24 CDP renderer can seek exact frames reliably (`t = frameIndex / 24`).
- Headless Chrome launch flags on Windows sandbox:
  - `--user-data-dir="<unique temp folder inside scratch>"` (required or Chrome silently fails!)
  - `--use-gl=angle --use-angle=swiftshader --enable-webgl --enable-unsafe-swiftshader --ignore-gpu-blocklist`
  - Do NOT rely on `npx hyperframes` or network npm installs inside the offline sandbox.
- **Audio Mix (FFmpeg):**
  - Keep **voice density restrained (~35–55%)** so ambient hum, SFX, and **2 hard silence drops** breathe.
  - Filter radio/intercom/monster voices via FFmpeg (`highpass`/`lowpass` bandpass + static/reverb/pitch-shift).
  - Add crisp synthesized or library micro-SFX locked to UI timestamps (paper slide, pen scratch, tick, switch clunk, door knock, impact `THOOM`, modal `pop`).
  - Final master: `-af loudnorm=I=-15:TP=-1.5:LRA=11` → `libx264 -pix_fmt yuv420p -r 24 -c:a aac -b:a 192k`.
  - *(If using Whisper transcripts on SFX-only clips, always verify audio directly — Whisper hallucinates phrases on silence!)*

## 6. DELIVERABLES & MANDATORY VISUAL QC
1. `Trial/<project-slug>/story-config.js` — clean editable JSON timeline (scenes, durations, HUD states, rule lines, captions, FX cues, choice modal text, SFX markers) so Ep 2+ is a 5-minute swap!
2. `Trial/<project-slug>/index.html` — self-contained 2.5D Three.js + Comic FX engine.
3. `Trial/<project-slug>/render.mjs` — offline Node 24 CDP + Chrome + FFmpeg builder.
4. Rendered `Trial/<project-slug>/<project-slug>.mp4` (`1080×1920`, `24fps`, audio muxed if provided).
5. **Visual QC Gate (DO NOT SKIP!):** Extract a **12-frame contact grid PNG** across every major beat (`hook`, `rules`, `ritual`, `flash`, `clock`, `twist`, `choice modal`, `follow pill`) and visually inspect it for:
   - Character clipping/edge cropping in `9:16`
   - Overlapping captions/HUD or double-boxed `.hl` spans
   - Readability of the Rules sheet & Choice Modal on a phone screen
   - Safe-zone clearance (`y: 260–1248`)
   Fix any issues and re-render before finishing.
6. Also output a concise **voice recording line sheet** + **YouTube Shorts title / caption / pinned comment** ready to post.
```

---

## Optional Quick-Tweaks for Specific Modes

| If you want… | Change just this line in the prompt above |
|---|---|
| **Pure Comedy (like Ep 2 v2)** | Set target runtime to `45s`, swap the Rulebook sheet for **3 interactive Ticket Checkboxes**, replace the Choice Modal with the **`#000000` Badge Slam + Seamless Loop** (`"hey quick favor..."`). |
| **Full Interactive Series (OddStories format)** | Keep `65–90s`, keep **Rules Sheet + scribbled Rule 5 + 99-step ritual + Binary Choice Modal + Follow Pill**. Build Episode 2 by editing *only* `story-config.js`! |
| **No Voice Yet (Fast Animatic Preview)** | Tell the agent: *"Use placeholder beat timings with an audible synthesized click/drone/silence-drop SFX track so I can approve pacing first, then swap in my recorded `.wav` lines."* |
