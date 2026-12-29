# THREE.JS PRODUCTION WORKFLOW

## The production model

Three.js is the scene construction, animation and rendering engine. It does not automatically create character artwork or story assets. Build a hybrid pipeline:

1. Use AI image generation or illustration tools to create approved character art, props, texture sheets and selected background artwork.
2. Prepare those assets as transparent PNG/WebP sprites, texture maps or layered planes.
3. Use Three.js to build the station, train, lighting, camera, depth layers and animation.
4. Render each shot deterministically at a fixed frame rate.
5. Assemble the rendered shots, narration, dialogue, sound effects, music and captions with FFmpeg or a video editor.

The visual target is **2.5D comic-book animation**, not a fully realistic 3D game environment. Use simple geometry and layered illustrated assets to preserve the graphic-novel look.

## Recommended stack

- Three.js
- TypeScript
- Vite
- WebGLRenderer
- Optional: `EffectComposer` and post-processing passes from `three/addons`
- Node.js for build and render orchestration
- Playwright or Puppeteer to automate a browser render session
- FFmpeg to assemble image sequences and audio

Keep the renderer and scene logic independent from the editing/audio pipeline.

## Recommended project layout

```text
platform-zero/
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   │   ├── noah/
│   │   │   ├── june/
│   │   │   ├── iris/
│   │   │   └── rook/
│   │   ├── environments/
│   │   ├── props/
│   │   ├── textures/
│   │   └── audio/
│   └── fonts/
├── src/
│   ├── core/
│   │   ├── createRenderer.ts
│   │   ├── timeline.ts
│   │   ├── assetRegistry.ts
│   │   └── shotTypes.ts
│   ├── style/
│   │   ├── halftoneMaterial.ts
│   │   └── postProcessing.ts
│   ├── characters/
│   │   ├── Noah.ts
│   │   ├── June.ts
│   │   ├── Iris.ts
│   │   └── Rook.ts
│   ├── environments/
│   │   ├── MeridianStation.ts
│   │   ├── ControlRoom.ts
│   │   └── PlatformZero.ts
│   ├── props/
│   ├── shots/
│   │   ├── episode01/
│   │   └── shared/
│   ├── episodes/
│   │   ├── episode01.ts
│   │   └── episode02.ts
│   └── main.ts
├── scripts/
│   ├── render-episode.ts
│   └── encode-video.sh
├── renders/
│   ├── episode01/
│   └── final/
├── index.html
├── package.json
└── vite.config.ts
```

## Scene construction strategy

Use a small number of reusable environment modules:
- `MeridianStation`: platform, tracks, pillars, ceiling, lights and signage.
- `ControlRoom`: desk, CRT monitors, window, clock, paper and telephone.
- `PlatformZero`: hidden platform variation and signal core.
- `OldTrain`: exterior and interior modules.

Each environment should expose stable anchor points. Example: `controlRoom.desk`, `controlRoom.window`, `platform.trainStop`, `platform.cameraPosition`. Shot code should position the camera and actors relative to these anchors rather than hard-coded coordinates scattered throughout the project.

## Character strategy

For this series, start with illustrated 2D character planes or layered cut-outs rather than complex rigged 3D humans.

Recommended progression:
1. Single transparent character sprite for distant/wide shots.
2. Separate head, torso, upper arms and forearms for simple puppet animation.
3. Multiple face/expression sprites for close-ups.
4. Optional 2D skeletal rig or 3D model only if a shot needs substantial movement.

Create each character at a consistent canvas size and pivot point. Keep transparent padding consistent so sprite swaps do not cause the character to jump.

For each character, prepare:
- Neutral front or three-quarter pose.
- Side or profile pose.
- Close-up neutral face.
- Fear / suspicion / recognition / determination expressions as required.
- Mouth-open and mouth-closed variants if dialogue lip-sync is needed.

Do not use a new AI-generated face for every shot. Treat approved art as a reusable production asset.

## Camera and composition

- Render at 1080 × 1920 for final vertical delivery.
- Use a perspective camera for layered depth, or an orthographic camera for graphic flatness.
- Keep faces and important props within the central safe area.
- Leave caption space near the top or bottom.
- Use foreground pillars, door frames and glass edges to create depth.
- Prefer slow dolly/push moves, pans and locked compositions.
- Avoid random camera shake and excessive zooming.

For a 9:16 perspective camera, use a vertical field of view and tune camera distance to keep the subject's silhouette readable. Do not simply crop a 16:9 composition.

## Lighting

Use lighting as a storytelling tool:
- Cold blue/white station ambience.
- Muted green-blue CRT glow in the control room.
- Dirty amber desk lamp.
- Emergency red only for Platform Zero activation.
- Train interior warm light, initially weak and obscured.
- Deep navy shadows with readable silhouettes.

Use a limited number of lights. For illustrated assets, fake lighting with tinted planes, gradients and layered shadow shapes where real-time lighting would damage the artwork.

## Deterministic animation

Never base a rendered episode on uncontrolled real-time elapsed time. Every animation must be a function of absolute episode time or frame number.

Good:
- `updateAtTime(shotTimeSeconds)`
- `updateAtFrame(frameNumber)`

Avoid:
- Animation that depends only on `requestAnimationFrame` delta accumulation.
- Random values generated during every frame.
- Physics simulations that vary with machine performance.
- Unseeded particle systems.

If randomness is needed, seed it and keep the seed fixed per shot.

## Rendering strategy

Render each shot to an image sequence at a fixed frame rate (e.g. 24 fps). A browser automation script can:
1. Open the Three.js render page.
2. Load a specific episode/shot configuration.
3. Set the scene to an exact frame.
4. Wait for textures and fonts to finish loading.
5. Capture a PNG.
6. Repeat for all frames.

Then use FFmpeg to encode the sequence. Render shots separately so a failed shot can be rerendered without rendering the entire episode.

## Audio and final edit

Keep audio out of the Three.js scene unless there is a specific reason to preview synchronisation. Add final narration, dialogue, sound effects, music, subtitles and exact typography in post-production.

Use the shot timing sheet as the master timeline. Export a clean image sequence or silent video, then synchronise audio in the edit.

## First milestone

Do not build all seven episodes at once. Build a 10–15 second proof of concept containing:
1. Empty station establishing shot.
2. Noah holding the brass key.
3. Fluorescent flicker.
4. Train headlights emerging from the tunnel.
5. Three knocks on the train window.

If this proof of concept looks right, reuse its environment, camera, materials and animation systems for the remaining episodes.
