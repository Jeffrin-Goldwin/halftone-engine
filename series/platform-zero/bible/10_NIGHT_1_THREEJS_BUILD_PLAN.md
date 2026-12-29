# NIGHT 1 — THREE.JS BUILD PLAN

## Goal

Build the first 10–15 seconds as a reusable proof of concept before implementing the complete Night 1 script.

## Proof-of-concept sequence

### Shot A — Empty station (0–4 sec)
- Construct the platform, pillars, tiled wall, tracks and tunnel.
- Place Noah at the midground, holding the flashlight.
- Use a slow camera push.
- Animate one fluorescent light with a subtle intensity flicker.
- Audio later: low station rumble and fluorescent buzz.

### Shot B — Key handoff (4–8 sec)
- Reuse the station entrance environment.
- Place Rook and Noah in a medium two-shot.
- Animate Rook's hand and the brass key, or use a cut-in sprite/prop animation.
- Use a close-up insert of the key.
- Dialogue later: "Whatever happens tonight, do not let the seventh train stop."

### Shot C — Train reveal (8–15 sec)
- Reuse the platform environment.
- Train begins hidden in the tunnel.
- Animate the train moving slowly into the station.
- Add headlight glow and a subtle red signal reflection.
- Stop the train exactly at its anchor point.
- End on a locked symmetrical composition.

## Assets to create first

### Characters
- Noah neutral three-quarter sprite.
- Noah concerned expression.
- Rook neutral three-quarter sprite.
- Rook serious expression.
- Optional hand/arm cut-outs for the key handoff.

### Environment
- Meridian platform base textures.
- Pillars and ceiling fixtures.
- Track and tunnel.
- Control-room window or station entrance if used for handoff.
- Train exterior.

### Props
- Brass key.
- Flashlight.
- Red signal lamp.

## Build order

1. Set up Vite + TypeScript + Three.js.
2. Configure vertical renderer and fixed camera.
3. Build station blockout using simple geometry.
4. Add materials and palette.
5. Add halftone/print treatment.
6. Import Noah and Rook artwork as sprites or layered planes.
7. Add train and animate its movement.
8. Add deterministic timeline controls.
9. Render a frame sequence.
10. Review and adjust the art direction.

## Definition of done

The proof of concept is approved when:
- The output is vertical 9:16.
- The station layout feels consistent with the environment bible.
- Noah and Rook remain visually consistent with their references.
- The comic-book halftone treatment is clearly visible.
- The train movement is smooth and repeatable.
- Re-rendering the same frame produces the same image.
- The sequence can be exported and assembled with FFmpeg.
