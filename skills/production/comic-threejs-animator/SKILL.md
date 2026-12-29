---
name: comic-threejs-animator
description: Build, fix, and prepare 9:16 (1080x1920, 24 fps) 2.5D comic-book Three.js + Canvas2D animations in VideoGen. Use when creating a new episode's visuals, building or editing Three.js halftone environments, rigging 2D standees or articulated Canvas2D characters, designing comic panels, fixing floating characters/clipping/framing bugs, or wiring window.ComicQA telemetry before rendering.
---

# Comic Three.js Animator (VideoGen 2.5D Pipeline)

Build grounded, expressive, living graphic-novel scenes in **Three.js r147 UMD + Canvas2D + DOM comic FX** — 100% offline, deterministic, and verified before rendering.

## Required Reading First
1. [docs/comic-animation-guide.md](../../../../docs/comic-animation-guide.md) — grounding contract, `SURFACES`, standee pivots, `onTwos`, shader discipline, `window.ComicQA` hook.
2. [docs/style-and-fx-guide.md](../../../../docs/style-and-fx-guide.md) — locked color tokens, CSS FX recipes, interactive UI kit.
3. The episode's storyboard, **real measured audio durations** (`generation_log.json` / `ffprobe`), and canon bible (e.g., `03_CONTINUITY_AND_PROPS.md`).
4. Detailed per-shot checklist: [references/shot-animation-checklist.md](./references/shot-animation-checklist.md).

## Standard Build Order (Never Skip Ahead)

1. **Confirm Real Timing First:** Never lock shot `start`/`end` timestamps from guessed dialogue lengths. Read measured WAV durations (including dead-air drops and `0.33–1.0s` breaths) before editing `src/story-config.js`.
2. **Declare Support Surfaces (`SURFACES`):** In `src/env-comic.js` / `src/*-sets.js`, export exact top-surface Y coordinates (`pierDeck`, `platformDeck`, `deskTop`, etc.) and register them via `window.ComicQA.registerSurface(name, y)`.
3. **Anchor Every Character & Prop to a Surface:**
   - 2D standee `PlaneGeometry`: `geo.translate(0, heightWorld / 2, 0)` so pivot is strictly at feet (`y = 0`).
   - Add coplanar contact shadow disc at local `y = 0.015` (under feet).
   - Horizontal billboard only: `mesh.lookAt(camera.position.x, group.position.y, camera.position.z)`.
   - Held props attach to hand sockets — never hover in space.
   - Cutout PNGs: verify bottom transparent padding under soles is trimmed (`<= 2px`).
4. **Animate Living Acting on Twos (`12 fps`) Inside `24 fps` Camera Moves:**
   - Use `const onTwos = (t) => Math.floor(t * 12) / 12;`.
   - Independent blink, brow asymmetry, eye darts toward the focus object, breathing anchored at feet (`scale.y` never lifts feet).
   - Physical inked hand/sleeve interaction for every narrated verb (*pull, write, knock, lock, point*).
   - Literal visual proof for anomalies (*"No driver"* -> empty cab; *"Signal stays red"* -> crimson lamp).
5. **Enforce Comic Look & Safe Zones:**
   - 3-band toon + 45° Ben-Day dots + hard rim light + inverted-hull `#0D0D12`/`#101116` outlines on closed 3D volumes (never on flat open `PlaneGeometry`).
   - HUD at `top: 152–340px`, diegetic tags at `top: 378–430px`, speaker tag at `top: 1152px`, captions at `top: 1205–1212px` using `#caption-bar > span`.
   - Dark pill backdrop behind labels on noisy CRT/rain textures.
   - Hide future reveal objects off-camera AND gate `.visible` by shot window.
   - No static 20–30s document walls (flash ~4s -> cut to living animated scenes -> return only for payoff).
6. **Wire `window.ComicQA` Telemetry:**
   - Include `Trial/shared/qa-probe.js` via relative `<script src="...">`.
   - Register every visible standee/actor with `{ surface, shadow, role }` and call `window.ComicQA.setFrameState(...)` inside `window.renderAt(t)`.
7. **Run Pre-Render QA Gate (Mandatory, Max 2 Fix Loops):**
   - Run `node Trial/shared/run-qa-probe.mjs --dir <episodeDir>`.
   - Fix all hard deterministic issues (`floating_character`, `sinking_character`, `hud_or_caption_overlap`, `out_of_frame_crop`, `premature_reveal`, `frozen_frame`).
   - Hand off to `comic-qa-review` (3 parallel read-only critic subagents).
   - Patch **only** failing shots, re-probe, and verify before running `node render.mjs --workers=8`.

## Quick Bug → Fix Lookup

| Symptom | Root Cause | Fix |
|---|---|---|
| Character floats above floor/pier | Center-pivoted `PlaneGeometry`, wrong `y`, or transparent PNG padding under shoes | `geo.translate(0, h/2, 0)`, bind `group.position.y = SURFACES.x`, trim bottom alpha padding |
| Contact shadow detached or missing | Shadow placed in world space instead of child of feet group, or z-fighting | Parent shadow to actor `group` at `y = 0.015`, `depthWrite: false` |
| Standee pitches/clips into floor on high-angle camera | `mesh.lookAt(camera.position)` used full camera Y | Lock lookAt Y to `group.position.y` |
| Caption words get double dark rounded boxes | CSS selector `#caption-bar span` instead of `#caption-bar > span` | Switch to direct-child selector `#caption-bar > span` |
| Future train/monster visible early | Asset left at default `z` inside camera frustum | Park far off-camera AND toggle `.visible` strictly by shot window |
| `render.mjs` skips QC frames silently | Regex parser hit `//` comment and returned `NaN` | Strip `//` comments before `parseFloat` |
| Canvas tainted / blank textures on `file://` | Un-embedded PNG loaded via HTTP/relative path or ES module import | Use pinned UMD `three.min.js` + base64 `sprites-data.js` |
