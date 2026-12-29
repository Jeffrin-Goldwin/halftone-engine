# Synergy City — 2.5D Style & Comic FX Guide

> Exact visual recipe for the **winning *Spider-Verse*-inspired 2.5D Hybrid look** confirmed in [ep02-25d-smoketest-5s.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/ep02-threejs/ep02-25d-smoketest-5s.mp4) and [ep02-one-tiny-change-FINAL.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/ep02-one-tiny-change/ep02-one-tiny-change-FINAL.mp4).

---

## 1. Color Palette Lock

| Token | Hex | Role |
|---|---|---|
| **Synergy Teal** | `#0E7C86` | Primary corporate/hero brand hue, hoodie, dividers, rim base |
| **Electric Cyan** | `#3CE6F0` / `#00E5FF` | Hard comic rim lights, CMY split right channel, YAML Ninja accents |
| **Sticky-Note Yellow** | `#FFD166` | **Signature yellow callout bar**, speech puffs, sticky notes, caption highlights |
| **Alert Red** | `#E63946` | `READ-ONLY` badge, warning monitor glow, danger pills |
| **Coral Impact Flash** | `#E8746D` | 2–4 frame posterized graphic impact flash background (Trailer `#88`) |
| **Hot Magenta** | `#FF1E8E` | CMY split left channel, badge shadow drop |
| **Newsprint White** | `#F4EFE6` | Desk surface, badge card stock, character sheets |
| **Pure Ink Black** | `#0D0D12` | Thick comic borders, inverted-hull outlines, Ben-Day dots, shadows |

---

## 2. Core Pipeline Formula

* **Canvas:** `1080×1920` (`9:16` vertical for YouTube Shorts)
* **Timeline FPS:** **`24 fps`** (smooth camera dollies, whip pans, UI pops, shakes)
* **Character Cadence:** **`12 fps` stepped ("on-twos")** using:
  ```js
  const onTwos = (t) => Math.floor(t * 12) / 12;
  ```
* **3D Background (`Three.js` + `src/halftone-shader.js`):**
  * 3-band quantized cel shading (`ndl < 0.08` deep shadow, `ndl < 0.42` midtone, else lit highlight)
  * **45° screen-space Ben-Day halftone dots** (`uDotScale: 9.5–14`, `uDotStrength: 0.28–0.48` inside deep shadow, `uMidDotStrength: 0.16` in midtones, 0 dots in bright highlights)
  * **Hard-edged comic rim light** (`smoothstep(0.60, 0.68, 1.0 - dot(N, V))`)
  * **Inverted-hull black ink outlines** (`BackSide` scaled `1.025–1.08`, color `#0D0D12`)
  * Atmospheric fog `#132338` (`near: 11, far: 28`)
  * Parallax props: glowing alert-red monitor, potted fern, coffee mug, floating 3D yellow sticky notes, glowing 3D verbal speech-puff spheres!
* **2D Characters (`sprites-data.js` → `PlaneGeometry` standees):**
  * Pivot anchored at the **feet (`y = 0`)** so scaling/squash-and-stretch never floats off the floor or desk!
  * Soft dark comic oval drop-shadow disc (`opacity: 0.42`) right at `y = 0.02`.
  * `MeshBasicMaterial({ map, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })`.
  * Always `mesh.lookAt(camera.position.x, meshY, camera.position.z)` so standees stay flat-facing toward the camera during 3D parallax sweeps.
  * Swap textures instantaneously on reaction beats (e.g., `patchFront` → `patch3Q`!).

---

## 3. Signature Comic FX Library (Exact CSS Recipes the User Loved!)

### A. Yellow Callout Bar with Text (`"JUST ONE TINY CHANGE."`)
```css
#pill span {
  display: inline-block;
  background: #FFD166;
  color: #0D0D12;
  border: 7px solid #0D0D12;
  padding: 14px 32px;
  font-family: 'Impact', 'Arial Black', sans-serif;
  font-size: 48–50px;
  letter-spacing: 2px;
  box-shadow: 10px 10px 0 #0D0D12;
  transform: rotate(2deg);
}
```
Animate scale with **`easeOutBack`** over `0.22s` for that snappy comic pop! *(Red variant for danger/status: `background: #E63946; color: #FFFFFF; transform: rotate(-2deg)`.)*

### B. CMY Chromatic-Split Title Snap (`MEET PATCH.` / `ONE TINY CHANGE.` / `WHOOMP!`)
Inspired by *Spider-Verse* Trailer `#6` & `#62` + *Peter Parker* `BONK!`:
```css
.cmy-title {
  color: #FFFFFF;
  -webkit-text-stroke: 9px #0D0D12;
  paint-order: stroke fill;
  text-shadow:
    -11px -3px 0 #FF1E8E,
     11px  3px 0 #00E5FF,
      0px 11px 0 #0D0D12;
  font-size: 112–128px;
  letter-spacing: 2–3px;
  line-height: 0.94;
  transform: rotate(-2.5deg);
}
```
Snap `split` from **`22px → 9px`** over `0.25–0.35s` with `easeOutBack` scale `1.22 → 1.0`!

