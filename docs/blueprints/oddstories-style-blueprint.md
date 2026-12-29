# Odd Hour Tales (`@oddhourtales`) — Reverse-Engineering Blueprint

> **Analyzed with `rea-video` + full frame/audio inspection + `cinematic-director` + `sw-series-engine-bible` / `sw-scene-craft` + `viral-hooks` / `viral-youtube-shorts`.**
> Built to replicate the **serialized, code-rendered, interactive-choice storytelling engine** of [Trial/Inspiration/OddStories](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration/OddStories) inside your **Synergy City 2.5D Hybrid Three.js** pipeline ([style-and-fx-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/style-and-fx-guide.md)).

---

## 1. One-Line Verdict (Tool + Visual Verification)

All three videos are **100% programmatic 2D flat-vector code-rendered animation** (`code_render`) — **not** 3D CGI and **not** AI-generated video. (`rea-video` without a VLM flagged 28–50% `cg_3d` and 14% `ai_video` because smooth CSS/SVG radial light cones, animated rain, and dark gradients mimic 3D/AI pixel statistics; direct visual inspection confirms crisp vector primitives, procedural UI HUD state, and repeatable parametric scene templates.)

Their viral pull comes from **six engineering-friendly pillars**:
1. **Reusable Parametric Scene Library** (~8 simple scenes recycled across every episode, driven by state props like `time`, `night`, `lightOn`, `shipsSaved`, `doorOccupant`).
2. **Persistent Diegetic HUD** (`NIGHT X / 7` · live tabular clock · location subtitle · status pills `✓ LIGHT: ON`, `SHIPS SAVED: 1`) — turns passive watching into a *video game*!
3. **Rulebook Contract + Planted Payoff** (4 crisp rules on lined paper + scribbled-out **Rule 5** planted in Ep 1 and revealed via magnifying glass in Ep 3!).
4. **Muscle-Memory Ritual → Deviation Twist** (every episode replays the exact same `STEP 94 → 99 → lamp switch → white flash → logbook` montage in fast 1.0–2.6s cuts, making the night the routine *breaks* hit 3× harder).
5. **Breathing Audio + Hard Silence Drops** (only **25–37% voice density**; atmospheric ambience + tactical SFX; music drops dead right before every twist).
6. **Binary Interactive Comment Poll + Delayed Follow Pill** (`COMMENT YOUR CHOICE · MAJORITY DECIDES WHAT HAPPENS NEXT` + a yellow `FOLLOW TO SEE...` pill popping ~1.5s later).

---

## 2. Quantitative Metrics (`rea-video` Verified)

| Episode | File | Size / FPS | Dur | Shots | Mean ASL | Median | `<2s` | `2–5s` | `≥5s` | Min–Max | Voice % | Loudness | `rea-video` BPM (bed) |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|
| **Night 1** | `DfQTUGYxxyb.mp4` | `1080×1920` · 30fps | 96.2s | **17** | **5.66s** | **3.70s** | 4 | 7 | 6 | 1.0–24.2s | **37%** | -19.1 dBFS | 152 BPM *(bed)* |
| **Night 2** | `DfSN-evRgcr.mp4` | `1080×1920` · 30fps | 96.5s | **20** | **4.83s** | **3.29s** | 5 | 8 | 7 | 1.0–15.1s | **25%** | -20.1 dBFS | 156.6 BPM *(bed)* |
| **Night 3** | `DfU44xdRZa4.mp4` | `1080×1920` · 30fps | 104.7s | **23** | **4.55s** | **3.53s** | 4 | 12 | 7 | 1.2–12.0s | **33%** | -20.2 dBFS | 77.1 BPM *(bed)* |

*(Note: `rea-video` OCR and stem separation were skipped offline due to sandbox network isolation; all dialogue, captions, HUD text, and sound transitions below were verified directly via multimodal frame + audio inspection.)*

### Quick Links to Raw `rea-video` Outputs
- **Night 1 (`DfQTUGYxxyb`):** [VIDEO.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfQTUGYxxyb/VIDEO.md) · [storyboard.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfQTUGYxxyb/storyboard.jpg) · [audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfQTUGYxxyb/audio.png) · [rhythm.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfQTUGYxxyb/video/rhythm.md) · [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfQTUGYxxyb/report.html)
- **Night 2 (`DfSN-evRgcr`):** [VIDEO.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfSN-evRgcr/VIDEO.md) · [storyboard.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfSN-evRgcr/storyboard.jpg) · [audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfSN-evRgcr/audio.png) · [rhythm.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfSN-evRgcr/video/rhythm.md) · [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfSN-evRgcr/report.html)
- **Night 3 (`DfU44xdRZa4`):** [VIDEO.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfU44xdRZa4/VIDEO.md) · [storyboard.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfU44xdRZa4/storyboard.jpg) · [audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfU44xdRZa4/audio.png) · [rhythm.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfU44xdRZa4/video/rhythm.md) · [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/oddstories/DfU44xdRZa4/report.html)

