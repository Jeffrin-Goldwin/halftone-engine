// Independent test suite for Platform Zero Narration-Visual Alignment Checker (Phase 1).
// Run with: node --test tests/phase1.test.ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadPlatformZeroEpisode, resolvePlatformZeroRoot } from '../src/adapters/platform-zero-loader.ts';
import { createMemoryCacheStore } from '../src/hash-cache.ts';
import { analyzeNarrationManifest } from '../src/narration-analyzer.ts';
import { splitNarrationClauses } from '../src/providers/deterministic-narration-provider.ts';
import { withRetry } from '../src/providers/interfaces.ts';
import { buildEpisodeQAReport, evaluateReadinessGate } from '../src/qa-reporter.ts';
import type {
  NarrationManifest,
  StoryboardScene,
  VisualInspectionResult,
} from '../src/schemas.ts';
import {
  validateNarrationSegmentAnalysis,
  validateScoreBreakdown,
  validateVisualInspectionResult,
} from '../src/schemas.ts';
import {
  classifyScoreBand,
  computeWeightedScore,
  scoreScene,
} from '../src/scoring-engine.ts';
import { validateStoryboard } from '../src/storyboard-validator.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHECKER_ROOT = path.resolve(__dirname, '..');
const PLATFORM_ZERO_ROOT = resolvePlatformZeroRoot(CHECKER_ROOT);
const HAS_LOCAL_NIGHT1_MEDIA = fs.existsSync(path.join(PLATFORM_ZERO_ROOT, 'night1-animatic', 'src', 'story-config.js'));

test('schemas reject invalid payloads with descriptive errors', () => {
  const badScore = validateScoreBreakdown({
    narrationRelevance: 120,
    actionAccuracy: 80,
    characterConsistency: -5,
    environmentConsistency: 90,
    emotionalAlignment: 70,
    visualStorytelling: 'high',
  });
  assert.equal(badScore.ok, false);
  if (!badScore.ok) {
    assert.ok(badScore.errors.some((e) => e.includes('narrationRelevance')));
    assert.ok(badScore.errors.some((e) => e.includes('characterConsistency')));
    assert.ok(badScore.errors.some((e) => e.includes('visualStorytelling')));
  }

  const badSeg = validateNarrationSegmentAnalysis({ segmentId: 'x', events: [] });
  assert.equal(badSeg.ok, false);

  const badVis = validateVisualInspectionResult({ sceneId: 'S1', modelConfidence: 2 });
  assert.equal(badVis.ok, false);
});

test('multi-event narration extraction splits compound segments and caches by content hash', async () => {
  const manifest: NarrationManifest = {
    episode: 'unit-test',
    title: 'Multi-Event Test',
    duration_seconds: 12,
    video_input: 'in.mp4',
    video_output: 'out.mp4',
    dialogue: [
      {
        id: 'seg-01',
        character: 'narrator',
        start: 0,
        max_duration: 6,
        emotion: 'urgent',
        delivery: 'tight',
        fx: 'none',
        text: 'You slam the pass lever forward. The signal stays red.',
        output: 'seg-01.wav',
      },
      {
        id: 'seg-02',
        character: 'narrator',
        start: 6,
        max_duration: 5,
        emotion: 'quiet_dread',
        delivery: 'slow',
        fx: 'none',
        text: 'The doors slide open. A little girl knocks on the glass. Three times.',
        output: 'seg-02.wav',
      },
    ],
  };

  assert.equal(splitNarrationClauses(manifest.dialogue[0]!.text).length, 2);
  assert.equal(splitNarrationClauses(manifest.dialogue[1]!.text).length, 2);

  const cache = createMemoryCacheStore();
  const run1 = await analyzeNarrationManifest(manifest, { cache, useCache: true });
  assert.equal(run1.totalEvents, 4);
  assert.equal(run1.cacheMisses, 2);
  assert.equal(run1.cacheHits, 0);
  assert.ok(run1.events[0]!.actions.includes('slam_lever'));
  assert.ok(run1.events[1]!.actions.includes('override_fail'));
  assert.ok(run1.events[3]!.characters.includes('june'));
  assert.ok(run1.events[3]!.isRevelation);

  // Second identical run hits cache cleanly
  const run2 = await analyzeNarrationManifest(manifest, { cache, useCache: true });
  assert.equal(run2.cacheHits, 2);
  assert.equal(run2.cacheMisses, 0);

  // Mutating text invalidates only that segment's hash
  const mutated: NarrationManifest = {
    ...manifest,
    dialogue: [
      { ...manifest.dialogue[0]!, text: 'You slam the lever. It snaps.' },
      manifest.dialogue[1]!,
    ],
  };
  const run3 = await analyzeNarrationManifest(mutated, { cache, useCache: true });
  assert.equal(run3.cacheHits, 1);
  assert.equal(run3.cacheMisses, 1);
});

