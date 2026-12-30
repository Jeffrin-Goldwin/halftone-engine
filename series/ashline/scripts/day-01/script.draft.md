# ASHLINE — Day 1 / 7: "Bearing 247" (Draft 1 — For Review)

- **Series:** *ASHLINE* (inspired by *Firewatch* — atmospheric serialized wilderness mystery/thriller)
- **Genre:** `rules-horror` · **Target Runtime:** `~90–96s` · **Reusable Sets:** `6` (≤ 7 limit)
- **Spoken Word Count:** `127` whitespace words (`~131` spoken with hyphenated numbers — dead center of the 125–155w benchmark!) · **Max Dead-Air Drop:** `3.8s`
- **Voices:** **2 only** — `narrator` (grounded, dry 2nd-person male) + `margo` (warm, smoky female radio voice → zero-static close mic on twist!)
- **Status:** **DRAFT — Awaiting user approval before locking (`script.lock.json`) or starting TTS/video.**

---

## Visual Direction & Color Script (From Your Reference Image)

Adapts your uploaded *Firewatch* sunset palette into our **2.5D Three.js Ben-Day halftone + 45° cross-hatch shader** (`engine/halftone-shader-v2.js`):

| Act / Time | Color Script | Key Halftone & Comic Craft |
|---|---|---|
| **Act 1 — Sunset Arrival (`7:42–8:02 PM`)** | Apricot sky `#FFD6A5` → Coral `#FF8A4C` → Vermilion `#E84D3D` → Crimson `#A82039` → Burgundy/Plum pines `#611131` / `#1F081E` | Silhouetted X-braced timber lookout tower foreground-right, sagging copper wire dipping across valley to distant Tower Two far left, wheeling inked birds (`24 fps`), **CMY title `ASHLINE`** snapping over the ridge. |
| **Act 2 — Dusk Ritual (`8:18–11:48 PM`)** | Vermilion fading to Deep Indigo `#141226` + `#3CE6F0` moonlit rims + `#FFD166` warm tower lamps | Rapid `onTwos` ritual cuts with inked ranger hands (shutters → topo map → lamp off → double-blink signal across the black valley). |
| **Act 3 — The Break (`2:14–2:15 AM`)** | Ember Orange `#FF6B2B` / Alert Red `#E63946` vs pitch-ink pine silhouettes | **5-frame coral posterized impact flash** (`#E8746D` + `#0E0F14` Ben-Day) + gutter-crossing CMY **`SNAP!`** as copper wire whips loose; **instant white-gutter split panel** comparing glowing `7:48 PM` Tower Two vs rusted **`CONDEMNED 1998`** ruin. |
| **Act 4 — Dead Air & Choice (`2:15–2:16 AM`)** | Cold cyan moonlight top + creeping orange smoke under floorboard seam | `3.8s` dead-air silence hold, subtle `onFours` floating ash/dust motes, iron trapdoor rattle + red signal flare tube (`1 / 1`) glinting on sill; **minimal 2-line HUD** (`DAY 1 / 7` + tabular clock). |

**Reusable 3D / 2.5D Sets (6 total):**
1. `valley_sunset_vista` (exterior parallax ridges, both towers, poles, catenary wire, birds — reused for dusk & night!)
2. `tower_interior_desk` (wooden window bay, yellow radio w/ live waveform, enamel mug, signal flare tube `1 / 1`, lantern)
3. `osborne_firefinder` (top-down/3Q brass rotating azimuth ring over topo map + pencil)
4. `tower_catwalk_wire` (exterior railing, pole insulator, swinging copper wire, ember forest below)
5. `trapdoor_stairs` (heavy timber floor hatch, iron bolt, steep X-braced stairs falling into dark pines)
6. `binoculars_split_panel` (instant white-gutter comic split: `7:48 PM` lit window vs `2:15 AM` `CONDEMNED 1998` ruin)

---

## Read-Through Script (Beat by Beat)

1. **`7:42 PM` · Hook Vista (`b01`, `narrator`)**
   > *"You took a seven-day fire watch to disappear. Nobody mentioned Tower Two."*
   - **Visual:** 3-layer hook! Exact *Firewatch* sunset 2.5D halftone vista — layered orange-to-burgundy ridges, X-braced tower right, catenary wire dipping to tiny warm-lit **Tower Two** far left, birds gliding across sky. Yellow callout (`SHOSHONE PINES`) + CMY title **`ASHLINE`** snaps over the ridge.
   - **SFX:** High mountain wind, distant crow caw, warm acoustic guitar/drone swell.

