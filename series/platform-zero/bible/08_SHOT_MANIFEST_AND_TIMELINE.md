# SHOT MANIFEST & TIMELINE SYSTEM

## Why use a manifest?

Keep episode content separate from Three.js implementation. The script describes what the viewer sees; the scene code describes how to render it. A shot manifest connects the two.

Every shot should define:
- Unique ID.
- Episode and shot number.
- Duration.
- Environment.
- Characters.
- Assets and props.
- Camera setup.
- Animation actions.
- Narration and dialogue cue references.
- Sound and edit notes.

## Example TypeScript data model

```ts
export type ShotDefinition = {
  id: string;
  durationSeconds: number;
  environment: string;
  characters: string[];
  props: string[];
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
  };
  actions: Array<{
    target: string;
    property: string;
    from: number;
    to: number;
    start: number;
    end: number;
    easing?: "linear" | "smooth" | "easeIn" | "easeOut";
  }>;
  audioCues: string[];
};
```

## Example Night 1 manifest

This is a planning example. Exact coordinates depend on your scene scale.

```ts
export const night1Shots = [
  {
    id: "N1_S01_ESTABLISH_STATION",
    durationSeconds: 5,
    environment: "meridianStation",
    characters: ["noah"],
    props: ["flashlight"],
    camera: {
      position: [0, 3.2, 10],
      target: [0, 1.5, 0],
      fov: 34
    },
    actions: [
      {
        target: "camera",
        property: "z",
        from: 10,
        to: 8.8,
        start: 0,
        end: 5,
        easing: "smooth"
      }
    ],
    audioCues: ["station_ambience", "fluorescent_buzz"]
  },
  {
    id: "N1_S02_KEY_HANDOFF",
    durationSeconds: 5,
    environment: "stationEntrance",
    characters: ["noah", "rook"],
    props: ["brassKey"],
    camera: {
      position: [0, 1.8, 4],
      target: [0, 1.5, 0],
      fov: 42
    },
    actions: [],
    audioCues: ["key_clink", "music_drop"]
  }
] satisfies ShotDefinition[];
```

## Timeline rules

- Shot time always starts at zero.
- Each animation is evaluated from absolute shot time.
- Use a fixed frame rate, preferably 24 fps for this visual style.
- Frame number is the source of truth: `time = frame / fps`.
- Use deterministic easing functions.
- Keep camera movement smooth and restrained.
- Avoid changing shot duration after narration has been timed unless the audio edit is updated too.

## Easing guidance

- `linear`: mechanical movement, train movement, signal pulses.
- `smooth`: camera push-ins and gentle reveals.
- `easeIn`: a slow start that accelerates, e.g. door opening.
- `easeOut`: a fast start that settles, e.g. a camera arriving at a final composition.

## Scene state reset

Before rendering each shot:
1. Reset environment to its canonical state.
2. Reset all character transforms and expressions.
3. Reset prop visibility and positions.
4. Set lights and effects.
5. Set camera.
6. Evaluate frame zero.
7. Render the requested frame.

Never depend on the previous shot's final scene state.
