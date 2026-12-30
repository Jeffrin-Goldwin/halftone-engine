# Comic-Book 2.5D Three.js Animation Guide

> **Canonical Engineering & Animation Spec** for building vertical `9:16` (`1080×1920`, `24 fps`) serialized 2.5D comic-book videos in **Halftone Engine**.
> Pair with [style-and-fx-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/style-and-fx-guide.md) (color tokens, CSS FX recipes, UI kit) and [comic-video-production-playbook.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/comic-video-production-playbook.md) (7-stage pipeline, TTS/FFmpeg mastering).

---

## 1. Architecture & Offline Contract

Every episode folder runs **100% offline** in headless Chrome via `file://` — zero ES-module CORS failures, zero CDN calls, zero external network dependencies.

| Module | Responsibility | Rule |
|---|---|---|
| `vendor/three.min.js` | Pinned **Three.js r147 UMD** | Always load via classic `<script src="vendor/three.min.js">`. Never use `import ... from 'three'` over `file://`. |
| `src/halftone-shader.js` | `window.ComicShader` (`createComicMaterial`, `addInkOutline`, `makeOutlinedMesh`) | 3-band quantized cel shading + 45° Ben-Day halftone dots + hard rim light + `BackSide` inverted-hull ink outlines. |
| `src/sprites-comic.js` / `src/character-rigs.js` / `src/sprites-data.js` | 2D comic standees or hierarchical multi-part Canvas2D rigs | External PNGs **must** be base64-embedded in `sprites-data.js` to avoid WebGL tainted-canvas errors. Procedural Canvas2D rigs (`600×900+`) give locked ink consistency and instant pose swaps. |
| `src/env-comic.js` / `src/*-sets.js` | Reusable 3D halftone environments & live canvas prop textures | Reuse sets across episodes (`Night 1 → 7`). Expose named support surface heights (`SURFACE_Y`) for grounding! |
| `src/*-panels.js` | Episode-specific full-frame `1080×1920` living Canvas2D comic panels | Use for tight inserts, hand-on-prop acting, and dramatic reveals — never static text walls. |
| `src/story-config.js` | Pure episode data: shots, real audio-matched timestamps, captions, rules, FX cues, forbidden early reveals | Separate story data from rendering code so iteration never breaks 3D geometry. |
| `index.html` | Deterministic `window.renderAt(t)` engine + DOM overlays + `window.ComicQA` hook | Must set `window.__ready = true` only after all textures/sprites are initialized. |
| `render.mjs` | Parallel multi-worker Node 24 CDP renderer (`--qc`, `--workers=N`) | Always strip `//` comments before regex-parsing arrays in `render.mjs`. |

**Headless Chrome flags (Windows SwiftShader WebGL):**
```text
--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu-sandbox
--use-gl=angle --use-angle=swiftshader --enable-webgl --enable-unsafe-swiftshader
--ignore-gpu-blocklist --hide-scrollbars --user-data-dir=<unique temp dir>
```

---

## 2. Grounding & Coordinate Contract (Anti-Float Rules)

**"Characters standing in the air"** and **"props clipping through floors/desks"** are preventable engineering bugs, not art accidents.

### A. Explicit Support Surfaces Registry
Declare named horizontal support elevations once in the set builder and export them:
```js
const SURFACES = {
  ocean: 0.0,
  pierDeck: 0.79,       // plank center y (0.72) + half thickness (0.07)
  platformDeck: 0.0,    // platform box top
  trackBed: -1.05,
  railTop: -0.87,
  controlFloor: 0.0,
  deskTop: 0.88,
};
```
- **Never eyeball `y` offsets** (`0.8`, `0.75`, "looks close") when placing characters or furniture. Derive every actor's Y directly from `SURFACES.<name>`.

### B. Standee Pivot Rule (Strictly at Feet `y = 0`)
```js
const geo = new THREE.PlaneGeometry(w, heightWorld);
geo.translate(0, heightWorld / 2, 0); // bottom-center pivot strictly at feet (y = 0)
```
- Scaling `group.scale.y` for breathing or squash-and-stretch **must** keep `group.position.y === surfaceY`. Because the geometry pivot is at `y = 0`, feet stay welded to the floor!
- **Never** center-pivot a standing character (`PlaneGeometry` default center at `h/2`) unless it is intentionally floating in mid-air.
- When `sprites-data.js` PNG cutouts are used, ensure **transparent padding beneath the feet is trimmed to `<= 2px`** so the bottom of the texture plane *is* the sole of the shoe — otherwise even `y = 0` looks like the character is hovering!