---

## 3. Storytelling Dissection (3-Episode Arc + Mechanics)

### A. Macro Episode Structure (Repeatable 7-Beat Skeleton)

| Beat | Typical Time | Story Job (`sw-scene-craft` / `viral-youtube-shorts`) | Night 1 (`DfQTUGYxxyb`) | Night 2 (`DfSN-evRgcr`) | Night 3 (`DfU44xdRZa4`) |
|---|---|---|---|---|---|
| **1. Hook / Previous Choice Payoff** | `0–10s` | **Second-person immediacy** (`"You..."`) + stakes clock (`7 nights`) OR **reward prior commenters** (`"You chose..."`) | Boat drops you off: *"You took a job no one else wanted. Seven nights... Never at night."* | *"You chose to stay silent."* → `3:05 AM` radio voice: *"I know you can hear me."* | Aftermath of keeping door locked → morning `7:10 AM` transition |
| **2. Lore / Investigation** | `10–35s` | Plant mystery & give calm **daytime contrast** so night hits harder | Harlan vanished after 30 years → **Rules sheet** (Rules 1–4 + scribbled Rule 5!) | `12:00 PM` safe daylight → ask Moss about *The Marigold* → Harlan portrait + `1994` logbook | `12:00 PM` radio check → `2024` logbook clue → lighthouse exterior |
| **3. Ritual Sequence (Fast Cluster!)** | **Midpoint** (~8–15s) | **1.0–2.6s rapid cuts**: build muscle memory & rhythm (`audio.png` cut spike!) | `44–56s`: Stairwell `94` → Overhead `99` → Lamp switch → **WHITE FLASH** → `LIGHT: ON` | `51–59s`: Identical `94` → `99` → Lamp → **WHITE FLASH** → `LIGHT: ON` | `32–45s`: Identical `94` → `99` → Lamp → **WHITE FLASH** → `LIGHT: ON` |
| **4. Logbook Stamp** | ~4s | Show protagonist acting dutifully + record state | Types `"Night 1. Quiet."` (`Light on at 6:42 PM`) | *(Folded into daytime investigation)* | `11:50 PM`: can't sleep (tension build!) |
| **5. Chekhov's Gun / Rule Escalation** | ~6–14s | Remind viewer of a constraint **right before** breaking it | Clock snaps `2:59 → 3:00 AM` → radio `CH 16` blinks → rain window | `1:30 AM` knock on door → porthole reveal | Magnifying glass reveals scribbled **Rule 5**: *"Never let anyone out there in."* |
| **6. The Anomaly / Silence Drop** | ~8–18s | **Kill music bed!** Break one rule or invert reality | `3:01 AM`: radio calls; violates **Rule 2** | **Harlan's cap** at the door: *"You wouldn't let an old man freeze, would you?"* | **`3:20 AM`: radio plays YOUR OWN VOICE** telling Moss *"I've decided to stay another week."* |
| **7. Binary Choice Modal + Follow CTA** | **Last 7–8s** | Force **comment velocity** (high-engagement algorithm fuel!) + convert viewers to followers | **`ANSWER`** vs **`STAY SILENT`** *(3 AM call)* | **`OPEN`** vs **`KEEP IT LOCKED`** *(Harlan's cap)* | **`TALK NOW`** vs **`WAIT FOR NOON`** *(+ yellow pill `FOLLOW TO SEE...` 1.5s later!)* |

### B. Five Master-Level Storytelling Devices Worth Stealing

1. **Second-Person Roleplay ("You"):** Switches the viewer from passive spectator to **the person on shift**. Every decision feels personal.
2. **Hard Rulebook as Stakes Engine:** Clear, countable constraints (`Rule 1..4`, scribbled `Rule 5` / `READ-ONLY` permission / `3 ticket checkboxes`) give the audience an instant **mental scorecard** — they know when a line is crossed *even on mute*!
3. **Long-Term Mystery Planting (Chekhov's Rule 5):** Night 1 shows a scribbled-out 5th line without explaining it. Night 3 zooms in with a magnifying glass to pay it off (`"Harlan knew."`). For *Synergy City*, plant an obscured line on Patch's **badge fine print**, **company handbook**, or **Legacy Vault warning note**!
4. **The "Daylight Breather" + Identical Ritual:** Daytime `12:00 PM` resets eye strain and lowers tension. Repeating the **exact same 5-shot climbing ritual** creates comfort — so when *one detail changes* (the light is already on, the sticky note moves, the ticket vanishes), the viewer screams mentally before the narrator even says it.
5. **Comment-Driven Branching CTA (Not "Subscribe!"):** Never begs for likes. It offers a **high-stakes A/B dilemma with zero obvious right answer** (`ANSWER` vs `STAY SILENT`, `OPEN` vs `KEEP IT LOCKED`, `TALK NOW` vs `WAIT FOR NOON`) plus micro-copy: `COMMENT YOUR CHOICE · MAJORITY DECIDES WHAT HAPPENS NEXT`. Then **1.5s later** a bright pill appears (`FOLLOW TO SEE WHAT HAPPENS ON NIGHT 4`).

### C. Why the Visual Engine Is Shockingly Cheap to Build in Code

Every episode reuses **just 8 parametric scenes** (zero custom 3D sculpting needed):
1. `EXT_HERO_LOC` (exterior weather/time-of-dayEstablishing — Synergy Corp HQ / dock)
2. `INT_DOOR_ENTRY` (threshold + porthole/glass reveal slot for visitor silhouette/prop)
3. `INT_DESK_WATCH` (protagonist + comms radio/monitor + lamp cone + wall note popup + window)
4. `INT_STAIR_OR_HALL` (vertical progression + giant step/floor counter badge `STEP 94`)
5. `POV_OVERHEAD_MOVE` (top-down silhouette advancing from `98 → 99`!)
6. `INT_CORE_SWITCH` (hero machine/Fresnel lamp + giant toggle + **full-screen bloom flash!**)
7. `PROP_INSERTS` (analog clock, glowing radio/terminal dial, rain window, portrait, logbook/rules paper w/ magnifying glass pan!)
8. `UI_CHOICE_MODAL` (dimmed backdrop + centered card + eyebrow + question + green/coral pill buttons + footer + delayed yellow follow pill)

### D. Audio Architecture (Verified via `audio.png` & `sound.md`)
- **Voice density:** Only **25–37%** (vast breathing room compared to 90% wall-to-wall Shorts narration!).
- **Narrator delivery:** Calm, steady, slightly dry low-register tone (`~120–158 Hz` fundamental).
- **Diegetic voice filtering:** Exterior yells get wind/reverb; radio/speaker voices get **tight bandpass (`300–3000 Hz`) + faint static crackle**.
- **Music bed discipline:** Continuous low drone/pulse with **hard drop-outs (`0%` music)** immediately on dread/anomaly turns (verified across all 3 `audio.png` charts!).
- **Micro-SFX locked to UI/state changes:** Pen scratch on typewriter log entries, soft tick on clock flips, heavy click/clunk on switches, radio squelch, distant horn/door knock, crisp pop/thud on modal card slam.

---

## 4. Style Fusion Matrix: *Odd Hour Tales* × *Your Synergy City*

Keep **OddStories' narrative/interactive engine** — wrap it in **your winning 2.5D Hybrid Comic-Book Halftone aesthetic** ([style-and-fx-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/style-and-fx-guide.md)):

| Dimension | Odd Hour Tales (Source Ref) | Your Winning Style (`docs/`) | **Fused Target ("OddStories × Synergy City")** |
|---|---|---|---|
| **Visual Pipeline** | Flat 2D SVG/Canvas | **2.5D Hybrid Three.js** (3D halftone set + 2D PNG cutout standees) | **3D Three.js Ben-Day halftone rooms** + **2D illustrated character standees** (`sprites-data.js`) + **animated DOM/CSS comic UI** |
| **Palette** | Dark slate/charcoal, warm amber lamp, cream paper, forest green / coral-red buttons | Teal `#0E7C86`, Cyan `#3CE6F0`, **Yellow `#FFD166`**, Alert Red `#E63946`, Coral `#E8746D`, Magenta `#FF1E8E`, Newsprint `#F4EFE6`, Ink `#0D0D12` | Keep **Synergy City palette** verbatim! Darken scene fog (`#0B1626` / `#132338`) for tense beats; pop **#FFD166 yellow**, **#3CE6F0 cyan**, **#E63946 red**! |
| **Frame Rate / Feel** | Smooth `30 fps` | **`24 fps` timeline** · **`12 fps` ("on-twos") characters** | **`24 fps` smooth camera/UI** + **`onTwos(t)` (`12 fps`) stepped standees!** |
| **Pacing / ASL** | Slow dread (`4.55–5.66s` ASL, 96–105s runtime) | Snappy *Spider-Verse* (`1.46s` ASL, 45s runtime) | **Tighter hybrid:** **55–75s runtime**, **~2.5–3.8s ASL** (`1.0–1.8s` ritual montage + `6–9s` max holds for rule sheets!) |
| **Typography & FX** | Clean flat cream modal + white/amber subtitles | **Yellow callout bar**, **CMY-split titles**, **2–4f coral/yellow halftone flashes**, **`#000000` badge slam**, `#0D0D12` thick comic borders + hard drop shadows | Style the **HUD, rules sheet, logbook popup, and final A/B choice modal** with **bold `6–10px` `#0D0D12` ink borders, `10–14px` offset shadows, tilted `-2°..2°` angles, Newsprint `#F4EFE6` cards, CMY-split glitch titles**! |
| **Audio** | TTS voice (`25–37%`) + ambience + silence drops | Self-recorded voices + FFmpeg pitch/reverb morphing + 2 silence drops + `loudnorm=I=-15:TP=-1.5` | **Self-recorded deadpan narrator/Patch** + **diegetic FFmpeg radio/server filters** + **ambient hum + 2 hard silence drops** + **micro-SFX**! |
| **Genre / Hook** | Lighthouse keeper horror (`NIGHT 1 / 7`) | Workplace DevOps satire (`Synergy Corp`) | **Workplace *Rules-Comedy/Sci-Fi-Horror*** — e.g. `SHIFT 1 / 7 · ON-CALL · READ-ONLY` (rules for surviving the night shift at Synergy Corp!) |
| **Interactive Ending** | Clean cream 2-button poll modal + yellow follow pill | Seamless loop OR `#000000` badge slam | **Keep the `#000000` dramatic drop** + **Synergy Comic-Styled Binary Choice Card** (`GREEN` vs `ALERT RED` buttons, `COMMENT YOUR CHOICE`, delayed `#FFD166` `FOLLOW FOR SHIFT 2` pill!) |

---

## 5. Technical Architecture Note (Reusing Your Existing Engine)

Everything runs **100% offline & \$0** inside your existing Node 24 CDP + headless Chrome + FFmpeg workflow ([decisions-and-learnings.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/decisions-and-learnings.md)):
- **UMD Three.js r147** (`vendor/three.min.js`) via classic `<script>` tags (never ES modules on `file://`!).
- **Sprites as base64 data URIs** (`src/sprites-data.js`) — zero tainted-canvas CORS errors!
- **Border flood-fill + largest 4-connected component + 1px fringe trim** for crisp 2D character cutouts (no naive chroma-key!).
- **Headless Chrome flags on Windows:** `--user-data-dir="<unique scratch dir>" --use-gl=angle --use-angle=swiftshader --enable-webgl --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
- **Safe-Zone rule (`1080×1920`):** Top titles/HUD at **`top: 280–310px`** (wait — note OddStories puts its tiny persistent HUD at top-left ~`top: 60–90px` on Instagram Reels; for **YouTube Shorts**, keep critical titles/HUD inside **`y: 260–1250px`** or double-check Shorts overlay clearance!). Bottom captions strictly **`top: ≤ 1205px`**! Use `#caption-bar > span` (direct child selector!).
- **Mandatory QC:** Extract an **8–12 frame contact grid** after rendering and visually inspect every shot before finalizing!

---

## 6. Full 21-Reel Archive Update (`2026-12-28`)

All 21 Reels across **3 series** (*Seven Nights at the Lighthouse*, *The Last Lookout*, *Ardmore Bravo*) were downloaded and analyzed for **choice weight, stakes, and payoff mechanics**. See the complete data table, comment/like ratios (`4.5%–15.0%` on peak dilemmas vs `0.3%–1.4%` on no-vote finales), and the **6 proven choice-weight mechanics** in **[docs/choice-and-stakes-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/choice-and-stakes-guide.md)**:
- **Biggest Lighthouse lesson (`DfcVM8lxlKk`, 2,256 comments, `4.5%` C/L):** Double-blind signal trap (`two honks — never at night` + boat vanishes when beam sweeps past).
- **Biggest HUD lesson:** Permanent scars (`SHIPS LOST: 1`), depleting resources (`KEROSENE: 3 CANS → EMPTY → BURNING: LOGBOOKS`), and countdown timers (`HELI IN 13 DAYS → 12 DAYS`).
- **Biggest UI lesson (*Ardmore Bravo*, Dec 2026):** Pop a red-bordered **`RULE X` reminder card 3–6s BEFORE** the choice modal, and keep modal footer copy razor-sharp (`COMMENT YOUR CHOICE · MOST COMMENTS DECIDE`).
- **Duration sweet spot across all 3 series:** `71.7s–127.3s` (story episodes); POV flashlight reveals and gloved-hand prop agency carry tension without heavy narration.