2. **`7:45 PM` · Margo Radio Intro (`b02`, `margo` — *warm analog radio filter*)**
   > *"Welcome to the ridge, rookie. Coffee's burnt, view's unbeatable."*
   - **Visual:** Tower interior desk bathed in sunset orange. **Yellow forestry radio** flickers with a live waveform beside a chipped enamel mug, coiled mic cord, and a **red signal flare tube (`1 / 1`)** resting on the windowsill (planted early!).
   - **SFX:** Analog squelch *kssht* → warm crackling voice → soft mug clink.

3. **`7:48 PM` · Rule 1 — The Fire Finder (`b03`, `narrator`)**
   > *"Two rules. Rule one: log every light on the ridge."*
   - **Visual:** Inked ranger sleeve & hand spins the brass **Osborne Fire Finder** azimuth ring over the topo map until crosshairs lock on distant **Tower Two (`247°`)**. Tiny warm window visible through glass beyond.
   - **SFX:** Crisp brass gear tick-tick-tick as ring rotates.

4. **`7:51 PM` · Rule 2 — The Trapdoor (`b04`, `narrator`)**
   > *"Rule two: once the sun drops, never open the trapdoor."*
   - **Visual:** Low angle on the timber floor **trapdoor** and steep X-braced stairs sinking into dark pines. Inked hand tests the heavy iron sliding bolt, locking it flush.
   - **SFX:** Heavy iron bolt *clack* + creaking timber gusts.

5. **`8:02 PM` · The Copper Line (`b05`, `narrator`)**
   > *"That single copper wire is your only backup phone if the radio dies."*
   - **Visual:** Exterior catwalk sweep tracking the **sagging copper wire** from your railing pole across the crimson pine valley to Tower Two's tiny glowing cabin.
   - **SFX:** Low metallic wind hum vibrating the taut wire.

6. **`8:18 PM` · Dusk Ritual Montage (`b06`, `narrator`)**
   > *"Shutters down. Log the bearing. Two-four-seven. Kill the lamp."*
   - **Visual:** Crisp 3-cut `onTwos` ritual (`~1.1s` each): (1) inked hand cranks wooden shutter bar down; (2) pencil logs **`247° — LIT`** onto topo sheet; (3) thumb flips desk lantern switch off — **color-script flips** vermilion → deep indigo night + `#3CE6F0` moonlight rims!
   - **SFX:** Shutter ratchet, crisp pencil scratch, metallic lantern *click*.

7. **`11:48 PM` · Human Bond Signal (`b07`, `margo` — *warm distant radio*)**
   > *"Night, rookie. See you at sunrise."*
   - **Visual:** Night tower glass: far across the black valley, **Tower Two's tiny warm lamp blinks twice**. Your gloved hand clicks your flashlight twice back.
   - **SFX:** Soft distant radio click, crickets + low pine wind.

8. **`2:14 AM` · The Break & Wire Snap (`b08`, `narrator`)**
   > *"Two fourteen a.m. Something sparks. The copper wire whips loose."*
   - **Visual:** **Music bed drops dead.** Clock snaps crimson **`2:14 AM`**. Orange ember glare flares in the trees below your ridge — then **5-frame coral posterized impact flash** (`#E8746D` + `#0E0F14` Ben-Day) as the copper wire outside your balcony **whips back**, stamped with gutter-crossing CMY **`SNAP!`**!
   - **SFX:** Electrical spark *pop* → sharp metallic whip-crack *TWANG!*

9. **`2:14 AM` · Clean Cut Proof (`b09`, `narrator`)**
   > *"You pull the dead end in. Not burned. Cut clean through."*
   - **Visual:** Dark catwalk macro lit by leaping orange embers below: inked gloved hand reels in the swinging copper cable end — **razor-flat diagonal snip, bright gleaming copper** (not frayed, not charred!). Tiny HUD flicker: landline dead.
   - **SFX:** Cable rattling against wood railing + rising distant fire crackle.

