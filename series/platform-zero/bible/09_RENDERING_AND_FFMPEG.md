# RENDERING & FFMPEG DELIVERY

## Recommended output

- Frame size: 1080 × 1920.
- Aspect ratio: 9:16.
- Frame rate: 24 fps.
- Video: H.264 MP4.
- Pixel format: yuv420p for broad platform compatibility.
- Audio: AAC, 48 kHz.
- Keep a high-quality intermediate render before final compression.

## Frame sequence

For deterministic rendering, export numbered frames such as:

```text
renders/episode01/N1_S01/frame_000001.png
renders/episode01/N1_S01/frame_000002.png
renders/episode01/N1_S01/frame_000003.png
```

The renderer should expose a function such as `renderFrame(frameNumber)` that sets the complete scene state for that frame before drawing.

## Example FFmpeg commands

Encode one silent shot from PNG frames:

```bash
ffmpeg -framerate 24 \
  -i frame_%06d.png \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -crf 16 \
  shot.mp4
```

Concatenate rendered shots using a concat list:

```text
file 'shot_01.mp4'
file 'shot_02.mp4'
file 'shot_03.mp4'
```

```bash
ffmpeg -f concat -safe 0 -i shots.txt -c copy episode_silent.mp4
```

Add narration, music and sound effects in the final edit:

```bash
ffmpeg -i episode_silent.mp4 -i final_mix.wav \
  -c:v copy -c:a aac -b:a 192k \
  -shortest platform_zero_night_1.mp4
```

## Rendering notes

- Test that your browser/WebGL environment supports the required renderer and shader features.
- Wait for all textures, fonts and assets to load before capturing frames.
- Disable adaptive quality changes during final rendering.
- Use a fixed viewport and device scale factor.
- Avoid capturing while the browser is still compiling shaders.
- Keep a lower-resolution preview mode for iteration.
- Render a short test before committing to a full episode.
- If GPU/browser automation is unstable, render shot-by-shot and retry only failed frame ranges.

## Final quality check

Watch the entire episode on a phone-sized screen. Check captions, audio peaks, dark-scene visibility, visual continuity, frame pacing and the final vote card.