### C. 2–4 Frame Posterized Halftone Impact Flash (`0.08–0.125s`)
Inspired by *Spider-Verse* Trailer `#88` & *Peter Parker* `#25` / `#63`:
* **Coral Flash:** solid `#E8746D` + `radial-gradient(rgba(13,13,18,0.45) 4px, transparent 4.5px)` (`20×20px`) + angular black/yellow SVG wedge rays.
* **Burst Flash:** solid `#FFD166` + red Ben-Day dots + radiating white/red/black spikes + white center ring (for hero insight/turn!).

### D. Speed Lines (Radial Action Focus)
```css
#speed-lines {
  background: repeating-conic-gradient(
    from 0deg at 50% 50%,
    rgba(255,255,255,0) 0deg 6deg,
    rgba(255,255,255,0.22) 6deg 8deg,
    rgba(255,255,255,0) 8deg 14deg
  );
  -webkit-mask-image: radial-gradient(circle at 50% 50%, transparent 26%, black 75%);
  mask-image: radial-gradient(circle at 50% 50%, transparent 26%, black 75%);
}
```

### E. Global Halftone Vignette + Thick Comic Panel Frame
```css
#halftone-vignette {
  position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(rgba(13,13,18,0.26) 2.2px, transparent 2.4px);
  background-size: 16px 16px;
  -webkit-mask-image: radial-gradient(ellipse 68% 68% at 50% 48%, transparent 50%, black 100%);
  mask-image: radial-gradient(ellipse 68% 68% at 50% 48%, transparent 50%, black 100%);
  border: 14px solid #0D0D12;
}
```

### F. Pure `#000000` Iconic Badge Slam Card
Inspired by *Peter Parker* `#18` (`"HELLO my name is"`):
* Pitch-black `#000000` full-screen backdrop for **`1.2–1.5s`**.
* Tilted `-2.5°` Newsprint `#F4EFE6` rounded badge card (`12px solid #0D0D12`, `0 0 0 8px #FFFFFF, 22px 22px 0 #FF1E8E`).
* Teal header (`SYNERGY CORP` / `PERMISSION UPGRADED`).
* Strikethrough red `READ-ONLY` → huge bold **`TICKET ACCESS`** → yellow fine-print pill **`(drafts only • approval req'd)`**.

### G. Safe-Zone Captions (`y: 288–1248` on `1080×1920`!)
```css
#caption-bar {
  position: absolute; left: 54px; right: 54px; top: 1205px; text-align: center;
}
#caption-bar > span {
  display: inline-block; font-family: 'Arial Black', 'Impact', sans-serif;
  font-weight: 900; font-size: 46px; line-height: 1.14;
  color: #FFFFFF; background: rgba(13,13,18,0.88);
  padding: 12px 26px; border: 5px solid #0D0D12; border-radius: 14px;
  box-shadow: 7px 7px 0 #0D0D12; text-transform: uppercase;
}
#caption-bar .hl { color: #FFD166; }
#caption-bar .red { color: #FF5964; }
```
*Always* keep **top titles around `top: 295px`** and **bottom captions ≤ `top: 1205px`** so YouTube Shorts / Reels / TikTok UI never overlaps text!

### H. Planned New FX for Full Ep 2 v2
* **3 Animated Ticket Checkboxes** (`[✓] OWNER`, `[✓] DEFINITION OF DONE`, `[✓] IN WRITING`) slamming in yellow/teal bars — each checkmark physically compresses **Scope Creeper** (`creeper_titan` → `creeper_medium` → `creeper_tiny` → **flat folded 3D ticket!**).
* **Floating Comic Speech Puffs** streaming from Creeper's mouth and inflating him on each buzzword.
* **Stop-Start Silence Drops** (kill music bed dead before the `"100% hot air"` reveal and before `"drafts only"`!).
* **Seamless Loop End Card** (`"hey quick favor..."` chat bubble → hard-cut back into Beat 1!).

---

## 4. Approved Interactive Serialized Tone — OddStories × 2.5D Comic Kit

> **Locked in [oddstories-night1-25d.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/oddstories-night1-25d/oddstories-night1-25d.mp4)** ([final_grid.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/oddstories-night1-25d/qc/final_grid.jpg)) — exact reference tone approved by user!

### A. Two Interchangeable 2D Character Pipelines
| Pipeline | Best For | Key Files / Rules |
|---|---|---|
| **Cutout PNG Standees** | Illustrated hero sheets (e.g., Patch, Scope Creeper) | `src/sprites-data.js` (base64 data URIs) + `.NET System.Drawing` border flood-fill + 4-connected largest component + 1px fringe trim. |
| **Procedural Canvas2D Standees** | Fast zero-asset-prep episodes, instant multi-pose swaps, locked ink/halftone consistency | `src/sprites-comic.js` (`600×900` Canvas2D → `THREE.CanvasTexture`, thick `10–12px` `#0D0D12` outlines, angled Ben-Day shadow patterns, cyan rim crescent, wide-spaced expressive comic eyes!). |

