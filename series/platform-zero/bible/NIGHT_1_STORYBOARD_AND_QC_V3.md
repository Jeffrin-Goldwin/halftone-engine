# Platform Zero — Night 1 Storytelling & Visual Production Upgrade (v3 Pre-Production Bible)

> **Purpose:** Upgrades Night 1 (*The New Operator*) from an animatic-style assembly into a tightly directed, **narration-locked living graphic novel** — using *Odd Hour Tales* strictly as the **storytelling benchmark** (narrative clarity, pacing, progression, tension, visual relevance) while preserving *Platform Zero*'s **traditional comic-book halftone visual identity** verbatim ([02_VISUAL_STYLE_GUIDE.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Scripts/Platform%20Zero/platform_zero_production_bible/02_VISUAL_STYLE_GUIDE.md)).
>
> **Rule:** **No images or video renders may begin** until this narration polish, storyboard, and 8-point QC gate are approved.

---

## 0. Brutal Audit of Current Night 1 Cut (`platform-zero-night1-voiced-full.mp4`, `123.2s`)

Direct frame + audio review against the 9-part production standard surfaced **7 real defects**:

| # | Defect Found | Where | Why It Hurts Storytelling | v3 Fix |
|---|---|---|---|---|
| 1 | **Detached key line** | `nar-003` (`15.65s`) | `"Stamped with a zero."` plays *after* Rook finishes talking, with **zero narration ever mentioning a brass key**. | Restore `"Your supervisor hands you a brass key — stamped with a zero."` **before** Rook's warning. |
| 2 | **Doors-vs-glass contradiction** | `nar-020` (`105.25s`) | Narration says *"The doors slide open. A little girl knocks on the glass."* If doors are open, why knock on glass? Visuals show closed glass. | Keep carriage doors **sealed shut**; June lifts her hand and knocks **three times** on the dark reflective glass. |
| 3 | **31.55s static document wall** | Shot 06 (`34.50–66.05s`) | Over **25%** of the entire episode sits on one lined paper sheet reading 6 rules back-to-back like a checklist, with tiny `450×280` insets below. | Show the paper **briefly (`4.5s`)**, then **cut directly into animated world scenes** for Rules 1–6 (compact rule stamps overlaid on live action), returning to the paper **only** for Rule 7. |
| 4 | **Disconnected eye-strip shot** | Shot 04b (`24.45–29.35s`) | Narration says *"quietly reopened it for overnight test runs"*, while visuals hold Rook/Noah eye close-ups. | Replace with **lights flickering back on + test-run board** (`TEST RUNS: REOPENED`) and Noah checking his shift clipboard. |
| 5 | **Unnarrated/missing physical proof** | Shots 01, 13, 14 | Shot 01 says *"Tonight, a train arrives"* with no tunnel hint. Shot 13 animates the **lever moving by itself** with no hand. Shot 14 says *"No driver"* without showing an empty cab. | Add subtle tunnel glow tease in Shot 01, **Noah's hand** slamming the lever + cut to red signal in Shot 13, and **empty dark driver's cab** close-up in Shot 14. |
| 6 | **Missing character reaction on clues** | Shots 02, 07 | Badge `NOAH VALE` floats as an unrelated UI popup card. Rule 7 zooms paper without showing **Noah** reacting. | Plant `NOAH VALE` **physically clipped to Noah's jacket pocket**. Add Noah leaning in, flashlight shaking slightly over the black scratch-out. |
| 7 | **Over-telegraphic phrasing** | `nar-001`, `nar-004`, `nar-019` | Occasional screenplay fragments (*"Eleven forty-seven PM. First shift."* / *"Windows pitch black. No driver."*) break natural spoken storytelling flow. | Smooth transitions into natural oral horror narration while keeping total runtime tighter and suspense tighter. |

---

## 1. Narration Quality Control & Minimal Polish Pass

### Spoken Storytelling Review
- **Goal:** Keep the exact story, characters, mystery, **and approved locked Qwen3-TTS voice profiles** — only fix awkward transitions, the missing key setup, the doors/glass logic flaw, and overly telegraphic reads.
- **Target Runtime:** **~`98–106s`** (faster pacing through Rules 1–6 *without* rushing the narrator — trims bloated paper-hold time while preserving breathing pauses and the **dead-silence 3 knocks**!).
- **Reuse Strategy:** Marks every line as **`KEEP WAV`** (reuse existing approved recording untouched) vs **`RE-RECORD`** (only **5 targeted retakes**!).

### Complete Side-by-Side Narration Polish

