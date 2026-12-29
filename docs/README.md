# Synergy City — Documentation & Session Handoff

> **Start here in a new chat session.** This folder captures every decision, technical finding, visual-style discovery, bug fix, benchmark, and asset path across our production sprints — now featuring the **approved OddStories Night 1 2.5D Comic Three.js tone** ([oddstories-night1-25d.mp4](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/oddstories-night1-25d/oddstories-night1-25d.mp4)).

## Quick Read Order (for a new session)

1. **[comic-video-production-playbook.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/comic-video-production-playbook.md)** — **START HERE for any new project!** Cross-project 7-stage pipeline, living comic-book rules, Qwen3-TTS & FFmpeg `afade`-before-`adelay` mastering rules, 5-mode Alignment Checker guide, parallel Chrome RAM tips, and copy-paste episode checklist.
2. **[session-handoff.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/session-handoff.md)** — Exact current state of the repo (now including *Platform Zero* Night 1 **v3.1** + Qwen3-TTS + Alignment Checker), every rendered file, machine/render specs, and next steps.
3. **[comic-animation-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/comic-animation-guide.md)** — Canonical 2.5D Three.js r147 animation contract (`SURFACES`, feet-at-`y=0` pivots, contact shadows, `onTwos`, safe zones, `window.ComicQA` hook).
4. **[choice-and-stakes-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/choice-and-stakes-guide.md)** — 5 pillars of high-weight interactive choices, *Odd Hour Tales* baseline analysis, and before/after rewrites for *Platform Zero*.
5. **[style-and-fx-guide.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/style-and-fx-guide.md)** — The **locked winning 2.5D hybrid art direction** + exact CSS/GLSL recipes for comic-book FX, procedural 2D standees, and the **OddStories interactive serialized UI kit** (persistent HUD, Rules card, logbook, live radio dial, binary choice modal, delayed follow pill).
6. **[decisions-and-learnings.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/docs/decisions-and-learnings.md)** — Everything we tried, what worked, what broke, cost/API findings, **OddStories reverse-engineering**, **8-worker parallel Chrome rendering (~3.2× speedup!)**, and why our local 2.5D Three.js pipeline won.

## One-Paragraph TL;DR

We are building **vertical `9:16` (`1080×1920`, `24 fps`) serialized 2.5D comic-book videos** — combining **3D Three.js Ben-Day halftone environments** with **2D comic characters** (either cutout PNG standees via border flood-fill **or** procedural high-res Canvas2D ink/halftone standees with instant pose swaps), **stepped `12 fps` ("on-twos")** character animation, `24 fps` parallax camera moves, **Spider-Verse comic FX** (yellow callout bars, CMY-split titles, 2–4f coral/burst impact flashes, `#000000` badge/modal slams), and **Odd Hour Tales' serialized interactive storytelling engine** (persistent game HUD, numbered rulebook + Chekhov's Rule 5, muscle-memory ritual → twist break, silence drops, binary comment-poll modal + delayed follow pill). Everything renders **100% offline & \$0** via **multi-worker parallel Node 24 CDP + headless Chrome + FFmpeg** (`8` workers = **`~11.1 fps`**, rendering a full **`96.2s` video in `3m 45s`**!).

## Copy-Paste Opener for Your Next Chat

```text
Read docs/README.md, docs/session-handoff.md, docs/style-and-fx-guide.md, and
docs/decisions-and-learnings.md. Follow the exact locked 2.5D comic tone and
parallel multi-worker renderer from Trial/oddstories-night1-25d/
(oddstories-night1-25d.mp4). Let's build [our next episode / Synergy City Shift 1/7].
```
