# ASHLINE — Day 3 / 7 Draft ("Two Voices")

**Branch continuity:** Follows **Day 2B → Option A (`TAKE THE NEW FLARE`, leading 2–0 on IG)** · HUD: `DAY 3 / 7 · FLARE: 1 / 1`  
**Target runtime:** `~56–60s` (`105` spoken words, `10` shots, `7.0s` A/B modal hold)  
**Status:** DRAFT — awaiting approval before `lock-script.mjs` and TTS generation.

---

## Why This Cut Fixes Everything We Found in Day 1 & Day 2 Diagnostics

1. **Cold-viewer hook at `0.00–2.05s`:** Opens on **bright high-contrast amber-apricot daylight** (zero dark red wall!) with zero Day 1/2 knowledge required:
   - `"This tower's been empty since ninety-eight. So why's there a fresh flare outside your glass?"`
   - Day 2 vote callback (`DAY 2 VOTE: A · TAKE FLARE | puuj_08 · xtojixx`) moves to **beat 2** as a sleek non-blocking top-right badge (`3.5s+`).
2. **Zero dead start & phone-audible tension bed:**
   - First SFX + voice + caption live by **`0.04–0.12s`**.
   - Uses [tension_bed_v2.mjs](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/series/ashline/audio_scripts/tension_bed_v2.mjs) (`180–900 Hz` pine wind, analog radio room hum, harmonic drone overtones at `165/220/330 Hz`).
   - Normal inter-shot gaps tightened to **`0.25–0.42s`** (only the single `2.20s` Rule 3 reveal drops to `<= -55 dB`!).
3. **Standard mobile color encoding:** Exports `yuv420p` + `bt709` (`color_range=tv`) instead of JPEG full-range `yuvj420p` / `bt470bg`.
4. **Pause/rewatch/share detail:** Subtle blurred figure reflection in the window corner during `b07a` (`CH 1`) + readable `1998` scratch inside the flare cap magnifier inset.
5. **Minimal ElevenLabs spend:** Only `2` short lines (`b07a` + `b07b` = **~84 chars total!**). Narrator handles `b01–b05` + `b08` on local Qwen3-TTS (`$0`).

---

## Beat Sheet

| Beat | Clock | Speaker | Line | Visual / Proof |
|---|---|---|---|---|
| `b01` | `6:21 AM` | Narrator | *"This tower's been empty since ninety-eight. So why's there a fresh flare outside your glass?"* | **Bright daylight** amber window bay, smoking red flare on rail, hand poised at latch. |
| `b02` | `6:22 AM` | Narrator | *"You slid the window open. Cap's still sealed, just warm ash. Scratched right under the rim: nineteen ninety-eight."* | Vote receipt badge (`puuj_08 · xtojixx`), gloved hand opens glass & reveals `1998` scratch macro inset. |
| `b03` | `7:08 AM` | Narrator | *"Daylight. You log last night's second flare, Rule one. Then you call Dispatch on channel one."* | Watch log entry (`2:18 AM - 2ND FLARE`, Rule 1 payoff), hand turns brass dial to `CH 1`. |
| `b04` | `7:11 AM` | Narrator | *"Heavy static. Dispatch says Tower Two burned in ninety-eight. And Margo on Tower Three? Hasn't keyed in since last night."* | Bright valley view (Tower Two 4 mi out, cut wire — NO intact wire!), `T3 · NO SIGNAL` readout. |
| `b05` | `11:44 AM` | Narrator | *"You check under the radio drawer. Carved into the pine: Rule three. Never answer the voice with no static."* | Hand pulls drawer out & tilts underside to reveal carved `RULE 3`. |
| `b06` | `11:45 AM` | *Silence (`2.2s`)* | *(dead air → dual chime)* | Both `CH 1` (amber crackly) & `CH 2` (clean red) snap on simultaneously. |
| `b07a` | `11:45 AM` | Margo (`CH 1`) | *"[panting] Tower One... don't touch channel two!"* | Jagged static waveform + subtle figure reflection in corner glass. |
| `b07b` | `11:45 AM` | Margo? (`CH 2`) | *"[whisper] Don't listen to her. Turn off the static."* | Smooth grain-free crimson sine wave, zero static, dry close-mic. |
| `b08` | `11:46 AM` | Narrator | *"Same voice. Two channels. One of them is lying."* | Gloved hand trembling between both mics. |
| `b09` | `11:46 AM` | UI (`7.0s`) | `A · ANSWER CH 1 (STATIC)` vs `B · ANSWER CH 2 (CLEAR)` | Mutual Motive Test PASS (`CH 2: DEAD` vs `RULE 3 BROKEN`). |

---

## Upload Metadata Pack (Zero Em Dashes!)

- **YouTube Title:** `Nobody Was Supposed to Be in Tower One. Then Both Radios Rang. #shorts`
- **YouTube Description:**
  ```text
  Nobody is supposed to be in Tower One. At sunrise, a sealed flare dusted in warm ash was sitting outside the glass, scratched 1998.

  ASHLINE, Day 3 of 7. Tower Two was condemned in 1998, and Tower Three's lookout hasn't keyed in since last night. Then Rule 3 turns up carved under the desk drawer: never answer the voice with no static. At 11:45 AM, both radios ring at once.

  Which channel are you answering? Comment A (CH 1, heavy static) or B (CH 2, crystal clear). Most comments decide Day 4.

  #Shorts #animation #horror #thriller #interactivestories #storytelling
  ```
- **YT Upload Checklist:** Video language = `English` (unlocks auto-subtitles), Title/Desc language = `English`, Tags filled, added to `ASHLINE | 7-Day Interactive Thriller` playlist, Related video = Day 2, post in peak slot (not late-night holiday).
- **Instagram Caption:**
  ```text
  Nobody is supposed to be in Tower One. So why did both radios ring with the same voice?

  ASHLINE, Day 3 of 7. Carved under the desk drawer is Rule 3: never answer the voice with no static. Channel 1 sounds panicked and far away. Channel 2 sounds crystal clear, right inside the room.

  A (answer CH 1, lose track of CH 2) or B (answer CH 2, break Rule 3). Most comments decide Day 4.

  #interactivestories #storytelling #animation #horror #thriller
  ```
- **IG Cover Check:** Bright amber-daylight `s01` flare window crop with all text strictly inside center `1080×1080` (`y=420..1500`) so zero headers clip in the `3:4` profile grid.
- **Pinned Comment Seed:** `If Margo hasn't keyed in since last night, who called you at 6:19 AM?`