| Cue | Status | Old Narration (`night-01-full.json`) | Polished Narration (v3 Oral Horror Pass) | Why It's Better |
|---|---|---|---|---|
| `nar-001` | `KEEP WAV` or polish | *"Meridian Station closed in 1998. Tonight, a train arrives."* | *"Meridian Station closed in 1998. Tonight, a train is coming back."* *(optional — current `nar-001.wav` is already strong!)* | Slightly warmer oral phrasing; current take is usable as-is if keeping retakes minimal. |
| `nar-002` | **`RE-RECORD`** | *"Eleven forty-seven PM. First shift."* | *"It's eleven forty-seven PM. Your first night on shift."* | Natural 2nd-person transition (matches *Odd Stories* `"You..."` hook!). |
| `nar-003` | **`RE-RECORD`** | *"Stamped with a zero."* *(played after Rook!)* | *"Your supervisor hands you a heavy brass key — stamped with a zero — and gives you one warning."* | **Fixes broken key continuity** and sets up Rook's voice cleanly! |
| `rook-001` | `KEEP WAV` | *"Whatever happens tonight, do not let the seventh train stop."* | *(unchanged — plays immediately after `nar-003`!)* | Dry, gravelly delivery already locked. |
| `nar-004a` | **`RE-RECORD`** | *(merged inside 10.48s `nar-004`)* | *"Twenty-eight years ago, seven passengers vanished from this platform. No bodies. No trace."* | Clean beat 1: belongs solely to the 1998 mystery visual. |
| `nar-004b` | **`RE-RECORD`** | *(merged inside 10.48s `nar-004`)* | *"Last month, the city quietly turned the lights back on for overnight test runs."* | Clean beat 2: triggers lights-flicker-on + test-run board visual! |
| `nar-005` | `KEEP WAV` | *"Beside the monitors, you find a yellowed sheet. Seven rules."* | *(unchanged)* | Sets up the physical prop naturally. |
| `nar-006` | `KEEP WAV` | *"One. Never open the platform gates after midnight."* | *(unchanged)* | Concise, punchy rule 1. |
| `nar-007` | `KEEP WAV` | *"Two. If you hear footsteps behind you, keep walking."* | *(unchanged)* | Great horror rule; pairs with corridor shadow. |
| `nar-008` | `KEEP WAV` | *"Three. Never answer an announcement that uses your name."* | *(unchanged)* | Directly plants the PA climax! |
| `nar-009` | `KEEP WAV` | *"Four. If a train arrives with its lights off, do not look into its windows."* | *(unchanged)* | Directly plants June's window! |
| `nar-010` | `KEEP WAV` | *"Five. Never check Platform Four's camera after one AM."* | *(unchanged)* | Plants Night 1 Vote Option A & future episodes. |
| `nar-011` | `KEEP WAV` | *"Six. If the board shows zero-zero-zero-zero, shut down the control room."* | *(unchanged)* | Directly plants the `00:00` twist + Vote Option B! |
| `nar-012` | `KEEP WAV` | *"The seventh rule was scratched out. Hard. Just faint red ink underneath."* | *(unchanged)* | Mysterious, restrained — does NOT over-explain Rule 7. |
| `nar-013` | `KEEP WAV` | *"Midnight. Six test runs passed."* | *(unchanged)* | Crisp ritual marker. |
| `nar-014` | `KEEP WAV` | *"Lock Gate Four."* | *(unchanged)* | Ritual beat 2. |
| `nar-015` | `KEEP WAV` | *"Check the empty feeds."* | *(unchanged)* | Ritual beat 3. |
| `nar-016` | `KEEP WAV` | *"Write it down. Night one. Quiet."* | *(unchanged)* | Signature logbook ritual beat! |
| `nar-017` | `KEEP WAV` | *"At twelve-sixteen AM, the board flickers. Platform Zero. There is no Platform Zero."* | *(unchanged)* | Strong rhythmic reveal. |
| `nar-018` | `KEEP WAV` | *"You slam the pass lever forward. The signal stays red."* | *(unchanged)* | Direct physical action → consequence! |
| `nar-019` | `KEEP WAV` | *"The seventh train glides out of the dark. Windows pitch black. No driver. It stops."* | *(unchanged — pacing works cleanly across 3 visual sub-cuts!)* | Sub-cuts give each phrase its own image! |
| `nar-020` | **`RE-RECORD`** | *"The doors slide open. A little girl knocks on the glass. Three times."* | *"The doors don't open. Behind the dark glass, a little girl lifts her hand. Three times."* | **Fixes doors-vs-glass logic contradiction** and makes the 3 dead-air knocks terrifying! |
| `pa-001` | `KEEP WAV` | *"Welcome back, Noah."* | *(unchanged — already chills!)* | Perfect cold PA sting. |

