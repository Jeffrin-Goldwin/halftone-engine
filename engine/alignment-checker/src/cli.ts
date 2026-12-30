// CLI entry point for Platform Zero Narration-Visual Alignment Checker (Phase 1 & Phase 2).
// Usage:
//   node src/cli.ts --episode night-01                         (Phase 1 only)
//   node src/cli.ts --episode night-01 --phase 2 --provider recorded
//   node src/cli.ts --episode night-01 --phase 2 --provider gemini   (requires GEMINI_API_KEY)
//   node src/cli.ts --episode night-01 --phase 2 --snapshot-versions (preserves scene version history)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGenericSeriesEpisode } from './adapters/generic-series-loader.ts';
import { loadPlatformZeroEpisode, resolvePlatformZeroRoot } from './adapters/platform-zero-loader.ts';
import { ASHLINE_DAY_01_CANON, buildAshlineDay01ObservedStates } from './canon/ashline-day-01-canon.ts';
import { buildNight01ObservedStates, NIGHT_01_CANON } from './canon/night-01-canon.ts';
import { buildNight01V3ObservedStates, NIGHT_01_V3_CANON } from './canon/night-01-v3-canon.ts';
import { buildNight01V31ObservedStates, NIGHT_01_V31_CANON } from './canon/night-01-v3.1-canon.ts';
import { buildNight02ObservedStates, NIGHT_02_CANON } from './canon/night-02-canon.ts';
import { buildNight03ObservedStates, NIGHT_03_CANON } from './canon/night-03-canon.ts';
import { evaluateContinuity } from './continuity-engine.ts';
import { createFileCacheStore, hashContent } from './hash-cache.ts';
import { analyzeNarrationManifest } from './narration-analyzer.ts';
import { GeminiVisionProvider } from './providers/gemini-vision-provider.ts';
import { RecordedInspectionProvider } from './providers/recorded-inspection-provider.ts';
import type { VisionLanguageProvider } from './providers/interfaces.ts';
import { buildEpisodeQAReport, writeQAReportJson } from './qa-reporter.ts';
import { createFileVersionHistoryStore, snapshotSceneVersion } from './regeneration-controller.ts';
import { validateStoryboard } from './storyboard-validator.ts';
import { runVisualAlignment } from './visual-alignment-engine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHECKER_ROOT = path.resolve(__dirname, '..');
const PLATFORM_ZERO_ROOT = resolvePlatformZeroRoot(CHECKER_ROOT);

function getArg(flag: string): string | null {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1] ?? null;
  }
  const eq = process.argv.find((a) => a.startsWith(`${flag}=`));
  return eq ? eq.slice(flag.length + 1) : null;
}

const seriesName = getArg('--series') ?? 'platform-zero';
const episodeId = getArg('--episode') ?? 'night-01';
const phase = Number.parseInt(getArg('--phase') ?? '1', 10);
const providerName = getArg('--provider') ?? 'recorded';
const useCache = !process.argv.includes('--no-cache');
const snapshotVersions = process.argv.includes('--snapshot-versions');
const outPath =
  getArg('--out') ??
  path.join(CHECKER_ROOT, 'reports', `${episodeId}-phase${phase}-qa.json`);
const cacheDir = path.join(CHECKER_ROOT, '.cache');
const versionHistoryPath = path.join(CHECKER_ROOT, 'reports', `${episodeId}-version-history.json`);

const loaded =
  seriesName === 'platform-zero'
    ? loadPlatformZeroEpisode(PLATFORM_ZERO_ROOT, episodeId)
    : loadGenericSeriesEpisode({
        episodeId,
        lockPath: getArg('--lock') ?? path.resolve(CHECKER_ROOT, '..', '..', 'series', seriesName, 'scripts', 'day-01', 'script.v2.lock.json'),
        manifestPath: getArg('--manifest') ?? path.resolve(CHECKER_ROOT, '..', '..', 'series', seriesName, 'audio', 'manifests', `${episodeId}.json`),
        episodeDir: getArg('--ep-dir') ?? path.resolve(CHECKER_ROOT, '..', '..', 'series', seriesName, 'episodes', 'day1'),
      });