### C. Mandatory Coplanar Contact Shadow Disc
Every grounded standee **must** include an oval dark shadow disc right under its XZ pivot:
- Position: `shadow.position.set(0, 0.015, 0)` (relative to feet-pivoted `group` resting at `surfaceY`).
- Color/opacity: `#0D0D12` or `#101116`, `opacity: 0.40–0.42`, `depthWrite: false` if z-fighting occurs.
- Scale: `x ≈ width * 0.42`, `z ≈ 0.5` ellipse.
- **Warning:** If the character lifts off (jump/climb), keep the shadow pinned to the support surface and slightly shrink its opacity/scale — never float the shadow with the mesh!

### D. Held Props & Seated / Leaning Actors
- Attach held props (keys, flashlights, folders, levers) as **children of the hand/arm group** or align to a named socket coordinate — never leave them hovering near a character pretending they are held.
- For Canvas2D close-ups where narration says *"You slam the lever"*, *"Lock Gate 4"*, or *"Point at the name"*, **draw the inked hand and jacket sleeve physically gripping/touching the prop**.

### E. Horizontal Billboarding Without Tilting Into the Floor
```js
// Keeps standee flat-facing camera while staying strictly vertical (never pitches into floor!)
standee.mesh.lookAt(camera.position.x, standee.group.position.y, camera.position.z);
```

---

## 3. Spider-Verse Comic-Book Animation Bible v2

> **Upgraded `2026-12-29` from consecutive 12-frame burst study** of the 3 local official *Into the Spider-Verse* clips ([spiderverse-frame-study](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/spiderverse-frame-study) — extract more anytime via `node Trial/shared/extract-study-strip.mjs --input <file> --start <sec> --out <strip.jpg>`) + Sony Pictures Imageworks *Into* / *Across the Spider-Verse* techniques.
> **Reusable implementations:** [halftone-shader-v2.js](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/halftone-shader-v2.js) & [comic-fx.js](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/shared/comic-fx.js).

### A. Variable Frame-Rate Cadence System (Not Just Flat `onTwos`!)
| Layer / Entity | Cadence | Rule |
|---|---|---|
| Camera dollies, pans, zooms, rain, particles | **`onOnes` (`24 fps`)** | Smooth continuous curves (`smoothstep`, `easeOutCubic`), micro-drift on holds so nothing looks frozen. |
| Grounded protagonist, hands, normal acting | **`onTwos` (`12 fps`)** | `ComicFX.stepTime(t, 2)` — tactile graphic-novel punch without feeling choppy. |
| Uncanny entities, anomalies, glitches, punk style | **`onThrees` (`8 fps`)** | `ComicFX.stepTime(t, 3)` — visually signals *"something is wrong here"*! |
| Frozen dread / looming silhouette holds | **`onFours` (`6 fps`)** | `ComicFX.stepTime(t, 4)` + subtle ink line boil so held horror beats still breathe like inked paper. |
| **Body-part cadence decoupling** (*Spider-Punk* rule) | Mixed | e.g., swaying coat/shadow edge steps on `3s` while eyes/head blink on `2s`. |

### B. The 10 "Real Comic-Book Feel" Patterns (Verified Frame-by-Frame!)
1. **3-to-5 Frame Posterized Impact Flash** *(verified in `01_peter_impact_flash.jpg` / `06_trailer_coral_impact.jpg`: exact **5 frames = `0.21s`**!)*:
   - Never use a plain translucent color wash! Reduce the **ENTIRE frame** to **3 printed ink tones**: `#0E0F14` pure ink black silhouettes + `#E8746D` flat coral-salmon negative space + **large diagonal Ben-Day halftone gradients** + mint/cyan rim hatching + tiny `#FFD166` specular pops (lights, eyes, metallic glints). Step the character pose inside the flash (`onTwos`) and **snap** straight back to full color!
2. **Instant White-Gutter Split Panels** *(verified in `02_peter_split_panel.jpg`)*:
   - On high-contrast comparisons (e.g., *Rule vs Reality*, *Dry Pin vs Wet Pin*), **snap** a razor-sharp `#F0EAD8` white gutter onto the screen instantaneously (no sluggish slide) — one panel deep shadow, the other bright contrast — with a faint **CMY halo** around the active hero!