test('withRetry recovers from transient errors and reports exhausted failures', async () => {
  let attempts = 0;
  const val = await withRetry(
    'flaky-op',
    async () => {
      attempts++;
      if (attempts < 2) throw new Error('transient 503');
      return 'ok';
    },
    { maxAttempts: 3, initialDelayMs: 1, backoffFactor: 1 },
  );
  assert.equal(val, 'ok');
  assert.equal(attempts, 2);

  await assert.rejects(
    () =>
      withRetry(
        'broken-op',
        async () => {
          throw new Error('bad schema');
        },
        { maxAttempts: 2, initialDelayMs: 1, backoffFactor: 1 },
      ),
    /broken-op failed after 2 attempt\(s\): bad schema/,
  );
});

test('deterministic scoring applies exact weights, thresholds, critical override, and separate confidence', () => {
  // Exact weighted calculation:
  // 100*0.30 + 80*0.20 + 60*0.15 + 40*0.15 + 90*0.10 + 50*0.10 = 30+16+9+6+9+5 = 75
  const weighted = computeWeightedScore({
    narrationRelevance: 100,
    actionAccuracy: 80,
    characterConsistency: 60,
    environmentConsistency: 40,
    emotionalAlignment: 90,
    visualStorytelling: 50,
  });
  assert.equal(weighted, 75);

  assert.equal(classifyScoreBand(90), 'Excellent');
  assert.equal(classifyScoreBand(89), 'Good');
  assert.equal(classifyScoreBand(80), 'Good');
  assert.equal(classifyScoreBand(79), 'Needs improvement');
  assert.equal(classifyScoreBand(65), 'Needs improvement');
  assert.equal(classifyScoreBand(64), 'Rejected');

  // Critical defect overrides a perfect 100 score down to Rejected while keeping confidence separate
  const overridden = scoreScene('S01', {
    breakdown: {
      narrationRelevance: 100,
      actionAccuracy: 100,
      characterConsistency: 100,
      environmentConsistency: 100,
      emotionalAlignment: 100,
      visualStorytelling: 100,
    },
    criticalDefects: [
      {
        id: 'D1',
        source: 'visual',
        code: 'contradictory_visual',
        description: 'Train windows brightly lit while narration says pitch black.',
        why: 'Direct contradiction breaks Rule 4.',
        whatToChange: 'Darken train windows.',
        resolved: false,
      },
    ],
    confidence: {
      overall: 0.94,
      narrationConfidence: 0.92,
      visualConfidence: 0.96,
      source: 'hybrid_phase2',
      notes: 'High-confidence defect detection.',
    },
  });
  assert.equal(overridden.rawWeightedScore, 100);
  assert.equal(overridden.rawBand, 'Excellent');
  assert.equal(overridden.overrideApplied, true);
  assert.equal(overridden.effectiveBand, 'Rejected');
  assert.ok(overridden.effectiveScore <= 64);
  assert.equal(overridden.confidence.overall, 0.94);
});

test('storyboard validator catches missing critical events and preserves stylistic repetition exemptions', async () => {
  const manifest: NarrationManifest = {
    episode: 'sb-test',
    title: 'SB Test',
    duration_seconds: 20,
    video_input: 'in.mp4',
    video_output: 'out.mp4',
    dialogue: [
      {
        id: 'c1',
        character: 'narrator',
        start: 0,
        max_duration: 4,
        emotion: 'dread',
        delivery: 'slow',
        fx: 'none',
        text: 'The seventh train glides out of the dark. Windows pitch black. No driver.',
        output: 'c1.wav',
      },
    ],
  };
  const narration = await analyzeNarrationManifest(manifest, { useCache: false });

  const scenes: StoryboardScene[] = [
    {
      sceneId: 'S01',
      shotNumber: 1,
      kind: 'empty_hall',
      start: 0,
      end: 15,
      duration: 15,
      clock: '12:16 AM',
      danger: true,
      hudBadges: [],
      environment: 'control-room',
      expectedCharacters: [],
      expectedActions: [],
      expectedProps: [],
      expectedEmotion: 'calm',
      framing: 'wide',
      visualSummary: 'Unrelated empty desk.',
      isRequired: true,
      isRevelationShot: false,
      exemptions: [{ type: 'stylistic_repetition', reason: 'Intentional long hold motif.' }],
      captionTexts: [],
      referenceAssets: [],
      generatedFrames: [],
    },
  ];

  const sb = validateStoryboard('sb-test', narration, scenes);
  assert.ok(sb.missingCriticalEventIds.length >= 1);
  assert.ok(sb.issues.some((i) => i.type === 'missing_event' && i.severity === 'critical'));
  // Long-hold pacing issue is exempted rather than penalized
  assert.ok(sb.issues.some((i) => i.type === 'pacing_too_slow' && i.exempted === true));
});