> **Retake load:** Only **5 short narrator lines** (`nar-002`, `nar-003`, `nar-004a`, `nar-004b`, `nar-020`) — **17 of 22 existing WAVs stay untouched!** (Or keep `nar-001` too if untouched — zero wasted work.)

---

## 2. Narration-to-Visual Alignment Method (Applied to Every Scene Below)

Every scene strictly answers all 6 mandatory alignment questions **before** entering the storyboard:
1. **What exact event is happening?**
2. **Who is involved?**
3. **Where does it happen?**
4. **What must the viewer physically see?** *(Never just "a mood shot of the station.")*
5. **What emotion must it communicate?**
6. **What specifically moves or changes during the shot?**

---

## 3. Master Locked Continuity & Reference Map

All scenes pull directly from the approved reference images in [refs](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Platform%20Zero/refs) — **used as visual guides for appearance/palette/layout, NEVER pasted flat as full-screen slideshows**:

| Asset / Entity | Locked Ref PNG | Non-Negotiable Visual Details (`03_CONTINUITY_AND_PROPS.md`) |
|---|---|---|
| **Noah Vale (31)** | `Noah_Vale_character_design_refer…_2ec595dc.png`, `Character_design_reference_Noah_…_d4e025c2.png` | Dark slate-navy utility jacket, tired shadowed eyes, short dark messy hair, clipped ID badge **`NOAH VALE`** on left chest pocket, plain dark pants, flashlight in right hand. |
| **Mr. Rook** | `Mr._Rook_character_design_reference_77b488fc.png`, `Mr._Rook_character_reference_design_40c70d77.png` | Older weathered face, gravelly calm posture, heavy dark supervisor coat/vest, brass key ring handoff. |
| **June Vale (8)** | `June_Vale_character_design_refer…_732dabb6.png`, `June_Vale_character_design_refer…_e241a4cc.png` | Chin-length dark bob + straight fringe, **faded yellow star hair clip** on her right (viewer's left), **muted mustard cardigan** over **off-white dress w/ dark collar**, cradled **folded paper star**. |
| **Meridian Station** | `Abandoned_subway_station_at_night_bd3caee8.png`, `d482d58e.png` | Late-1970s underground station, pale dirty cream tile walls (`#B8B2A4`), dark tiled floor, exposed ceiling pipes, stuttering fluorescent tubes (`#D8E0D9`), overhead cream departure board, far dark tunnel (`#172338`). |
| **Control Room** | `Control_room_interior_with_desk_5378e1b6.png`, `Railway_control_room_with_monitors_9447f2b2.png` | Reinforced observation window overlooking dark track, wooden console desk, retro green CRT monitors (`#6EE2A2`), warm sodium-amber brass desk lamp (`#D99A42`), **red-tipped OVERRIDE pass lever**, pinned yellowed rule sheet on right wall, vintage ceiling PA horn. |
| **Platform Zero Train** | `Subway_train_at_underground_plat…_52e7a23e.png`, `992ed064.png` | Old dark steel-grey subway car, rounded front, rectangular **pitch-black reflective windows**, worn paint, NO modern displays, NO visible driver, completely silent arrival. |
| **Recurring Props** | `03_CONTINUITY_AND_PROPS.md` | **Brass key** stamped **`0`** on plain dark ring · **Rule sheet** (7 rules: #1–6 blue-black ink, #7 heavy black scratch-out hiding faint red-brown ink) · **Red signal lamp** (`#C83B35` ONLY when danger/active) · **Analogue cream clock** (`12:16` stop). |

**Color Palette Discipline (Traditional Comic-Book Halftone):**
Ink `#101116` · Midnight Navy `#172338` · Cold Blue `#526D83` · Dirty Concrete `#B8B2A4` · Sodium Amber `#D99A42` · Pale Fluorescent `#D8E0D9` · **Emergency Red `#C83B35` (reserved strictly for danger, Platform Zero, signal lamp, Rule 7 glint, and June climax!).**

---

## 4. Complete Night 1 Storyboard — 24 Deliberate Comic-Book Scenes (`~108s` est.)

> **Key Structural Upgrade:** Replaces the **17-shot / 31.5s-static-paper** assembly with **24 distinct, continuous, visually varied comic-book scenes** (~`4.5s` avg ASL, fast `1.5–2.5s` ritual cuts, zero unmotivated repeats, zero walls of text!).

| Scene ID | Narration Segment | Est. Dur | Environment | Shot Type & Camera Angle | Characters & Expression | Character Movement | Environmental Movement | Visual Description & Alignment (What Viewer Sees) | Transition to Next |
|---|---|---:|---|---|---|---|---|---|---|
| **N1_01** | `nar-001`: *"Meridian Station closed in 1998. Tonight, a train arrives."* | `5.5s` | Meridian Station (platform end) | **Establishing Wide**, low slight-Dutch angle pushing slowly down tracks | **Noah** (seen small from back, vigilant posture) | Walks 1 hesitant step toward yellow platform edge; sweeps flashlight beam into tunnel | Overhead fluorescent stutters; dust drifts through beam; **1-frame faint amber glint** deep inside tunnel | Wide vertical depth of closed 1998 station (`CLOSED 1998` taped barrier foreground), tiny Noah framed against vast dark tunnel. Visually teases *something arriving* in the distance. | Hard ink-gutter wipe right |
| **N1_02** | `nar-002`: *"It's eleven forty-seven PM. Your first night on shift."* | `3.8s` | Station Entrance / Turnstile gate | **Medium Shot**, eye-level | **Noah** (tired, slightly uneasy, brow furrowed); **Mr. Rook** entering foreground shoulder | Noah glances down at the **`NOAH VALE`** badge physically clipped to his chest pocket, then looks up as Rook steps into frame | Entrance fluorescent hums; iron turnstile/bar gate casts halftone stripes behind them | **Replaces floating UI badge!** Camera drifts from Noah's clipped ID badge up to his tired eyes as Rook steps from shadow at `11:47 PM`. | Smooth rack / match-cut to hand |
| **N1_03** | `nar-003`: *"Your supervisor hands you a heavy brass key — stamped with a zero — and gives you one warning."* | `4.6s` | Station Entrance (hands foreground) | **Over-the-Shoulder → Macro Insert** | **Rook** (composed, guarded); **Noah** (confused, squinting) | Rook's weathered hand extends the brass key; Noah's palm opens to receive it; fingers curl around bow showing stamped **`0`** | Subtle comic halftone shadow sweep; warm rim light glints off the etched `0` | **Directly shows the missing key setup!** Splits naturally into (a) handoff between Rook & Noah's real sleeves, (b) tight macro on the **`0`** stamp + crisp `CLINK!`. | Tilt-up match cut |
| **N1_04** | `rook-001`: *"Whatever happens tonight, do not let the seventh train stop."* | `4.3s` | Station Entrance (tight on Rook) | **Medium Close-Up**, slight low angle (authority!) | **Rook** (dry, unreadable warning, slight narrowed eyes, zero cartoon villainy) | Minimal purposeful acting: slight lean in, slow blink, lips deliver warning, gaze flickers past Noah toward the tunnel | Cool blue shadow slices half Rook's face; faint dust motes float | Speech bubble floats cleanly *below* HUD; Rook's silhouette dominates frame, visually underlining his quiet authority. | Hard cut to dark corridor |
| **N1_05** | `nar-004a`: *"Twenty-eight years ago, seven passengers vanished from this platform. No bodies. No trace."* | `5.8s` | Meridian Platform 4 (abandoned alcove) | **Slow Lateral Tracking Shot**, eye-level | None *(memory/absence)* | — | Faded yellow **1998** caution tape flutters gently; cold light flickers across dusty empty bench & cracked `MISSING · 7` flyer wall (abstract shapes, crisp `1998` header) | **Shows the 1998 absence literally!** Tracking past an empty bench, peeled tape, and empty track bed conveys *"vanished — no bodies, no trace"* on mute. | Match-cut electrical snap |
| **N1_06** | `nar-004b`: *"Last month, the city quietly turned the lights back on for overnight test runs."* | `4.4s` | Meridian Station (mid-platform looking up) | **Medium-Wide**, rising crane tilt | **Noah** (small silhouette walking away down platform) | Noah walks toward the elevated control-room stairs carrying his key & clipboard | **Dark ceiling fluorescents clack ON sequentially front-to-back** down the platform; departure board powers up: `TEST RUNS: ACTIVE` | **Replaces disconnected eye strips!** Physically dramatizes *"quietly turned the lights back on for overnight test runs."* | Diagonal gutter wipe |
| **N1_07** | `nar-005`: *"Beside the monitors, you find a yellowed sheet. Seven rules."* | `4.6s` | Control Room (desk OTS) | **Over-the-Shoulder Medium**, pushing toward desk wall | **Noah** (curious, leans closer, brow knit) | Noah enters frame from left, sets brass key on wood desk beside amber lamp, leans toward the yellowed pinned paper | Green CRT scanline sweeps across left monitors; warm lamp pool illuminates paper edges | Establishes **exact Control Room layout** (window back center, CRTs center-left, amber lamp left, **rule sheet pinned right**, **red-tipped lever right foreground**, PA horn overhead). | Crisp push-in to paper |
| **N1_08** | `nar-006`: *"One. Never open the platform gates after midnight."* | `4.0s` | **Platform Gate 4** *(LIVE cut!)* | **Low-Angle Detail Shot**, slight push-in | — | *(brief 0.8s flash of Rule 1 line on yellowed sheet → cuts straight to Gate 4!)* | Heavy steel bars rattle once softly; cold midnight blue shadow stretches across concrete floor; **compact badge:** `RULE 1 · DO NOT OPEN GATES` | **Kills static document wall!** Viewer sees the actual steel platform gate and padlock threateningly framed behind a small diegetic rule banner. | Whip-cut down platform |
| **N1_09** | `nar-007`: *"Two. If you hear footsteps behind you, keep walking."* | `4.8s` | **Empty Platform Corridor** *(LIVE cut!)* | **Tracking Back-Follow Shot**, slightly tight behind Noah | **Noah** (tense, eyes darting slightly sideways, resisting urge to turn back) | Noah keeps walking briskly forward; shoulders stiffen; **never turns fully around** | Behind him, a **long stretched ink shadow lags one step too close** along the dirty tile wall (3 echoing footstep SFX!) · **compact badge:** `RULE 2 · KEEP WALKING` | Pure graphic-novel suspense — visual proof of *why* you never look back! | Static snap-cut up |
| **N1_10** | `nar-008`: *"Three. Never answer an announcement that uses your name."* | `4.3s` | **Control Room Ceiling (PA Horn)** *(LIVE cut!)* | **Low-Angle Tilt-Up**, tight framing | **Noah** *(partial blurred shoulder foreground)* | Noah freezes slightly, head half-tilts toward speaker, then stops himself | Vintage steel PA horn **crackles with faint jagged comic static arcs**; dust shakes off ceiling bracket · **compact badge:** `RULE 3 · IGNORE YOUR NAME` | Plants the exact PA horn that betrays Noah in Scene **N1_22**! | Hard cut to reflection |
| **N1_11** | `nar-009`: *"Four. If a train arrives with its lights off, do not look into its windows."* | `5.8s` | **Platform Track Wall / Reflection** *(LIVE cut!)* | **Side-Profile Medium Close-Up**, claustrophobic | **Noah** (unsettled, deliberately averting gaze toward floor/clipboard) | Noah turns his head sharply away as an unlit train car rushes silently behind him in reflection | **Pitch-black train windows slice horizontally across background** with halftone speed-streaks (no interior light!) · **compact badge:** `RULE 4 · DO NOT LOOK IN WINDOWS` | Teaches Rule 4 visually through Noah's *physical refusal to look* — sets up the devastating break in **N1_21**! | CRT relay cut |
| **N1_12** | `nar-010`: *"Five. Never check Platform Four's camera after one AM."* | `4.6s` | **Control Room CRT Rack** *(LIVE cut!)* | **Extreme Close-Up**, slight tilt on `CAM 4` monitor | **Noah** *(hand hovering, hesitates, pulls hand back from switch)* | Noah's fingers hover over the green selector toggle, then hesitate and withdraw | `CAM 4` phosphor screen **glitches into harsh red/white static snow** for 3 frames then settles empty · **compact badge:** `RULE 5 · NO CAM 4 AFTER 1 AM` | Directly plants **Vote Option A (`CHECK THE CAMERA`)** with tactile finger tension! | Quick pan to board |
| **N1_13** | `nar-011`: *"Six. If the board shows zero-zero-zero-zero, shut down the control room."* | `5.8s` | **Control Room Window → Departure Board** *(LIVE cut!)* | **Medium OTS through glass** toward overhead board | **Noah** (grave, attentive) | Noah glances up from console to board, then down to the red power toggle switch | Board briefly **blips `00:00` in crimson halftone** (echoing what's coming in N1_18!), then drops back to normal `TEST RUNS` · **compact badge:** `RULE 6 · 00:00 = SHUT DOWN` | Directly plants **Vote Option B (`SHUT DOWN & LEAVE`)** visually *and* foreshadows `PLATFORM ZERO`! | Match-cut back to paper |
| **N1_14** | `nar-012`: *"The seventh rule was scratched out. Hard. Just faint red ink underneath."* | `5.9s` | **Control Room (Pinned Rule Sheet)** | **Tight Close-Up** over Noah's shoulder pushing onto Rule 7 | **Noah** (uneasy, brow drops, breath caught) | Noah lifts flashlight slightly toward Rule 7; **finger traces close to the paper, stops short without touching the ink** | Heavy **black ink scratch-out** slashes across line 7 (no invented visual, **strictly black scratch concealing a faint faded red-brown ink glint**!); shadows deepen | **Now returning to the paper hits 5× harder** because we've been inside the living world for 29 seconds! Shows *Noah's* unsettled reaction. | Gutter wipe (midnight!) |
| **N1_15** | `nar-013`: *"Midnight. Six test runs passed."* | `3.2s` | **Meridian Station Board** *(Ritual 1)* | **Clean Medium Insert**, locked-off symmetrical | — | — | Mechanical board flips sharply to **`TEST RUNS: 6 / 6 PASSED`**; HUD clock ticks `11:59 PM` | Fast, rhythmic **Ritual Beat 1** (template reused across Nights 2–7!). | Hard cut (`1.8s` rhythm!) |
| **N1_16** | `nar-014`: *"Lock Gate Four."* | `1.9s` | **Gate 4 Padlock** *(Ritual 2)* | **Tight Action Close-Up** | **Noah** *(hands/navy sleeve in frame!)* | Noah's gloved/sleeved hand snaps heavy brass padlock shut + tests it once | Bold **`CLANK!`** graphic lettering pops cleanly | **Ritual Beat 2** — shows Noah physically performing the duty. | Hard cut |
| **N1_17** | `nar-015`: *"Check the empty feeds."* | `1.9s` | **4-Cam Green CRT Grid** *(Ritual 3)* | **Graphic Straight-On Panel** | — | — | All 4 cams (`PLAT 1–4`) sweep rolling scanbars — unmistakably **EMPTY**, blinking green `OK` dots | **Ritual Beat 3** — clean calm reassurance right before reality breaks! | Hard cut |
| **N1_18** | `nar-016`: *"Write it down. Night one. Quiet."* | `3.8s` | **Control Room Desk Logbook** *(Ritual 4)* | **Top-Down Close-Up** *(slightly tilted)* | **Noah** *(hand + pen writing!)* | Noah's pen hand strokes `"Night 1. Quiet."` onto lined ledger beside the resting **brass key `0`** and cream clock reading `12:00 AM` | Warm lamp pool sways slightly; 1 quiet clock tick per second builds false calm | **Ritual Beat 4** — connects the logbook, key `0`, and clock together in ONE coherent physical desk shot! | Electrical crackle snap |
| **N1_19** | `nar-017`: *"At twelve-sixteen AM, the board flickers. Platform Zero. There is no Platform Zero."* | `5.8s` | **Control Room Glass + Clock + Board** | **Medium-Wide Locked Symmetrical → Punch Zoom** | **Noah** (shocked, head snaps up from ledger, eyes widen) | Noah jolts upright, dropping pen; steps toward observation glass | Wall clock **freezes at `12:16 AM`** in **danger red**; outside board violently flickers **`PLATFORM ZERO · 00:00`**; red signal bulb ignites `#C83B35`! | **First emergency-red burst!** Unites Noah's shock, stopped clock, and impossible board in seamless continuity. | Whip-pan to right lever |
| **N1_20** | `nar-018`: *"You slam the pass lever forward. The signal stays red."* | `4.2s` | **Control Room Lever → Exterior Signal** | **Split/2-Beat Action Cut:** Tight Lever Hand Shot → **Track Signal Cut** | **Noah** (urgent, jaw clenched, panicked effort) | **(a)** **Noah's hand grips and slams** the red-tipped **OVERRIDE** lever forward with force! **(b)** Cut immediately outside to the **round railway signal lamp** — refuses to turn green, **stays locked crimson `#C83B35`!** | Console buzzer/red indicator pulses; spark-like halftone speed lines burst on lever slam | **Fixes self-moving lever defect!** Shows genuine human agency *and* unmistakable mechanical failure. | Diagonal wipe down tracks |
| **N1_21** | `nar-019`: *"The seventh train glides out of the dark. Windows pitch black. No driver. It stops."* | `7.4s` | **Platform Track / Approaching Train** | **3-Beat Cinematic Sequence:** (a) Low-angle wide → (b) **Empty Cab Close-Up** → (c) Locked Stop | **Noah** *(tiny foreground silhouette stepping back)* | Noah slowly takes 1 backward step away from track glass, breath fogging | **(a)** Old dark steel-grey train glides silently out of darkness (headlight floor spill + tapered speed lines + brake tremor) · **(b)** **Pitch-black windows + completely EMPTY driver's cab!** · **(c)** Comes to dead halt — **HARD DROP TO SILENCE!** | **Fixes missing `"No driver."` visual!** Every spoken clause gets its own chilling, concrete comic panel! | Hard silent cut to glass |
| **N1_22** | `nar-020`: *"The doors don't open. Behind the dark glass, a little girl lifts her hand. Three times."* | `9.2s` | **Train Carriage Window Glass** | **Extreme Close-Up**, dead-center reflective glass | **June Vale (8)** (innocent, gentle, slightly frightened, eyes wide by knock 3 — **NOT monstrous!**) | `0–4.9s`: June softly breathes/tilts head peering out of black glass, paper star cradled against mustard cardigan, yellow star clip visible · **`5.4s, 6.7s, 8.0s` (DEAD AIR):** small hand pulls back & **taps glass 3 slow distinct times**! | Glass reflection streaks; **crisp halftone shock rings + `KNOCK.` lettering** on each tap; **ZERO music / ambient bed!** | **Fixes doors-vs-glass contradiction!** All 3 knocks land **alone in pure dead silence** after narration finishes — maximum spine-tingle payoff! | Static snap-cut up! |
| **N1_23** | `pa-001`: *"Welcome back, Noah."* | `3.0s` | **Control Room Ceiling PA → Noah Reaction** | **2-Beat Cut / Inset:** Low-Angle PA Horn + **Noah Extreme Close-Up** | **Noah** (blood drained, red signal reflection across trembling irises, sweat bead, parted gasp) | Noah's eyes **snap sharply upward** toward the buzzing ceiling speaker; subtle breath hitch | PA horn emits **jagged crimson soundwave arcs + static crackle + low sub boom** | **Directly echoes Rule 3 (`ignore your name`)!** Visually pays off Noah's badge & Rook's secret connection! | Dark dim + wipe |
| **N1_24** | *(Silent tension — Vote Modal)* | `5.5s` | **Dimmed Control Room** | **Locked Graphic End Card** | *(blurred dimmed backdrop: CRT showing `CAM 4` vs red `00:00` toggle)* | — | Card snaps in cleanly: **`WHAT DO YOU DO?`** · **`A — CHECK THE CAMERA`** *(teal)* · **`B — SHUT DOWN & LEAVE`** *(red)* · **`FOLLOW FOR NIGHT 2`** pill pops at **`+1.5s`** | **High-converting 2nd-person dilemma**, explicitly tying **Option A → Rule 5** and **Option B → Rule 6**! | Loop / Hold |

---

## 5. Animation & Comic-Book Craft Rules (Enforced on Every Scene)

1. **Preserve Traditional Comic-Book Halftone Identity:**
   - Thick `#101116` ink outlines, printed Ben-Day dot shadow gradients, angular chiaroscuro pools, subtle paper grain, diagonal ink-gutter wipes, bold comic lettering (`CLANK!`, `KNOCK.`, `RUMBLE...`).
   - **Never** substitute glossy 3D realism, plastic skin, random floating glows, or neon cyberpunk accents.
2. **Animate On Purpose (Zero Noise, Zero Slideshow):**
   - Characters act on **twos (`12 fps`)** inside **`24 fps` smooth camera/light moves** — gives unmistakable hand-animated graphic-novel feel!
   - Every character beat gets **at least 2 intentional acting channels** (e.g., head turn + brow/eye shift, breathing + sleeve/hand gesture, leaning in + averting gaze).
   - **Never** recycle the same static front-facing pose across consecutive scenes.
3. **Document Rule (Strict!):**
   - Never leave viewers reading a static sheet/screen for >`5–6s`. Always **cut into the live world**, attach a compact diegetic tag, and **return to the character's reaction**.

---

## 6. Mandatory 8-Point Quality-Control Scorecard (Pre-Build Gate!)

Before generating assets or rendering frames, **every scene is evaluated against all 8 mandatory QC checks:**

- **Q1:** Represents the exact narration?
- **Q2:** Understandable on mute (visuals show the story alone)?
- **Q3:** Character doing something meaningful (if present)?
- **Q4:** Advances plot, world, suspense, or emotion?
- **Q5:** Logical visual continuity with previous scene?
- **Q6:** Camera angle/framing fits the beat?
- **Q7:** Visually distinct from neighboring shots?
- **Q8:** Animation genuinely adds value?

| Scene | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Gate Status | Note |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|---|
| N1_01 | ✅ | ✅ | ✅ | ✅ | — | ✅ | ✅ | ✅ | **PASS** | Add subtle tunnel headlight tease & `CLOSED 1998` tape! |
| N1_02 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Badge clipped to jacket (no floating UI popup). |
| N1_03 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Requires **`nar-003` retake** to introduce the brass key! |
| N1_04 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Clean authority close-up; keeps locked `rook-001.wav`. |
| N1_05 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Replaces empty tunnel hold; shows 1998 absence literally. |
| N1_06 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Replaces disconnected eye strips w/ lights-on test run! |
| N1_07 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Establishes control room props in one clean OTS. |
| N1_08 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Live Gate 4 rattle replaces static paper sheet! |
| N1_09 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Live corridor shadow + footsteps! |
| N1_10 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Live PA horn plants N1_23 climax! |
| N1_11 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Noah physically averting gaze from unlit train! |
| N1_12 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Hand hovering over `CAM 4` plants Vote Option A! |
| N1_13 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | `00:00` blip + power switch plants Vote Option B! |
| N1_14 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Needs Noah foreground hand + flashlight (no Rule 7 visual invented!). |
| N1_15 | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Crisp Ritual 1 flip-board! |
| N1_16 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Needs Noah's hand/sleeve closing padlock! |
| N1_17 | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Crisp Ritual 3 empty CRT grid. |
| N1_18 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Needs **pen hand + key `0` + clock** in top-down desk frame! |
| N1_19 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Needs **Noah jolting up** + stopped `12:16` + board! |
| N1_20 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | **Must add Noah's hand** slamming lever + red signal cut! |
| N1_21 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | **Must add empty driver's cab sub-cut!** |
| N1_22 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Requires **`nar-020` retake** (*doors don't open*)! |
| N1_23 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Payoff ties directly to N1_10 PA horn & Rule 3! |
| N1_24 | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | **PASS** | Clean 5.5s dilemma card tied directly to Rules 5 & 6! |

### Scenes Currently **NOT** Built Yet (Upgrade Delta vs Current `123.2s` Cut)
- **Can keep / lightly polish:** `N1_01`, `N1_03`, `N1_04`, `N1_07`, `N1_15`, `N1_17`, `N1_22`, `N1_23`, `N1_24` (9 scenes).
- **Need genuine new animated comic panels / rigged foreground actions:**
  - `N1_02` (clipped `NOAH VALE` jacket badge shot instead of floating popup card)
  - `N1_05` + `N1_06` (1998 abandoned bench/tape track shot + lights clicking on for test runs)
  - `N1_08` → `N1_13` (**6 full-frame live animated Rule scenes** replacing the tiny `450×280` mini-inserts on lined paper!)
  - `N1_14` (Noah's hand + flashlight hovering over Rule 7 scratch-out)
  - `N1_16` + `N1_18` + `N1_19` (Noah hand snapping padlock, top-down desk pen hand w/ key `0` & clock, Noah jolting up on `12:16 AM`)
  - `N1_20` (**Noah's arm/hand** slamming lever + cut to red signal lamp!)
  - `N1_21b` (**empty dark driver's cab** close-up sub-cut!)

---

## 7. Reusable Workflow Gate for Future Episodes (Nights 2–7)

1. **Draft script** → Run **Section 1 Narration QC** (check oral flow, zero contradictions, minimal exposition).
2. **Record / generate dialogue** → Lock exact per-line WAV durations (zero guessing!).
3. **Write full Storyboard** (all 13 fields + 6-point narration alignment per scene).
4. **Run Section 6 8-Point QC Table** → Fix/flag any scene scoring `< 8/8` **before** drawing/generating a single frame.
5. **Build / render `--qc` contact grids** → Visually inspect **every single shot** on a mobile-scale contact sheet (no overlaps, no static repeats, legible typography).
6. **Final parallel render + audio master (`-15 LUFS`, stereo, `afade`-before-`adelay`)** → Probe with `ffprobe`, measure silence-drop/SFX peaks, listen end-to-end.