3. **Black/White-Gutter Triptych + Gutter-Crossing CMY SFX** *(verified in `03_peter_triptych_bonk.jpg`: holds **7 frames = `0.29s`**!)*:
   - Split kinetic moments into 2–3 panels where limbs/props **break across the gutter**! Stamp bold slanted onomatopoeia (`CLACK!`, `BRRRING!`, `KNOCK.`, `BONK!`) **straight over the panel divider** with **cyan/magenta/yellow print-plate offset** and cracked radial ink lines behind the impact point.
4. **Visible Bold Ben-Day Dots + 45° Cross-Hatching** *(verified in `04_peter_radial_burst.jpg`)*:
   - Our old shots looked too "clean vector" because dots were tiny and faint. Push readable Ben-Day dots into **midtones AND shadows**, add **45° cross-hatch ink strokes** inside deep shadow (`ndl < -0.15`), and **clamp dot scale to screen pixels** so dots stay print-locked during camera dollies instead of shimmering!
5. **Hand-Drawn Line Boil & Paper Tooth Grain**:
   - Apply deterministic `onThrees` `±1.2px` ink wobble (`ComicFX.boilStroke`) + subtle animated newsprint grain (`ComicFX.drawPaperGrain`) + hand-drawn ink cracks/scuffs on plastered walls & wood desks so even static surfaces look hand-inked.
6. **CMY / RGB Misregistration & Glitch Slices** *(verified in `05_trailer_cmy_title.jpg`)*:
   - Keep the focal subject sharp, and apply **`2–6px` magenta/cyan print-plate offset** on background depth planes, fast camera snaps, dread spikes (rule broken / uncanny voice), and title cards — shifting slightly `onTwos` with optional horizontal slice displacement!
7. **Directional Smear Frames & Speed Arcs (Zero Soft Blur)**:
   - Replace digital motion blur with **1–2 frame curved ink smear arcs** (`ComicFX.drawSmearArc`) and dry-brush speed lines on fast hand pulls, slamming deadbolts, turning pages, or ringing bells.
8. **Physical Object Foreground Wipes** *(verified in `07_sunflower_sticker_wipe.jpg`)*:
   - Don't repeat one black gutter bar on every cut! Sweep **story props** (yellow key tag, leather ledger edge, door mullion, sticky note, rain-streaked glass edge) straight across the lens `onTwos` to motivate cuts.
9. **Color-Scripting Emotional Ramps (*Earth-65* Principle)**:
   - Shift shadow tint, rim hue, halftone scale, and misregistration amount **per narrative act** (`Amber Normalcy → Slate Unease → Cyan Moonlight → Coral/Crimson Anomaly`) via `shader.setMood(...)` rather than one static global grade.
10. **2.5D Micro-Acting, Silhouette & Pacing Grammar**:
    - `3–4f` anticipation → fast smear → `2f` overshoot & settle; **eye-lead** (pupils turn 2f *before* head turns); asymmetric brow tension; independent blinks every `2.5–4s`.
    - **Solid-black silhouette test:** if you fill a character/hand black, the pose and gripped prop must still read instantly.
    - **Pacing:** `1.0–2.5s` visual resets on active beats; `≥ 3.5s` reserved strictly for dead-air silence drops (`<= -55 dB`) and choice payoffs. Align SFX transients to **Frame 1** of impact flashes!

### Living Rig & Story Integrity Rules
- **Zero static document walls:** Flash paper sheets briefly (`~3–4s`), cut into **living world shots** with hand/prop agency, return only for mystery payoff.
- **No premature reveals:** Park future-reveal meshes off-camera AND gate `.visible` by shot window.
- **Restrained mystery clues:** Obscured clues (e.g., scratched-out Rule 5) stay genuinely unreadable — never leak spoiler graphics.

---

## 4. Shader & Ink Discipline (`halftone-shader-v2.js`)

