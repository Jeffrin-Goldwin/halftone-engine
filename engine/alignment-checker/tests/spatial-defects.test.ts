// Tests for additive spatial/rendering visual defect types (non-breaking with Phase 1/2/v3.1 suites).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  validateVisualInspectionResult,
  VISUAL_DEFECT_TYPES,
  type VisualInspectionResult,
  type StoryboardScene,
} from '../src/schemas.ts';
import { deriveSceneScore } from '../src/scoring-engine.ts';
import { selectRegenerationLevel } from '../src/regeneration-controller.ts';
import { createMemoryCacheStore } from '../src/hash-cache.ts';
import { analyzeNarrationManifest } from '../src/narration-analyzer.ts';
import { validateStoryboard } from '../src/storyboard-validator.ts';

test('VISUAL_DEFECT_TYPES includes spatial/animation QA defect codes', () => {
  for (const code of [
    'floating_character',
    'sinking_character',
    'prop_clipping',
    'out_of_frame_crop',
    'hud_or_caption_overlap',
    'proportion_distortion',
    'premature_reveal',
    'frozen_frame',
  ] as const) {
    assert.ok(VISUAL_DEFECT_TYPES.includes(code), `Missing defect type: ${code}`);
  }
});

test('critical floating_character defect validates and forces Rejected override', async () => {
  const inspection: VisualInspectionResult = {
    sceneId: 'TEST_S01',
    framePaths: ['qc/qa_shots/s01_mid.jpg'],
    providerId: 'qa-probe',
    modelConfidence: 1,
    threeWay: {
      narrationVsStoryboard: { aligned: true, score: 95, notes: 'ok' },
      storyboardVsVisual: { aligned: false, score: 45, notes: 'floating' },
      narrationVsVisual: { aligned: true, score: 90, notes: 'ok' },
    },
    defects: [
      {
        id: 'sp-001',
        type: 'floating_character',
        severity: 'critical',
        comparison: 'storyboard_vs_visual',
        evidence: 'extKeeper floats +0.350 above pierDeck (y=0.79)',
        why: 'Standee pivot or Y offset is detached from the surface.',
        whatToChange: 'Bind group.position.y to SURFACES.pierDeck (0.79).',
        resolved: false,
      },
    ],
    observedCharacters: ['keeper'],
    observedActions: ['stand'],
    observedProps: ['pier'],
    observedEnvironment: 'pier',
    observedEmotion: 'calm',
    cached: false,
  };

  assert.equal(validateVisualInspectionResult(inspection).ok, true);

  const narration = await analyzeNarrationManifest(
    {
      episode: 'spatial-test',
      title: 'Spatial Test',
      duration_seconds: 4,
      video_input: 'a.mp4',
      video_output: 'b.mp4',
      dialogue: [
        {
          id: 'l1',
          character: 'narrator',
          start: 0,
          max_duration: 4,
          emotion: 'calm',
          delivery: 'even',
          fx: 'none',
          text: 'You stand on the wet pier.',
          output: 'l1.wav',
        },
      ],
    },
    { cache: createMemoryCacheStore(), useCache: false },
  );
  const scene: StoryboardScene = {
    sceneId: 'TEST_S01',
    shotNumber: 1,
    kind: 'ext_pier',
    start: 0,
    end: 4,
    duration: 4,
    clock: '6:00 PM',
    danger: false,
    hudBadges: [],
    environment: 'pier',
    expectedCharacters: ['keeper'],
    expectedActions: ['stand'],
    expectedProps: ['pier'],
    expectedEmotion: 'calm',
    framing: 'wide',
    visualSummary: 'Keeper stands on wet pier.',
    isRequired: true,
    isRevelationShot: false,
    exemptions: [],
    captionTexts: [],
    referenceAssets: [],
    generatedFrames: [],
  };
  const sb = validateStoryboard('spatial-test', narration, [scene]);
  const linked = sb.eventLinks.filter((l) => l.primarySceneId === 'TEST_S01');
  const score = deriveSceneScore({
    scene,
    linkedEvents: narration.events.filter((e) => linked.some((l) => l.eventId === e.id)),
    eventCoverageScores: linked.map((l) => l.coverageScore),
    storyboardIssues: sb.issues,
    visualInspection: inspection,
    continuityIssues: [],
    narrationConfidence: 0.9,
  });
  assert.equal(score.overrideApplied, true);
  assert.equal(score.effectiveBand, 'Rejected');
  assert.equal(selectRegenerationLevel({ visualDefect: inspection.defects[0] }), 1);
  assert.equal(
    selectRegenerationLevel({
      visualDefect: { ...inspection.defects[0], type: 'premature_reveal' },
    }),
    2,
  );
});
