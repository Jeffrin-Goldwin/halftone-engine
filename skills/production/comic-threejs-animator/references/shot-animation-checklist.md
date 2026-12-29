# Per-Shot Comic Animation Checklist

Run through this checklist for **every shot** before running the full parallel render:

## Grounding & Space
- [ ] Every standing character's `group.position.y` comes from a named `SURFACES.<name>` constant (no magic numbers).
- [ ] `PlaneGeometry` pivot is strictly at feet (`y = 0`) and cutout PNG alpha padding under soles is `<= 2px`.
- [ ] Contact shadow disc is visible, centered under XZ pivot, and coplanar at `surfaceY + 0.015`.
- [ ] No character or prop clips through walls, pillars, desks, railings, or another actor.
- [ ] Held props are attached to hand sockets or physically gripped by an inked hand & sleeve.

## Framing & `9:16` Safe Zones
- [ ] Subject's head, eyes, and hero prop fit comfortably inside frame at `start`, `mid`, and `end` of the shot.
- [ ] No character face or key diegetic sign is covered by `#hud`, `#rules-card`, `#speaker-tag`, or `#caption-bar`.
- [ ] Captions sit at `top: 1205–1212px` using `#caption-bar > span` (no nested boxes on `.hl`/`.red`).
- [ ] Status text over CRT static, rain, or dense halftone dots has a solid dark pill backdrop.

## Comic Acting & Motion
- [ ] Character motion uses `onTwos(t)` (`12 fps` stepped) inside smooth `24 fps` camera motion.
- [ ] Shot has visible life between `t` and `t + 0.25s` (camera push, breathing, blink, rain, waveform, flicker — no accidental frozen frames).
- [ ] Portraits show proper neck, collar flaps, squared shoulders, and consistent head scale.
- [ ] Narrated action verbs have matching visual agency; anomalies show literal visual proof.
- [ ] Mystery clues that should stay obscured are NOT spoiled visually.
- [ ] No static lined-paper / UI hold longer than ~4–5s unless justified as a payoff reveal.
- [ ] No future-reveal assets peek into frame early.

## Transitions & FX
- [ ] Impact flashes last only 2–4 frames (`0.08–0.16s`) using posterized coral/yellow Ben-Day dots (never raw solid red).
- [ ] Scene cuts use clean diagonal ink-gutter wipes or motivated cuts — no unintentional blank/black flash frames.
- [ ] `window.ComicQA.setFrameState(...)` reports `shotId`, `mode`, `camera`, `scene`, `forbiddenVisibleIds`, and `motionDigest`.