- **Shadow band (`ndl < 0.08`):** Cool ink shadow tint + bold 45° Ben-Day dots (`uDotScale: 10–14`, `uDotStrength: 0.42–0.58`) + **deep-shadow 45° cross-hatching** (`ndl < -0.15`, `uHatchStrength: 0.35–0.55`).
- **Midtone band (`0.08 ≤ ndl < 0.42`):** Readable Ben-Day dot ramp (`uMidDotStrength: 0.18–0.28`).
- **Highlight band (`ndl ≥ 0.42`):** Clean un-dotted color pop + subtle warm paper tint.
- **Rim light + Print Offset:** Hard smoothstep edge (`0.60..0.68`) tinted cyan `#3CE6F0`, mint `#2BD98A`, or amber `#D8A84E`, with optional `uMisregPx` chromatic edge shift on dread/impact beats.
- **Inverted-hull outlines:** `thickness: 0.025–0.05` on closed 3D volumes (`Box`, `Cylinder`, `Dodecahedron`). **Do NOT put `BackSide` inverted-hull outlines on open flat `PlaneGeometry` sheets** (they z-fight or disappear); draw ink borders on Canvas2D textures instead.
- **Noisy background legibility:** Always put a **solid dark pill backdrop** behind text/status labels sitting over CRT snow, rain, or halftone clutter.

---

## 5. Vertical `9:16` (`1080×1920`) Safe-Zone Layout (Minimal 2-Line HUD!)

> **Updated `2026-12-29`:** Removed `.hud-loc` (location micro-bar) and `.hud-badges` (routine `DOOR: LOCKED` / `KEYS: 12 / 12` cards) per user review — viewers never read them and removing them frees **~80px** of extra vertical artwork room!

| Element | Safe Vertical Band | Notes |
|---|---|---|
| Top UI clearance (Shorts/Reels chrome) | `0–150px` | Avoid placing critical story info here. |
| **Minimal Persistent HUD (`#hud`)** | `top: 152–265px`, `left: 56px` | **Strictly 2 elements:** `#hud-night` pill (`NIGHT 1 / 7` — appends inline crimson `· RULE 2 BROKEN` **only** when a rule is broken!) + bold tabular `#hud-clock` (`12:00 AM`). No location bar, no status badge row. |
| Panel artwork / diegetic props | `top: 285–1135px` | Generous safe framing room clear of HUD above and captions below! |
| Speaker tag (`#speaker-tag`) | `top: 1152–1156px` | Direct child `#speaker-tag > span`. |
| Captions (`#caption-bar`) | `top: 1205–1212px` | **MUST** use `#caption-bar > span` direct child selector so `.hl`/`.red` spans don't get nested boxes! |
| Bottom platform UI chrome | `1400–1920px` | Reserve for non-essential background bleed; keep clocks, modal buttons, and faces above `y = 1350px`. |

Side-by-side placement rule: never park a reaction inset or clock card directly over diegetic world signage (e.g., departure boards).

---

## 6. Mandatory `window.ComicQA` Scene Telemetry Hook

Every episode `index.html` must include `../../shared/qa-probe.js` (relative path to `Trial/shared/qa-probe.js`) and wire `window.ComicQA` so `Trial/shared/run-qa-probe.mjs` can mathematically audit grounding, shadows, clipping, framing, safe zones, motion, and premature reveals *before* spending minutes rendering:

```js
// Inside set/world initialization (for 3D standee scenes):
window.ComicQA.registerSurface('pierDeck', 0.79);
window.ComicQA.registerActor('keeper', keeperStandee.group, {
  surface: 'pierDeck',
  shadow: keeperStandee.shadow,
  role: 'character',
  heightHint: 1.9,
});

// Inside renderAt(t):
window.ComicQA.setFrameState({
  t,
  shotId: shot.id,
  mode: isCanvasPanel ? 'canvas2d_panel' : 'threejs_3d',
  camera,
  scene,
  forbiddenVisibleIds: shot.forbiddenVisibleIds || [],
  captionText: cap ? stripHtml(cap.html) : '',
  motionDigest: currentPanelMotionValue, // numeric value that changes if animation runs
});
```

For full-frame **Canvas2D panel episodes**, pass `mode: 'canvas2d_panel'` — the probe still verifies DOM HUD/caption overlaps, transition cleanliness, motion delta across `t → t + 0.25s`, and captures **3 crisp frames per shot** (`start`, `mid`, `end`) for the multi-agent visual critics!

---

## 7. Pre-Render QA Gate (Bounded 2-Round Loop)

