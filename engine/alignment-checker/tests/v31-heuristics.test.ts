// Dedicated v3.1 heuristic tests — leaves baseline phase1.test.ts and phase2.test.ts untouched!
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMemoryCacheStore } from '../src/hash-cache.ts';
import { analyzeNarrationManifest } from '../src/narration-analyzer.ts';
import { scoreScene, deriveSceneScore } from '../src/scoring-engine.ts';
import type { NarrationManifest, StoryboardScene } from '../src/schemas.ts';
import { validateStoryboard } from '../src/storyboard-validator.ts';

const ruleManifest: NarrationManifest = {
  episode: 'heuristic-test',
  title: 'Evidence Mode Test',
  duration_seconds: 12,
  video_input: 'a.mp4',
  video_output: 'b.mp4',
  dialogue: [
    {
      id: 'nar-006',
      character: 'narrator',
      start: 0,
      max_duration: 4,
      emotion: 'serious',
      delivery: 'deliberate',
      fx: 'none',
      text: 'One. Never open the platform gates after midnight.',
      output: 'nar-006.wav',
    },
    {
      id: 'nar-018',
      character: 'narrator',
      start: 4,
      max_duration: 6,
      emotion: 'urgent',
      delivery: 'tight',
      fx: 'none',
      text: 'You slam the pass lever forward. The signal stays red.',
      output: 'nar-018.wav',
    },
  ],
};

function makeScene(overrides: Partial<StoryboardScene>): StoryboardScene {
  return {
    sceneId: 'TEST_S01',
    shotNumber: 1,
    kind: 'rule1_gate',
    start: 0,
    end: 4,
    duration: 4,
    clock: '11:52 PM',
    danger: false,
    hudBadges: [],
    environment: 'gate-4',
    expectedCharacters: [],
    expectedActions: ['display_rules', 'rattle_gate'],
    expectedProps: ['gate-4', 'padlock'],
    expectedEmotion: 'serious',
    framing: 'close_up',
    visualSummary: 'Live Gate 4 rattling.',
    isRequired: true,
    isRevelationShot: false,
    exemptions: [],
    captionTexts: [],
    referenceAssets: [],
    generatedFrames: [],
    ...overrides,
  };
}

test('dramatic rule evidence accepts live Gate 4 without requiring paper sheet', async () => {
  const narration = await analyzeNarrationManifest(ruleManifest, {
    cache: createMemoryCacheStore(),
    useCache: false,
  });
  const liveRule = makeScene({ evidenceMode: 'dramatic' });
  const res = validateStoryboard('heuristic-test', narration, [liveRule]);
  const link = res.eventLinks.find((l) => l.eventId === 'nar-006_e1');
  assert.ok(link);
  assert.equal(link.status, 'covered');
  assert.equal(link.evidenceModeUsed, 'dramatic');
  assert.ok(link.coverageScore >= 90, `expected >=90, got ${link.coverageScore}`);
});

test('unrelated scene STILL fails even when evidenceMode is dramatic (no threshold lowering)', async () => {
  const narration = await analyzeNarrationManifest(ruleManifest, {
    cache: createMemoryCacheStore(),
    useCache: false,
  });
  const irrelevant = makeScene({
    evidenceMode: 'dramatic',
    environment: 'control-room',
    expectedActions: ['sip_coffee'],
    expectedProps: ['mug'],
  });
  const res = validateStoryboard('heuristic-test', narration, [irrelevant]);
  const link = res.eventLinks.find((l) => l.eventId === 'nar-006_e1');
  assert.ok(link);
  assert.equal(link.status, 'missing');
  assert.ok(link.coverageScore <= 25, `unrelated shot must fail <=25, got ${link.coverageScore}`);
});

test('informational rule sheet still passes baseline paper mode verbatim', async () => {
  const narration = await analyzeNarrationManifest(ruleManifest, {
    cache: createMemoryCacheStore(),
    useCache: false,
  });
  const paper = makeScene({
    kind: 'rules_1_to_6',
    evidenceMode: 'informational',
    environment: 'control-room',
    expectedActions: ['display_rules', 'read'],
    expectedProps: ['rule-sheet'],
  });
  const res = validateStoryboard('heuristic-test', narration, [paper]);
  const link = res.eventLinks.find((l) => l.eventId === 'nar-006_e1');
  assert.ok(link);
  assert.equal(link.status, 'covered');
  assert.equal(link.evidenceModeUsed, 'informational');
});

test('split-action boundary guard prevents 0.1s bleed from pulling lever action into signal cut', async () => {
  const narration = await analyzeNarrationManifest(ruleManifest, {
    cache: createMemoryCacheStore(),
    useCache: false,
  });
  const sLever = makeScene({
    sceneId: 'TEST_LEVER',
    shotNumber: 2,
    kind: 'lever_slam',
    start: 4.0,
    end: 7.45,
    duration: 3.45,
    environment: 'control-room',
    expectedCharacters: ['noah'],
    expectedActions: ['slam_lever'],
    expectedProps: ['pass-lever'],
    expectedEmotion: 'urgent',
    evidenceMode: 'literal',
  });
  const sSignal = makeScene({
    sceneId: 'TEST_SIGNAL',
    shotNumber: 3,
    kind: 'signal_red_lock',
    start: 7.45,
    end: 10.0,
    duration: 2.55,
    environment: 'meridian-station',
    expectedCharacters: [],
    expectedActions: ['override_fail'],
    expectedProps: ['signal-lamp'],
    expectedEmotion: 'urgent',
    evidenceMode: 'literal',
  });
  const res = validateStoryboard('heuristic-test', narration, [sLever, sSignal]);
  const evLever = res.sceneEventMap.TEST_SIGNAL ?? [];
  assert.ok(!evLever.includes('nar-018_e1'), `S21 must not absorb S20 lever action, got ${evLever.join(',')}`);
  const sigScore = deriveSceneScore({
    scene: sSignal,
    linkedEvents: narration.events.filter((e) => evLever.includes(e.id)),
    eventCoverageScores: res.eventLinks.filter((l) => evLever.includes(l.eventId)).map((l) => l.coverageScore),
    storyboardIssues: [],
    visualInspection: null,
    continuityIssues: [],
    narrationConfidence: 0.78,
  });
  assert.ok(sigScore.effectiveScore >= 90, `signal cut should score >=90 cleanly, got ${sigScore.effectiveScore}`);
});

test('scoring weights and thresholds remain untouched (no artificial inflation)', () => {
  const s = scoreScene('THRESHOLD_TEST', {
    breakdown: {
      narrationRelevance: 60,
      actionAccuracy: 60,
      characterConsistency: 60,
      environmentConsistency: 60,
      emotionalAlignment: 60,
      visualStorytelling: 60,
    },
    confidence: {
      overall: 0.8,
      narrationConfidence: 0.8,
      visualConfidence: null,
      source: 'deterministic_phase1',
      notes: 'test',
    },
  });
  assert.equal(s.effectiveScore, 60);
  assert.equal(s.effectiveBand, 'Rejected');
});
