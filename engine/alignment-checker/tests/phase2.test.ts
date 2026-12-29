// Independent test suite for Phase 2: Visual Alignment, Continuity Engine,
// Regeneration Controller (Levels 1-4 + narration lock + versioning), and Gemini provider.
// Run with: node --test tests/phase2.test.ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadPlatformZeroEpisode, resolvePlatformZeroRoot } from '../src/adapters/platform-zero-loader.ts';
import { buildNight01ObservedStates, NIGHT_01_CANON } from '../src/canon/night-01-canon.ts';
import { evaluateContinuity } from '../src/continuity-engine.ts';
import { createMemoryCacheStore } from '../src/hash-cache.ts';
import { analyzeNarrationManifest } from '../src/narration-analyzer.ts';
import { GeminiVisionProvider } from '../src/providers/gemini-vision-provider.ts';
import { RecordedInspectionProvider } from '../src/providers/recorded-inspection-provider.ts';
import { buildEpisodeQAReport } from '../src/qa-reporter.ts';
import {
  buildSceneDependencyGraph,
  createMemoryVersionHistoryStore,
  planRegeneration,
  snapshotSceneVersion,
} from '../src/regeneration-controller.ts';
import { validateStoryboard } from '../src/storyboard-validator.ts';
import { runVisualAlignment } from '../src/visual-alignment-engine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHECKER_ROOT = path.resolve(__dirname, '..');
const PLATFORM_ZERO_ROOT = resolvePlatformZeroRoot(CHECKER_ROOT);
const HAS_LOCAL_NIGHT1_MEDIA = fs.existsSync(path.join(PLATFORM_ZERO_ROOT, 'night1-animatic', 'src', 'story-config.js'));
const FIXTURE_PATH = path.join(CHECKER_ROOT, 'fixtures', 'night-01-visual-review.json');

test('continuity engine detects unexplained wardrobe change, unauthorized prop transfer, and clock regression', () => {
  const states = buildNight01ObservedStates();
  // Mutate S04 to break Noah's jacket, steal brass-key, and jump clock backward
  const mutated = states.map((s) => {
    if (s.sceneId !== 'NIGHT_01_S04_LORE_TUNNEL') return s;
    return {
      ...s,
      characters: {
        ...s.characters,
        noah: {
          ...s.characters.noah!,
          clothing: 'Bright red hoodie and baseball cap',
        },
      },
      props: {
        ...s.props,
        'brass-key': { propId: 'brass-key', location: 'floor', owner: 'june', state: 'dropped' },
      },
      environment: {
        ...s.environment,
        clockDisplay: '11:30 PM',
      },
    };
  });

  const res = evaluateContinuity(NIGHT_01_CANON, mutated);
  assert.ok(res.criticalFailureIds.length >= 3);
  assert.ok(res.issues.some((i) => i.entityId === 'noah' && i.field === 'clothing' && i.severity === 'critical'));
  assert.ok(res.issues.some((i) => i.entityId === 'brass-key' && i.field === 'owner' && i.severity === 'critical'));
  assert.ok(res.issues.some((i) => i.entityId === 'clock' && i.field === 'clockDisplay' && i.severity === 'critical'));
});

test('continuity engine permits authorized Night 01 brass key handoff (Rook -> Noah in S03)', () => {
  const res = evaluateContinuity(NIGHT_01_CANON, buildNight01ObservedStates());
  assert.equal(
    res.issues.some((i) => i.entityId === 'brass-key' && i.field === 'owner'),
    false,
  );
  // Real baseline observations should still surface the real Night 01 visual continuity flags
  assert.ok(res.issues.some((i) => i.toSceneId === 'NIGHT_01_S12_PLATFORM_ZERO' && i.entityId === 'train'));
  assert.ok(res.issues.some((i) => i.toSceneId === 'NIGHT_01_S13_OVERRIDE_FAIL' && i.entityId === 'pass-lever'));
});