const cache = createFileCacheStore(cacheDir);

const narrationAnalysis = await analyzeNarrationManifest(loaded.narrationManifest, {
  cache,
  useCache,
});

const storyboardValidation = validateStoryboard(
  episodeId,
  narrationAnalysis,
  loaded.storyboardScenes,
);

let visualInspectionsByScene: Record<string, import('./schemas.ts').VisualInspectionResult> = {};
let continuityIssuesByScene: Record<string, import('./schemas.ts').ContinuityIssue[]> = {};
let visualCacheInfo: { hits: number; misses: number; providerId: string } | null = null;
let continuityIssueCount = 0;

if (phase >= 2) {
  let visionProvider: VisionLanguageProvider;
  if (providerName === 'gemini') {
    visionProvider = new GeminiVisionProvider();
  } else if (providerName === 'recorded') {
    const fixturePath =
      getArg('--fixture') ??
      path.join(CHECKER_ROOT, 'fixtures', `${episodeId}-visual-review.json`);
    visionProvider = new RecordedInspectionProvider(fixturePath);
  } else {
    throw new Error(`Unsupported --provider "${providerName}". Use "recorded" or "gemini".`);
  }

  const visResult = await runVisualAlignment(
    episodeId,
    narrationAnalysis,
    loaded.storyboardScenes,
    storyboardValidation.sceneEventMap,
    {
      provider: visionProvider,
      cache,
      useCache,
    },
  );
  visualInspectionsByScene = visResult.inspectionsByScene;
  visualCacheInfo = {
    hits: visResult.cacheHits,
    misses: visResult.cacheMisses,
    providerId: visResult.providerId,
  };

  const canon =
    seriesName === 'ashline'
      ? ASHLINE_DAY_01_CANON
      : episodeId === 'night-03'
        ? NIGHT_03_CANON
        : episodeId === 'night-02'
          ? NIGHT_02_CANON
          : episodeId === 'night-01-v3.1'
            ? NIGHT_01_V31_CANON
            : episodeId === 'night-01-v3'
              ? NIGHT_01_V3_CANON
              : NIGHT_01_CANON;
  const observed =
    seriesName === 'ashline'
      ? buildAshlineDay01ObservedStates(episodeId.toUpperCase().replace(/[^A-Z0-9]/g, '_'))
      : episodeId === 'night-03'
        ? buildNight03ObservedStates()
        : episodeId === 'night-02'
          ? buildNight02ObservedStates()
          : episodeId === 'night-01-v3.1'
            ? buildNight01V31ObservedStates()
            : episodeId === 'night-01-v3'
              ? buildNight01V3ObservedStates()
              : buildNight01ObservedStates();
  const continuity = evaluateContinuity(canon, observed);
  continuityIssuesByScene = continuity.issuesByScene;
  continuityIssueCount = continuity.issues.length;
}

const report = buildEpisodeQAReport({
  episodeId,
  episodeTitle: loaded.narrationManifest.title,
  durationSeconds: loaded.storyConfig.duration,
  fps: loaded.storyConfig.fps,
  storyConfigHash: loaded.storyConfigHash,
  narrationManifestHash: loaded.narrationManifestHash,
  narrationAnalysis,
  storyboardValidation,
  scenes: loaded.storyboardScenes,
  visualInspectionsByScene,
  continuityIssuesByScene,
});

writeQAReportJson(report, outPath);

