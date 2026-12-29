# PLATFORM ZERO — AI VIDEO PRODUCTION BIBLE

**Format:** 7-part vertical short-form series  
**Primary platforms:** Instagram Reels and YouTube Shorts  
**Genre:** Supernatural mystery / atmospheric horror  
**Visual identity:** Original comic-book halftone animation  
**Working runtime:** 65–90 seconds per episode  
**Aspect ratio:** 9:16 vertical

## Package contents

- `01_STORY_BIBLE.md` — premise, lore, timeline, rules and narrative arc.
- `02_VISUAL_STYLE_GUIDE.md` — the visual language and consistency rules.
- `03_CONTINUITY_AND_PROPS.md` — recurring objects, facts and continuity locks.
- `04_AUDIENCE_VOTING_AND_BRANCHES.md` — how viewer choices influence the story.
- `05_AI_VIDEO_WORKFLOW.md` — recommended production workflow.
- `characters/` — one reference sheet per principal character.
- `environments/` — location descriptions for repeatable generation.
- `episodes/` — seven scripts, each with narration, dialogue, shot prompts, sound and vote.
- `prompts/` — reusable master prompts and prompt templates.

## Important production rule

Treat this package as the source of truth. Do not allow a video model to redesign characters, costumes, station architecture, props or the visual style between shots. Generate character and environment reference images first, then reuse those references wherever the tool supports image references, character references or seed locking.

## Story-spoiler warning

The story bible and character files contain the complete seven-episode mystery and ending. Keep these private if you plan to reveal the series episode by episode.

## Suggested generation order

1. Read the story bible and visual style guide.
2. Generate approved character reference images.
3. Generate approved environment reference images.
4. Generate recurring prop references.
5. Generate episode shots individually, using the relevant reference images.
6. Assemble narration, dialogue, sound and captions in an editor.
7. Check continuity against `03_CONTINUITY_AND_PROPS.md`.

## Canonical draft

The seven scripts represent the **default/canonical story path**. Each episode ends with a vote. The next episode includes a modular opening note so the creator can adapt a small detail to the winning choice without breaking the main mystery. See the voting guide.


## Three.js-specific production route

This project is designed to be rendered with Three.js as a hybrid 2.5D animation:
- AI or hand-created artwork supplies character sprites, textures and selected illustrated assets.
- Three.js builds reusable environments, props, camera moves, lighting and animation.
- A deterministic frame timeline renders shots as image sequences.
- FFmpeg assembles shots and audio into vertical videos.

Read these additional files:
- `06_THREEJS_PRODUCTION_WORKFLOW.md`
- `07_THREEJS_VISUAL_IMPLEMENTATION.md`
- `08_SHOT_MANIFEST_AND_TIMELINE.md`
- `09_RENDERING_AND_FFMPEG.md`
- `10_NIGHT_1_THREEJS_BUILD_PLAN.md`

Start with the Night 1 proof of concept before building the entire series.
