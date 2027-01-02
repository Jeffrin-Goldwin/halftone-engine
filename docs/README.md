# Halftone Engine — Documentation & Session Handoff

> **Start here in a new chat session.** This folder powers **Halftone Studio** (`9:16`, `1080×1920`, `24 fps` serialized 2.5D comic-book Shorts across **all series** — e.g., *ASHLINE*, *The Bellview*, *Platform Zero*, and future shows). Every pipeline rule, shader recipe, QA gate, audio fix, and benchmark lives here so new episodes pass QA on Round 1.

## Quick Read Order (for a new session)

1. **[comic-video-production-playbook.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/comic-video-production-playbook.md)** — **START HERE for any new project!** Series-agnostic 7-stage pipeline, verbatim subtitle chunking, TTS & FFmpeg mastering rules (`afade`-before-`adelay`, `aecho` gain compensation, per-line parity), 4-critic QA gate, and copy-paste episode checklist.
2. **[comic-animation-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/comic-animation-guide.md)** — Canonical 2.5D Three.js r147 + Canvas2D contract (`SURFACES`, feet-at-`y=0` pivots, contact shadows, `onTwos`/`onThrees` cadence, minimal 2-line HUD, `window.ComicQA`, and **First-Pass Canvas2D Anti-Bug Checklist**).
3. **[style-and-fx-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/style-and-fx-guide.md)** — Locked 2.5D Ben-Day halftone art direction, CSS/GLSL recipes, and interactive serialized UI kit.
4. **[choice-and-stakes-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/choice-and-stakes-guide.md)** — 6 pillars & Mutual Motive Test for high-weight interactive A/B endings (grounded in 21-reel audience data).
5. **[script-style-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/script-style-guide.md)** — Word budget, sparse voice density, oral rhythm, and multi-genre matrix.
6. **[session-handoff.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/session-handoff.md)** — Exact current repo state, latest rendered masters, and next steps.
7. **[decisions-and-learnings.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/halftone-engine/docs/decisions-and-learnings.md)** — Chronological log of what worked, what broke, audio/visual fixes, and render benchmarks.

## One-Paragraph TL;DR

**Halftone Engine** builds **vertical `9:16` (`1080×1920`, `24 fps`) serialized 2.5D comic-book Shorts** — combining **3D Three.js r147 Ben-Day halftone environments** with **2D articulated Canvas2D characters/panels**, **stepped `12 fps` ("on-twos")** acting inside smooth `24 fps` camera motion, **verbatim silence-synced subtitles**, **per-line Qwen3-TTS / ElevenLabs voices** mastered to **`-15 LUFS / -1.5 TP`**, and **5 parallel read-only critics** (`Spatial & Art`, `Blind Zero-Hint Alignment`, `Audio & Continuity`, `Dialogue & Voice Performance`, `Cold-Scroller Critic`) re-run until **all 5 return `PASS`**. Video renders offline via **parallel Node 24 CDP + headless Chrome + FFmpeg** (`8` workers ≈ `6–11 fps`).

## Copy-Paste Opener for Your Next Chat

```text
Read AGENTS.md, docs/README.md, docs/comic-video-production-playbook.md,
docs/comic-animation-guide.md, docs/session-handoff.md, and
docs/decisions-and-learnings.md. Follow the generalized 7-stage pipeline,
verbatim captionChunks rule, Canvas2D anti-bug checklist, and 5-critic QA gate
(re-run ALL 5 including Cold-Scroller Critic until all give PASS).
Let's build [series / episode].
```