if (snapshotVersions) {
  const versionStore = createFileVersionHistoryStore(versionHistoryPath);
  const reportHash = hashContent(report);
  for (const s of report.scenes) {
    snapshotSceneVersion(versionStore, {
      sceneId: s.sceneId,
      imagePaths: s.generatedFrames,
      promptText: null,
      reportHash,
      score: s.score.effectiveScore,
      band: s.score.effectiveBand,
      reason: `Phase ${phase} QA snapshot (${visualCacheInfo?.providerId ?? 'deterministic-phase1'})`,
    });
  }
}

console.log(`=== Platform Zero Alignment Checker (Phase ${phase}) ===`);
console.log(`Episode:          ${report.episodeId} — ${report.episodeTitle}`);
console.log(`Duration:         ${report.durationSeconds}s @ ${report.fps} fps (${report.animationCadence})`);
console.log(`Segments:         ${report.summary.totalNarrationSegments} | Story events: ${report.summary.totalStoryEvents}`);
console.log(`Narration cache:  ${report.summary.cacheHits} hits / ${report.summary.cacheMisses} misses`);
if (visualCacheInfo) {
  console.log(`Visual provider:  ${visualCacheInfo.providerId} (${visualCacheInfo.hits} cache hits / ${visualCacheInfo.misses} misses)`);
  console.log(`Continuity flags: ${continuityIssueCount}`);
}
console.log(`Event coverage:   ${storyboardValidation.coveredEvents} covered, ${storyboardValidation.partialEvents} partial, ${storyboardValidation.missingEvents} missing`);
console.log(`Exempted notes:   ${storyboardValidation.exemptedFindingsCount} (stylistic repetition / silence / CTA)`);
console.log(`Avg score:        ${report.summary.averageEffectiveScore}/100 | Avg confidence: ${report.summary.averageConfidence}`);
console.log(
  `Bands:            Excellent=${report.summary.bandCounts.Excellent}, Good=${report.summary.bandCounts.Good}, NeedsImprovement=${report.summary.bandCounts['Needs improvement']}, Rejected=${report.summary.bandCounts.Rejected}`,
);
console.log(`Critical def.:    ${report.summary.criticalDefectsCount}`);
console.log(`Ready to render:  ${report.readinessGate.readyForRender ? 'YES' : 'NO'}`);
for (const reason of report.readinessGate.blockingReasons) {
  console.log(`  [BLOCKER] ${reason}`);
}

console.log(`\nScene Scores:`);
for (const s of report.scenes) {
  const flag = s.score.overrideApplied ? ' [CRITICAL OVERRIDE]' : '';
  const visTag = s.visualInspection ? `3w=${Math.round((s.visualInspection.threeWay.narrationVsStoryboard.score + s.visualInspection.threeWay.storyboardVsVisual.score + s.visualInspection.threeWay.narrationVsVisual.score) / 3)}` : 'p1-only';
  const contTag = s.continuityIssues.length > 0 ? ` cont=${s.continuityIssues.length}` : '';
  console.log(
    `  S${String(s.shotNumber).padStart(2, '0')} ${s.kind.padEnd(16)} ${String(s.score.effectiveScore).padStart(3)}/100  ${s.score.effectiveBand.padEnd(17)} conf=${s.score.confidence.overall.toFixed(2)}  ${visTag}${contTag}${flag}`,
  );
}

if (report.recommendations.length > 0) {
  console.log(`\nActionable Recommendations (${report.recommendations.length}):`);
  for (const r of report.recommendations) {
    const down = r.affectedDownstreamSceneIds.length > 0 ? ` -> affects [${r.affectedDownstreamSceneIds.join(', ')}]` : '';
    console.log(`  [${r.priority}] ${r.sceneId ?? 'EPISODE'} (L${r.regenerationLevel} ${r.regenerationLabel})${down}: ${r.issueSummary}`);
    console.log(`      WHY:  ${r.why}`);
    console.log(`      FIX:  ${r.whatToChange}`);
  }
}
console.log(`\nJSON QA report written to: ${outPath}`);
if (snapshotVersions) {
  console.log(`Version history updated:   ${versionHistoryPath}`);
}