*Both share identical 3D rigging:* `PlaneGeometry` pivoted at **feet (`y = 0`)**, oval `#0D0D12` contact shadow disc (`opacity: 0.40–0.42`), `alphaTest: 0.08`, horizontal billboard `lookAt(camera.position.x, worldY, camera.position.z)`, and **`12 fps` stepped (`onTwos`) breathing + pose swaps**.

### B. Minimal 2-Line HUD Spec (Updated `2026-12-29`!)
* **Removed:** `.hud-loc` (location micro-bar) and `.hud-badges` (routine `DOOR: LOCKED` / `KEYS: 12 / 12` cards) — viewers never glance at them and they eat ~80px of prime vertical artwork space!
* **Kept (2 crisp lines only, `left: 56px; top: 152px`):**
  1. **Top pill (`#hud-night`):** `#0D0D12` box, `4px solid #FFD166` / `#D8A84E`, pulsing `#E63946` dot + series counter (**`NIGHT 1 / 7`**). **Only when a rule is broken**, append a compact inline crimson scar directly inside the same pill (e.g. **`NIGHT 2 / 7 · RULE 2 BROKEN`**) — zero extra card rows!
  2. **Clock (`#hud-clock`):** `76–86px` tabular Impact/Arial Black (`-webkit-text-stroke: 6.5px #0D0D12; text-shadow: 6px 6px 0 #0D0D12`). Turns `#FF5B52` (`.danger`) on forbidden hours!

### C. Diegetic Story Cards (Newsprint `#F4EFE6` + Thick Ink)
* **Rules Sheet (`#rules-card`):** Ruled teal paper lines (`repeating-linear-gradient`), `10px solid #0D0D12`, `18px 18px 0 #0D0D12` shadow, red thumbtack `#E63946`, dark corner tear, italic serif body (`33px`, `margin-bottom: 20px` so 5 rules fit comfortably!). **Rule 5** gets a thick jagged **SVG scribble slash-out** synced with a **2–4f coral impact flash**!
* **Typewriter Logbook (`#logbook-card`):** Tilted `-1.5°`, `9px solid #0D0D12`, progressive character typing with blinking `|` cursor (`"Night 1. Quiet."`) + dashed metadata line.
* **Live Animated Canvas Textures on 3D Props:**
  * **`CH 16` Radio Dial (`380×180`):** Amber `#FFD166` dial + live multi-sine **#E63946 oscilloscope waveform** pulsing during distress/alert audio!
  * **Analog Danger Clock (`600×600`):** Switches wood rim `#5C3E2E` → alert red `#E63946` right as minute hand hits `3:00 AM`, paired with giant `#clock-readout` cleanly beneath the rim.
  * **Dynamic Progression Plaque (`320×220`):** Swappable `#FFD166` counter sign (`STEP 94` → `96` → `99`).

### D. Interactive Binary Choice Modal + Delayed Follow Pill
* Full-screen `rgba(0,0,0,0.84)` dramatic dim over the final watchroom frame.
* **Card:** `#F4EFE6`, `11px solid #0D0D12`, `border-radius: 24px`, `box-shadow: 0 0 0 7px #FFFFFF, 22px 22px 0 #FF1E8E`, `transform: rotate(-1.5deg)`, `easeOutBack` spring pop!
* **Copy hierarchy:** Red `#E63946` eyebrow (the rule/threat) → huge `86px` question (`DO YOU ANSWER?`) → side-by-side **`#2A9D8F` green** (`ANSWER`) vs **`#E63946` alert red** (`STAY SILENT`) buttons (`8px solid #0D0D12`, `8px 8px 0 #0D0D12`) → micro-footer `COMMENT YOUR CHOICE · MAJORITY DECIDES WHAT HAPPENS NEXT`.
* **Delayed Follow Pill (`#follow-pill`):** Pops **`1.6s` AFTER** the modal lands — `#FFD166` yellow rounded pill, `7px solid #0D0D12`, `rotate(1.5deg)` (`FOLLOW FOR NIGHT 2`).

### E. Dark Atmospheric Mood Variant (vs. Bright Office Comedy)
* For suspense/mystery/on-call beats, darken clear & fog to **`#0B1626`** (instead of `#132338`), add **`#rain-overlay`** diagonal repeating-linear-gradient scrolling with `t`, keep **`#3CE6F0` cyan rim light** strong on dark stone/coat silhouettes, and let **`#FFD166` lamp cones / Fresnel beams** + **`#E63946` alerts** pop against deep halftone shadow!

### F. Rendering & Speaker Tag Extras
* **Optional speaker badge above caption bar:** `#speaker-tag > span` at `top: 1152px` (`#2A9D8F` green for `MOSS`, `#FFD166` yellow for `RADIO · CH 16`) sitting cleanly above `#caption-bar` (`top: 1205px`).
* **Parallel render speed tip:** Use `render.mjs --qc` (16-frame `4×4` grid in ~10s) to verify framing before launching **`node render.mjs --workers=8`** (~`11.1 fps` on 16-core / 23.4 GB RAM machines!).
