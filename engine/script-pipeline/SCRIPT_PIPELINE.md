# Reusable Script Pipeline & Script-to-Screen Lock

> **Golden Rule:** Never generate TTS audio or write Three.js animation code until **`script.lock.json`** is approved by the user and SHA-256 locked!

## The 5-Stage Script Gate

1. **Stage 1 — Brief:** Pick genre from `docs/script-style-guide.md` (`rules-horror`, `heist-logic`, `confined-thriller`, `workplace-comedy`), runtime target, reusable sets (`<= 7`), and core Episode 1 dilemma.
2. **Stage 2 — Draft (`script.draft.md` + `script.draft.json`):** Every spoken line, silence drop, SFX cue, HUD state, `must_see_visual`, `forbidden_reveals`, and ending choice cost lives in structured JSON (never loose prose notes!).
3. **Stage 3 — 3-Critic Read-Only Script QA (`TypeName: "research"`):**
   - **Critic A (Oral Flow & Hook):** Checks word count envelope, sentence rhythm, TTS safety, missing setups, 3-layer hook.
   - **Critic B (Logic, Mystery & Choice Weight):** Hunts physical/clock/rule contradictions, premature spoilers, and low-weight choices (`docs/choice-and-stakes-guide.md`).
   - **Critic C (Visualizability & Continuity):** Checks every line has concrete living-comic `must_see_visual` proof, hand/prop agency, and `<= 7` reusable sets (no static document walls).
4. **Stage 4 — Human Review & Lock:** User reads the polished draft (plain readable `.md`), tweaks any lines/twists they want, and approves. Run:
   ```powershell
   node Scripts/script-pipeline/lock-script.mjs --in "Scripts/episodes/<slug>/script.draft.json" --out "Scripts/episodes/<slug>/script.lock.json"
   ```
   This validates the schema, checks word-count/pacing envelopes, computes a **canonical SHA-256 `lockHash`**, and writes the immutable `script.lock.json`.
5. **Stage 5 — End-to-End Script-to-Screen Fidelity Verification:**
   After TTS + animation + render, run:
   ```powershell
   node Trial/shared/verify-script-fidelity.mjs --lock "Scripts/episodes/<slug>/script.lock.json" --manifest "<manifest.json>" --story-config "<story-config.js>" [--probe "<qa_probe_report.json>"]
   ```
   Verifies lock integrity, exact spoken text parity, timing & zero overlaps, shot/HUD/caption alignment, forbidden early reveals, ending choice parity, and emits a **Blind `must_see_visual` Checklist** so a read-only critic verifies the actual rendered frames strictly against what the locked script promised!

## Required Schema (`script.draft.json` / `script.lock.json`)

- Top-level: `slug`, `series`, `episode`, `genre`, `targetDurationSec`, `maxReusableSets`, `sets[]`, `characters[]`, `rules[]`, `beats[]`, `endingChoice`
- Per beat: `id`, `shotKind`, `speaker` (`narrator` | character | `silence` | `ui`), `text`, `ttsText` (optional phonetic TTS spelling), `emotion`, `pauseAfterSec`, `hud` (`{ nightLabel, clock, location, b1, b2, danger }`), `mustSeeVisual`, `handPropAgency` (bool or string), `forbiddenReveals[]`, `sfxCue`, `captionHtml`
- `endingChoice`: `{ ruleReminderEyebrow, ruleReminderCards[], question, optionA: { label, costBadge, hudScar }, optionB: { label, costBadge, hudScar }, footer, followPill }`