10. **`2:15 AM` · White-Gutter Split Reveal (`b10`, `narrator`)**
    > *"You lift the binoculars. Bearing two-four-seven. Tower Two isn't lit."*
    - **Visual:** Hands lift black **binoculars** → **instant white-gutter split panel!** Top panel: warm glowing `7:48 PM` Tower Two memory. Bottom panel: live `2:15 AM` ember-lit ruin — **rotted timber, boards nailed over broken glass, collapsed roof**, weathered sign catching light: **`CONDEMNED 1998`**.
    - **SFX:** Dry breath inhale + hollow low sub-bass thump on gutter snap.

11. **`2:15 AM` · Dead Air (`b11`, `silence` — `3.8s`)**
    - **Visual:** Wind stills. Slow hold over the dark tower floor — orange woodsmoke wisps curling under the shutter seam, dust motes stepping `onFours` above the **closed iron trapdoor**. Then **ONE sharp metallic `CLANG.`** vibrates straight up the steel/timber stair rail!
    - **SFX:** Pure dead silence (`≤ -55 dB`) → creeping ember hiss → **ONE sharp stair-rung `CLANG.`**

12. **`2:15 AM` · Zero-Static Twist (`b12`, `margo` — *NO static, uncomfortably close!*)**
    > *"The pole's down and smoke's climbing, rookie. Drop the hatch."*
    - **Visual:** Same trapdoor frame — smoke glows orange under the glass sill; yellow radio grille pulses crimson with **zero static hiss** while **sound ripples vibrate the floorboards directly beneath your boots**. One sharp cough + **two muffled knocks** hammer the trapdoor from underneath!
    - **SFX:** Clean close-mic radio click (zero valley static!) → **cough + double knock under wood**.

13. **`2:16 AM` · Narrated Dilemma (`b13`, `narrator`)**
    > *"Her tower's been dead since ninety-eight. You have one flare left. And someone's coughing under your floor."*
    - **Visual:** Slow eerie pull-back across the shadowed room: glowing orange smoke rising along the glass, **red signal flare tube (`1 / 1`)** resting on the right sill, **locked iron trapdoor** trembling center-left. *(No static flash card!)*
    - **SFX:** Deep sub-bass tension swell + crackle of climbing fire + faint wheeze below.

14. **`2:16 AM` · Interactive Choice Modal (`b14`, `ui` — `4.9s`)**
    - Eyebrow: **`2:16 AM · WIRE CUT · TOWER TWO CONDEMNED`**
    - Question: **`WHAT DO YOU DO?`**
    - **`A · OPEN THE TRAPDOOR`** — **`COST · RULE 2 BROKEN`** *(Motive: someone's coughing in rising smoke — maybe a real hiker or ranger trapped under your stilts.)*
    - **`B · SEAL IT & POP FLARE`** — **`COST · FLARE: 0 / 1`** *(Motive: Tower Two died in 1998 and the wire was snipped clean — call help, expose your tower, leave her outside.)*
    - Footer: **`COMMENT A OR B · MOST COMMENTS DECIDE`**
    - Delayed yellow pill (`+1.5s`): **`FOLLOW FOR DAY 2`**

---

## Mutual Motive & Logic Audit

- **Why pick A (`OPEN THE TRAPDOOR`)?** You bonded with Margo all evening, smoke is rising beneath your stilts, and you literally hear **coughing + frantic knocks** right under the wood.
- **Why pick B (`SEAL IT & POP FLARE`)?** You **literally held the cleanly snipped wire** (proving her *"pole's down"* line is a lie!), and your binoculars just proved **Tower Two has been condemned since 1998**. Popping your **only flare** calls rescue — but leaves you defenseless in the dark and broadcasts your exact location.
- **Physics check:** Copper line = *backup landline* (`b05`), NOT the radio — so cutting it doesn't break radio logic, and no silly *"cutting a wire stops a fire"* excuse. The clean wire-cutter snip happens **at your own balcony pole**, so you can physically pull it in and inspect it without magical vision!
- **Next-episode hooks (Day 2):** Both choices permanently scar the HUD top-pill (`DAY 2 / 7 · RULE 2 BROKEN` vs `DAY 2 / 7 · FLARE 0 / 1`) and pay off immediately on Frame 1 of Day 2!