test('readiness gate blocks on critical visual defects and honors audited manual override', async () => {
  const manifest: NarrationManifest = {
    episode: 'gate-test',
    title: 'Gate Test',
    duration_seconds: 5,
    video_input: 'in.mp4',
    video_output: 'out.mp4',
    dialogue: [
      {
        id: 'g1',
        character: 'narrator',
        start: 0,
        max_duration: 4,
        emotion: 'calm',
        delivery: 'measured',
        fx: 'none',
        text: 'Midnight. Six test runs passed.',
        output: 'g1.wav',
      },
    ],
  };
  const narration = await analyzeNarrationManifest(manifest, { useCache: false });
  const scenes: StoryboardScene[] = [
    {
      sceneId: 'S01',
      shotNumber: 1,
      kind: 'ritual_board',
      start: 0,
      end: 5,
      duration: 5,
      clock: '12:00 AM',
      danger: false,
      hudBadges: ['TEST RUNS: 6 / 6'],
      environment: 'meridian-station',
      expectedCharacters: [],
      expectedActions: ['pass_tests'],
      expectedProps: ['departure-board', 'clock'],
      expectedEmotion: 'calm',
      framing: 'medium',
      visualSummary: 'Board shows 6/6 passed.',
      isRequired: true,
      isRevelationShot: false,
      exemptions: [],
      captionTexts: [],
      referenceAssets: [],
      generatedFrames: ['qc_00.jpg'],
    },
  ];
  const sb = validateStoryboard('gate-test', narration, scenes);
  const badVisual: VisualInspectionResult = {
    sceneId: 'S01',
    framePaths: ['qc_00.jpg'],
    providerId: 'mock-vlm',
    modelConfidence: 0.9,
    threeWay: {
      narrationVsStoryboard: { aligned: true, score: 95, notes: 'ok' },
      storyboardVsVisual: { aligned: false, score: 20, notes: 'wrong screen' },
      narrationVsVisual: { aligned: false, score: 25, notes: 'wrong text' },
    },
    defects: [
      {
        id: 'VIS_001',
        type: 'contradictory_visual',
        severity: 'critical',
        comparison: 'narration_vs_visual',
        evidence: 'Board reads 0/6 failed instead of 6/6 passed.',
        why: 'Contradicts narration directly.',
        whatToChange: 'Fix board text in Shot 01.',
        resolved: false,
      },
    ],
    observedCharacters: [],
    observedActions: [],
    observedProps: ['departure-board'],
    observedEnvironment: 'meridian-station',
    observedEmotion: 'calm',
    cached: false,
  };

  const blockedReport = buildEpisodeQAReport({
    episodeId: 'gate-test',
    episodeTitle: 'Gate Test',
    durationSeconds: 5,
    fps: 24,
    storyConfigHash: 'a',
    narrationManifestHash: 'b',
    narrationAnalysis: narration,
    storyboardValidation: sb,
    scenes,
    visualInspectionsByScene: { S01: badVisual },
  });
  assert.equal(blockedReport.readinessGate.readyForRender, false);
  assert.ok(blockedReport.readinessGate.unresolvedCriticalVisualDefectIds.includes('VIS_001'));

  const overriddenGate = evaluateReadinessGate({
    scenes: blockedReport.scenes,
    missingCriticalEventIds: [],
    manualOverrides: [
      {
        id: 'OV_1',
        targetType: 'defect',
        targetId: 'VIS_001',
        approvedBy: 'director',
        reason: 'Intentional test cut.',
        timestamp: '2026-12-27T00:00:00Z',
      },
    ],
  });
  assert.equal(overriddenGate.readyForRender, true);
});

test('integration: loads real Night 01 files and produces valid Phase 1 QA report', async (t) => {
  if (!HAS_LOCAL_NIGHT1_MEDIA) {
    t.skip('Local night1-animatic media fixtures not present (set PLATFORM_ZERO_ROOT to run).');
    return;
  }
  const loaded = loadPlatformZeroEpisode(PLATFORM_ZERO_ROOT, 'night-01');
  assert.equal(loaded.storyConfig.shots.length, 17);
  assert.equal(loaded.narrationManifest.dialogue.length, 22);
  assert.equal(loaded.storyConfig.rules.length, 7);
  assert.ok(loaded.referenceAssets.noah!.length >= 1);
  assert.ok(loaded.referenceAssets.june!.length >= 1);
  assert.ok(loaded.qcFramesByShotNumber[1]!.length >= 1);

  const narration = await analyzeNarrationManifest(loaded.narrationManifest, {
    useCache: false,
  });
  assert.ok(narration.totalEvents > narration.totalSegments);

  const sb = validateStoryboard('night-01', narration, loaded.storyboardScenes);
  const report = buildEpisodeQAReport({
    episodeId: 'night-01',
    episodeTitle: loaded.narrationManifest.title,
    durationSeconds: loaded.storyConfig.duration,
    fps: loaded.storyConfig.fps,
    storyConfigHash: loaded.storyConfigHash,
    narrationManifestHash: loaded.narrationManifestHash,
    narrationAnalysis: narration,
    storyboardValidation: sb,
    scenes: loaded.storyboardScenes,
  });

  assert.equal(report.phase, 'phase1_storyboard_narration');
  assert.equal(report.scenes.length, 17);
  // Phase 1 must honestly block render readiness until Phase 2 visual & continuity inspection runs
  assert.equal(report.readinessGate.readyForRender, false);
  assert.equal(report.readinessGate.unvalidatedRequiredSceneIds.length, 17);
});