test('regeneration controller handles Levels 1-4, minimal downstream invalidation, version history, and narration lock', (t) => {
  if (!HAS_LOCAL_NIGHT1_MEDIA) {
    t.skip('Local night1-animatic media fixtures not present (set PLATFORM_ZERO_ROOT to run).');
    return;
  }
  const loaded = loadPlatformZeroEpisode(PLATFORM_ZERO_ROOT, 'night-01');
  const graph = buildSceneDependencyGraph(loaded.storyboardScenes);

  // Level 1: visual-only touches strictly 1 scene
  const l1 = planRegeneration(loaded.storyboardScenes, graph, {
    targetSceneId: 'NIGHT_01_S09_RITUAL_GATE',
    level: 1,
    reason: 'Tighten padlock highlight.',
  });
  assert.deepEqual(l1.scenesToRegenerate, ['NIGHT_01_S09_RITUAL_GATE']);
  assert.equal(l1.preservedUnaffectedSceneIds.length, 16);

  // Level 2: direct reveal setup propagates without regenerating the whole episode
  const l2 = planRegeneration(loaded.storyboardScenes, graph, {
    targetSceneId: 'NIGHT_01_S06_RULES_1_TO_6',
    level: 2,
    reason: 'Adjust rule sheet typography.',
  });
  assert.ok(l2.scenesToRegenerate.includes('NIGHT_01_S06_RULES_1_TO_6'));
  assert.ok(l2.scenesToRegenerate.includes('NIGHT_01_S07_RULE_7_SCRATCH'));
  assert.equal(l2.scenesToRegenerate.includes('NIGHT_01_S15_JUNE_KNOCKS'), false);

  // Level 3: continuity propagates along prop/danger chain while preserving earlier unrelated scenes
  const l3 = planRegeneration(loaded.storyboardScenes, graph, {
    targetSceneId: 'NIGHT_01_S12_PLATFORM_ZERO',
    level: 3,
    reason: 'Fix Platform Zero board & clock staging.',
  });
  assert.ok(l3.scenesToRegenerate.includes('NIGHT_01_S12_PLATFORM_ZERO'));
  assert.ok(l3.downstreamInvalidated.includes('NIGHT_01_S13_OVERRIDE_FAIL'));
  assert.ok(l3.preservedUnaffectedSceneIds.includes('NIGHT_01_S01_STATION_OPEN'));
  assert.ok(l3.preservedUnaffectedSceneIds.includes('NIGHT_01_S06_RULES_1_TO_6'));

  // Level 4: hard narration lock rejects silent edits to approved narration
  assert.throws(
    () =>
      planRegeneration(loaded.storyboardScenes, graph, {
        targetSceneId: 'NIGHT_01_S03_KEY_HANDOFF',
        level: 4,
        narrationSegmentId: 'nar-003',
        narrationApproved: true,
        reason: 'Silent rewrite attempt.',
      }),
    /NARRATION LOCK/,
  );

  // Level 4 succeeds with explicit approval record
  const l4 = planRegeneration(loaded.storyboardScenes, graph, {
    targetSceneId: 'NIGHT_01_S03_KEY_HANDOFF',
    level: 4,
    narrationSegmentId: 'nar-003',
    narrationApproved: true,
    narrationApproval: {
      segmentId: 'nar-003',
      approvedBy: 'director',
      approvedAt: '2026-12-27T19:20:00Z',
      reason: 'Approved dialogue clarification.',
    },
    reason: 'Approved narration revision.',
  });
  assert.equal(l4.narrationLockChecked, true);
  assert.ok(l4.scenesToRegenerate.includes('NIGHT_01_S03_KEY_HANDOFF'));

  // Version history keeps v1 and v2 intact
  const store = createMemoryVersionHistoryStore();
  const v1 = snapshotSceneVersion(store, {
    sceneId: 'NIGHT_01_S12_PLATFORM_ZERO',
    imagePaths: ['qc_13.jpg'],
    promptText: 'v1 prompt',
    reportHash: 'hash1',
    score: 74,
    band: 'Needs improvement',
    reason: 'Initial QC',
  });
  const v2 = snapshotSceneVersion(store, {
    sceneId: 'NIGHT_01_S12_PLATFORM_ZERO',
    imagePaths: ['qc_13_v2.jpg'],
    promptText: 'v2 prompt',
    reportHash: 'hash2',
    score: 94,
    band: 'Excellent',
    reason: 'Clock moved below board',
  });
  assert.equal(v1.version, 1);
  assert.equal(v2.version, 2);
  assert.equal(store.getHistory('NIGHT_01_S12_PLATFORM_ZERO').length, 2);
});