Never go straight from writing code to `render.mjs --workers=8`:
1. Run `node engine/run-qa-probe.mjs --dir <episodeDir>` → inspect `qc/qa_probe_report.json` + labeled `qc/qa_grid_mid_*.jpg`.
2. Run `node engine/verify-script-fidelity.mjs --lock <lock.json> --manifest <manifest.json> --story-config <story-config.js> --probe <probe.json>`.
3. Fix any **hard deterministic failures** (`floating_character`, `sinking_character`, `hud_or_caption_overlap`, `out_of_frame_crop`, `premature_reveal`, `frozen_frame`).
4. Activate **`comic-qa-review`** to run the **4 parallel read-only critic subagents** (Spatial & Art · Blind Zero-Hint Alignment · Audio & Continuity · Dialogue & Voice Performance).
5. Fix all `critical` / `major` defects in failing shots only, re-probe (**max 2 polish loops**), then launch full parallel render + stereo `48 kHz` `-15 LUFS / -1.5 TP` audio mux + `volumedetect` verification!

---

## 8. First-Pass Canvas2D Anti-Bug Checklist (Saves Multiple Critic Rounds!)

`qa-probe.js` skips anatomy and occlusion inside `canvas2d_panel` shots (`actorCount: 0`). Check **every single item below while coding**, before Round 1 QA:

1. **Clear panel canvas every frame:** Call `pCtx.clearRect(0, 0, W, H)` at the top of `renderAt(t)` so pixels from shot `N-1` never bleed into masked/transparent shot `N`.
2. **Continuous curved arms (no puppet ball-joints!):** Draw each arm as **one single continuous quadratic-bezier cloth silhouette** from shoulder → elbow → wrist. **Never** stamp a circular elbow cap inside a sleeve. **Mirror `Y` (`ctx.scale(1, -1)`) on left-reaching arms (`cos(fang) < 0`)** so thumbs and pointing index fingers stay naturally on TOP!
3. **Never cross the caption safe zone:** Arms entering from the screen edge must stay above `y = 1150` (never sliced by `#caption-bar` at `y = 1212..1350`).
4. **Union mask cutouts via offscreen `destination-out`:** For binocular/dual-circle masks, **never** stroke intersecting full circles or rely on `evenodd` (creates a black overlap almond!). Paint outer rims + bridge on an offscreen canvas, then punch both clear circles with `globalCompositeOperation = 'destination-out'`.
5. **Prefer full-frame `9:16` reveals over cramped split panels:** Stacked top/bottom splits inside `1080×1920` compress subjects and leave dead black slabs. Show one heroic full-frame reveal with grounded terrain, crisp sky headroom, and a circular zoomed magnifier inset when a small detail/sign must read on mobile.
6. **Same room = same architecture & props:** Whenever cutting back to the same interior window or desk across shots, keep the **same mullion grid** and **opaque foreground prop silhouettes** (never bare empty sills, never translucent X-ray silhouettes showing trees through a solid radio!).
7. **Check animation windows against actual shot duration:** Never hardcode narrow `flashOn = lt > 0.35 && lt < 1.25` windows without checking `start` (`0.25s`), `mid` (`dur/2`), and `end` (`dur - 0.25s`).
8. **Zero hero-prop & bezel text occlusion:** Never park fingers over `FLARE 1/1` digits, never park hero props on top of latches/bolts, never clip bezel degree labels (`240°`) against outer rings, and draw stationary cardinal labels (`N/E/S/W`) **after** rotating hands so nothing covers them.
9. **Wispy layered smoke > flat oval bubbles:** Render smoke/steam with soft radial wisps + delicate curling edge strokes — never repeating dark-outlined concentric circles/ovals that read like mushrooms or UFOs.
10. **Match wire/prop gauge across cuts:** When cutting from a wide shot to a snap/macro shot, keep pole hardware (insulators, braces), wire direction (left/right), and line thickness strictly consistent.
11. **Verbatim silence-synced subtitles:** Split multi-sentence lines into `captionChunks` aligned to `silencedetect` pauses inside each WAV — never paraphrase or truncate what the narrator or character actually says.
12. **Parse JSON-quoted durations safely:** Always strip `//` comments and use `/"?duration"?\s*:\s*([0-9.]+)/` in `render.mjs` (never fallback silently to a hardcoded duration!).
