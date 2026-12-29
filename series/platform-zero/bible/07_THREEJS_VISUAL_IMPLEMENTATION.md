# THREE.JS VISUAL IMPLEMENTATION GUIDE

## Goal

Recreate the approved comic-book halftone style in a controllable Three.js scene. The intended look is graphic, printed, layered and atmospheric. Do not chase photorealism.

## Recommended rendering approach

Use a hybrid of:
- Low-complexity 3D geometry for station architecture, train, rails, furniture and props.
- Transparent 2D character sprites or layered cut-outs for expressive character performance.
- Illustrated texture maps for walls, signage, posters and selected surfaces.
- A restrained post-processing stack for halftone texture, grain, contrast and vignette.

This is easier to art-direct and more consistent than attempting fully realistic 3D characters.

## Halftone look

A convincing halftone style usually needs more than a dot overlay. Combine:
1. Strong value separation: clear light, mid-tone and shadow regions.
2. Thick outlines: use authored line art, edge detection or geometry outlines selectively.
3. Halftone dots: apply a screen-space or material-space dot pattern to shadow/mid-tone regions.
4. Paper grain: subtle, low-contrast texture.
5. Limited palette: remap colours toward navy, cold blue, dirty cream and emergency red.
6. Graphic shadow shapes: use deliberate hard-edged shadows and illustrated overlays.

## Halftone implementation options

### Option A — Screen-space shader
Render the scene to a texture, then apply a full-screen shader that:
- Converts pixels to luminance.
- Quantises tone into a few bands.
- Uses a repeating dot pattern whose size is stable in screen space.
- Mixes dot coverage with the original palette.
- Adds very subtle paper grain.

Advantages: one consistent print texture across the entire frame.  
Risks: can make faces and fine props muddy. Add a mask or reduce dot strength for key faces.

### Option B — Material-space halftone
Use a custom material/shader for selected surfaces. The dot pattern follows the object's UVs.

Advantages: dots stay attached to surfaces.  
Risks: pattern scale may vary between objects and UV layouts.

### Option C — Authored halftone textures
Create wall, floor, shadow and character textures with halftone dots already included.

Advantages: strong art direction and predictable look.  
Risks: less flexible when lighting or camera angles change.

**Recommendation:** Start with authored textures plus a subtle screen-space pass. Add custom shaders only after the proof of concept is working.

## Outline strategy

Possible methods:
- Draw black contour lines directly into character artwork.
- Use separate outline meshes for simple geometry.
- Use a post-process edge pass based on depth and normal differences.
- Use black silhouette layers behind sprites.

Avoid outlining every tiny edge. Strong outer contours and selected internal lines look more like a printed comic.

## Palette remapping

Keep the palette controlled:
- Deep shadow: ink black / midnight navy.
- Cool mid-tone: cold blue / slate.
- Lit concrete: dirty cream / desaturated grey.
- Warm practical light: muted amber.
- Danger accent: emergency red.

Do not let automatic colour grading turn the station into saturated neon.

## Lighting and fog

- Use local fog or layered transparent planes to soften deep tunnels.
- Keep fog subtle; it should not obscure silhouettes.
- Use emissive materials for signal lamps and CRT screens.
- Use flicker sparingly and deliberately.
- Keep the train windows dark until a reveal calls for visible passengers.

## Depth and 2.5D staging

Build each shot in clear layers:
- Foreground: pillar edge, railing, door frame, cables.
- Midground: Noah, desk, train doors or prop.
- Background: platform, tunnel, wall and lights.

Move the camera slowly through these layers to create parallax. This creates motion without requiring complex character animation.

## Performance and render quality

- Use instancing for repeated pillars, tiles, bolts and lights.
- Reuse geometry and materials.
- Use texture atlases for small props where practical.
- Keep transparent layers sorted carefully.
- Avoid expensive real-time shadows on every object.
- Bake or fake shadows for static architecture.
- Render at final resolution only after a lower-resolution preview is approved.

## Style acceptance checklist

- Does the frame read as a comic-book illustration at phone size?
- Are the halftone dots visible but not overwhelming?
- Are silhouettes readable against the background?
- Is red reserved for story-important events?
- Do character faces remain clear?
- Does the frame avoid glossy plastic 3D?
- Does the lighting preserve the established atmosphere?