test('GeminiVisionProvider blocks when API key missing and builds valid Interactions API payload with mocked fetch', async (t) => {
  if (!HAS_LOCAL_NIGHT1_MEDIA) {
    t.skip('Local night1-animatic media fixtures not present (set PLATFORM_ZERO_ROOT to run).');
    return;
  }
  const noKey = new GeminiVisionProvider({ apiKey: '' });
  const loaded = loadPlatformZeroEpisode(PLATFORM_ZERO_ROOT, 'night-01');
  const scene = loaded.storyboardScenes[2]!; // key_handoff

  await assert.rejects(
    () =>
      noKey.inspectScene({
        episodeId: 'night-01',
        scene,
        expectedEvents: [],
        narrationText: 'Stamped with a zero.',
        framePaths: scene.generatedFrames,
        referenceAssetPaths: scene.referenceAssets,
        canonSummary: 'Brass key stamped 0.',
      }),
    /GEMINI_API_KEY is not set/,
  );

  let capturedUrl = '';
  let capturedHeaders: Record<string, string> = {};
  let capturedBody: Record<string, unknown> = {};

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
    capturedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          sceneId: scene.sceneId,
          framePaths: scene.generatedFrames,
          providerId: 'gemini-interactions:gemini-4-hydrogen',
          modelConfidence: 0.91,
          threeWay: {
            narrationVsStoryboard: { aligned: true, score: 95, notes: 'Aligned.' },
            storyboardVsVisual: { aligned: true, score: 94, notes: 'Key visible.' },
            narrationVsVisual: { aligned: true, score: 96, notes: 'Stamped 0 clear.' },
          },
          defects: [],
          observedCharacters: ['noah', 'mr-rook'],
          observedActions: ['hand_off'],
          observedProps: ['brass-key'],
          observedEnvironment: 'meridian-station',
          observedEmotion: 'ominous',
          cached: false,
        }),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const mocked = new GeminiVisionProvider({ apiKey: 'test-key', fetchImpl: mockFetch });
  const result = await mocked.inspectScene({
    episodeId: 'night-01',
    scene,
    expectedEvents: [],
    narrationText: 'Stamped with a zero.',
    framePaths: scene.generatedFrames,
    referenceAssetPaths: scene.referenceAssets,
    canonSummary: 'Brass key stamped 0.',
  });

  assert.equal(capturedUrl, 'https://generativelanguage.googleapis.com/v1beta/interactions');
  assert.equal(capturedHeaders['x-goog-api-key'], 'test-key');
  assert.equal(capturedHeaders['Api-Revision'], '2026-05-20');
  assert.equal(capturedBody.model, 'gemini-4-hydrogen');
  assert.ok(Array.isArray(capturedBody.input));
  assert.equal(result.modelConfidence, 0.91);
});

test('integration: full Phase 2 Night 01 pipeline runs with recorded visual review, caching, and continuity tracking', async (t) => {
  if (!HAS_LOCAL_NIGHT1_MEDIA) {
    t.skip('Local night1-animatic media fixtures not present (set PLATFORM_ZERO_ROOT to run).');
    return;
  }
  const loaded = loadPlatformZeroEpisode(PLATFORM_ZERO_ROOT, 'night-01');
  const cache = createMemoryCacheStore();
  const narration = await analyzeNarrationManifest(loaded.narrationManifest, { cache, useCache: true });
  const sb = validateStoryboard('night-01', narration, loaded.storyboardScenes);
  const provider = new RecordedInspectionProvider(FIXTURE_PATH);

  const vis1 = await runVisualAlignment(
    'night-01',
    narration,
    loaded.storyboardScenes,
    sb.sceneEventMap,
    { provider, cache, useCache: true },
  );
  assert.equal(vis1.cacheMisses, 17);
  assert.equal(vis1.cacheHits, 0);
  assert.equal(vis1.uninspectedSceneIds.length, 0);

  // Second run hits cache on all 17 scenes using actual frame byte SHA-256 hashes
  const vis2 = await runVisualAlignment(
    'night-01',
    narration,
    loaded.storyboardScenes,
    sb.sceneEventMap,
    { provider, cache, useCache: true },
  );
  assert.equal(vis2.cacheHits, 17);
  assert.equal(vis2.cacheMisses, 0);

  const continuity = evaluateContinuity(NIGHT_01_CANON, buildNight01ObservedStates());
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
    visualInspectionsByScene: vis1.inspectionsByScene,
    continuityIssuesByScene: continuity.issuesByScene,
  });

  assert.equal(report.phase, 'phase2_full_alignment');
  assert.equal(report.scenes.every((s) => s.validationStatus === 'validated_full'), true);
  assert.ok(report.recommendations.some((r) => r.sceneId === 'NIGHT_01_S12_PLATFORM_ZERO'));
  assert.ok(report.recommendations.some((r) => r.sceneId === 'NIGHT_01_S13_OVERRIDE_FAIL'));
  assert.ok(report.recommendations.some((r) => r.sceneId === 'NIGHT_01_S02_ROOK_INTRO'));
});
