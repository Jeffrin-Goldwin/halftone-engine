---
name: dialogue-voice-auditor
description: Audit written dialogue naturalness and actual TTS/recorded voice acting performance for Halftone Engine 2.5D comic shorts (Critic 4 in comic-qa-review). Use before spending TTS credits (checking anti-slogan phrasing, cover-the-names test, subtext, playable verbs, physical-state match, and oral rhythm) and after voice generation (listening directly to WAVs to score emotional curve, breath realism, uncanny-valley flatness, timbre continuity, and radio contrast).
---

# Dialogue & Voice Performance Auditor (Critic 4)

Catches **robotic/slogan writing BEFORE spending TTS credits** and **emotionless/uncanny audio performance BEFORE rendering video**. Grounded in `skills/scripting/sw-dialogue/SKILL.md` (McKee dialogue-as-action, Walter economy, Snyder cover-the-names test, subtext & playable verbs).

## Stage A — Pre-TTS Written Dialogue Gate (Zero Credits Spent!)

Audit every spoken line (`script.draft.json` / `script.lock.json`) **aloud** before invoking ElevenLabs, Gemini TTS, or Qwen3-TTS:

1. **Anti-Slogan / Real-Human Test:** Flag movie-poster greetings, bumper-sticker banter, or exposition nobody actually says (e.g., *"Welcome to the ridge, rookie. Coffee's burnt, view's unbeatable"*). Ask: *Would a tired 35-year-old actually speak those exact words on a radio at 7:45 PM?*
2. **Cover-the-Names Test:** Hide character names. Can a reader instantly tell `narrator` from `Margo` (or each cast member) by rhythm, sentence length, contractions, and vocabulary? Flag repeated forced catchphrases (`"rookie"` in panic!).
3. **Playable Action / Subtext Test:** Name the **playable verb** under every line (*teasing, apologizing, winding down, deflecting, pleading, warning*). Flag flat on-the-nose exposition with no human action underneath.
4. **Physical-State Continuity:** Line must match exact visual state in the scene (e.g., never say *"Drop the hatch!"* if the hatch is already bolted shut — say *"Please, open the hatch!"*).
5. **Oral Punctuation & Acting Cues:** Verify em-dashes, commas, ellipses, and natural contractions produce realistic breath phrasing in the target TTS engine.

## Stage B — Post-TTS Audio Performance Audit (Listen Directly!)

Always inspect every generated `.wav` with `read_file` (never judge audio by text or duration alone!):

1. **Emotional Arc Fidelity (`0–100`):** Does vocal pitch, pace, breath, and intensity actually match the beat's dramatic stakes?
   - Casual late-shift intro: warm, relaxed, tiny wry exhale (NOT chirpy commercial announcer!).
   - Goodnight bond: softer, slower, comforting human drop.
   - Crisis/wildfire plea: urgent, breathless, slight vocal shake/tightness (NOT calm GPS voice!).
2. **Naturalness / Uncanny-Valley Check:** Flag robotic flat endings, metallic `atempo` phase-vocoder grain, clipped consonants, unnatural mid-sentence pauses, or breathless speed spikes.
3. **Timbre & Identity Continuity:** Confirm all lines for the same character sound like **one real human actor** across Act 1 → Act 4.
4. **Diegetic Radio Contrast:** Confirm distant filtered radio (`highpass`/`lowpass` + light room/echo) clearly contrasts against intimate dry close-mic twist lines.

## Scoring & Hard Pass Gate

Return a compact markdown table:

`beatId | speaker | writtenScore/100 | perfScore/100 | playableVerb | severity (critical/major/minor/pass) | evidence | exact fix`

- **Pass bar:** Every spoken line scores **`>= 85/100`** on **both** `writtenScore` and `perfScore`, with **`0` critical/uncanny flags**.
- **Credit discipline:** On metered APIs (e.g., ElevenLabs 10k free credits/month), run **Stage A** completely clean **before** generating a single character! Generate **1 crisp directed pass** per line, then audition carefully — regenerate **only** failing lines.
