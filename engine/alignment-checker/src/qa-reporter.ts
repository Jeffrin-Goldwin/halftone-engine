// Episode-level QA Reporter & Readiness Gate.
// Enforces hard render-readiness blockers while supporting audited manual overrides.
import fs from 'node:fs';
import path from 'node:path';
import type {
  ActionableRecommendation,
  ContinuityIssue,
  EpisodeQAReport,
  EpisodeReadinessGate,
  ManualOverrideRecord,
  NarrationAnalysisResult,
  RegenerationLevel,
  SceneQAReport,
  ScoreBand,
  StoryboardScene,
  StoryboardValidationIssue,
  StoryboardValidationResult,
  VisualInspectionResult,
} from './schemas.ts';
import { REGENERATION_LEVEL_LABELS } from './schemas.ts';
import {
  buildSceneDependencyGraph,
  planRegeneration,
  selectRegenerationLevel,
} from './regeneration-controller.ts';
import { deriveSceneScore } from './scoring-engine.ts';

function recommendLevelForIssue(issue: StoryboardValidationIssue): RegenerationLevel {
  switch (issue.type) {
    case 'missing_event':
    case 'partial_event_coverage':
    case 'chronological_order':
    case 'revelation_underserved':
    case 'pacing_too_fast':
    case 'pacing_too_slow':
    case 'low_shot_diversity':
      return 2; // Storyboard correction and visual regeneration
    case 'weak_narrative_progression':
      return 3; // Continuity/timeline correction
    case 'redundant_scene':
    case 'unmapped_scene':
      return 2;
  }
}

export interface BuildEpisodeReportParams {
  episodeId: string;
  episodeTitle: string;
  durationSeconds: number;
  fps: number;
  storyConfigHash: string;
  narrationManifestHash: string;
  narrationAnalysis: NarrationAnalysisResult;
  storyboardValidation: StoryboardValidationResult;
  scenes: StoryboardScene[];
  visualInspectionsByScene?: Record<string, VisualInspectionResult>;
  continuityIssuesByScene?: Record<string, ContinuityIssue[]>;
  manualOverrides?: ManualOverrideRecord[];
}

export function evaluateReadinessGate(params: {
  scenes: SceneQAReport[];
  missingCriticalEventIds: string[];
  manualOverrides: ManualOverrideRecord[];
}): EpisodeReadinessGate {
  const { scenes, missingCriticalEventIds, manualOverrides } = params;

  const isOverridden = (targetType: ManualOverrideRecord['targetType'], targetId: string) =>
    manualOverrides.some((ov) => ov.targetType === targetType && ov.targetId === targetId);

  const unresolvedCriticalVisualDefectIds: string[] = [];
  const criticalContinuityFailureIds: string[] = [];
  const unvalidatedRequiredSceneIds: string[] = [];

  for (const s of scenes) {
    if (s.validationStatus !== 'validated_full' && !isOverridden('scene', s.sceneId)) {
      unvalidatedRequiredSceneIds.push(s.sceneId);
    }
    if (s.visualInspection) {
      for (const d of s.visualInspection.defects) {
        if (d.severity === 'critical' && !d.resolved && !isOverridden('defect', d.id)) {
          unresolvedCriticalVisualDefectIds.push(d.id);
        }
      }
    }
    for (const c of s.continuityIssues) {
      if (c.severity === 'critical' && !c.resolved && !isOverridden('defect', c.id)) {
        criticalContinuityFailureIds.push(c.id);
      }
    }
  }

  const effectiveMissingCritical = missingCriticalEventIds.filter(
    (id) => !isOverridden('defect', id),
  );

  const blockingReasons: string[] = [];
  if (effectiveMissingCritical.length > 0) {
    blockingReasons.push(
      `Missing ${effectiveMissingCritical.length} critical story event(s): ${effectiveMissingCritical.join(', ')}`,
    );
  }
  if (unresolvedCriticalVisualDefectIds.length > 0) {
    blockingReasons.push(
      `${unresolvedCriticalVisualDefectIds.length} unresolved critical visual defect(s): ${unresolvedCriticalVisualDefectIds.join(', ')}`,
    );
  }
  if (criticalContinuityFailureIds.length > 0) {
    blockingReasons.push(
      `${criticalContinuityFailureIds.length} critical continuity failure(s): ${criticalContinuityFailureIds.join(', ')}`,
    );
  }
  if (unvalidatedRequiredSceneIds.length > 0) {
    blockingReasons.push(
      `${unvalidatedRequiredSceneIds.length} required scene(s) awaiting full visual + continuity validation (Phase 2).`,
    );
  }

  const episodeOverridden = isOverridden('episode', 'all');
  const readyForRender = blockingReasons.length === 0 || episodeOverridden;

  return {
    readyForRender,
    blockingReasons,
    missingCriticalEventIds: effectiveMissingCritical,
    unresolvedCriticalVisualDefectIds,
    criticalContinuityFailureIds,
    unvalidatedRequiredSceneIds,
    manualOverridesApplied: manualOverrides,
  };
}

export function buildEpisodeQAReport(params: BuildEpisodeReportParams): EpisodeQAReport {
  const {
    episodeId,
    episodeTitle,
    durationSeconds,
    fps,
    storyConfigHash,
    narrationManifestHash,
    narrationAnalysis,
    storyboardValidation,
    scenes,
    visualInspectionsByScene = {},
    continuityIssuesByScene = {},
    manualOverrides = [],
  } = params;

  const eventById = new Map(narrationAnalysis.events.map((e) => [e.id, e]));
  const linkByEventId = new Map(storyboardValidation.eventLinks.map((l) => [l.eventId, l]));

  const sortedScenes = [...scenes].sort((a, b) => a.start - b.start);
  const dependencyGraph = buildSceneDependencyGraph(sortedScenes);
  const sceneReports: SceneQAReport[] = [];
  const allRecommendations: ActionableRecommendation[] = [];
  let recSeq = 1;

  for (let i = 0; i < sortedScenes.length; i++) {
    const scene = sortedScenes[i]!;
    const linkedEventIds = storyboardValidation.sceneEventMap[scene.sceneId] ?? [];
    const linkedEvents = linkedEventIds
      .map((id) => eventById.get(id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
    const eventCoverageScores = linkedEventIds.map(
      (id) => linkByEventId.get(id)?.coverageScore ?? 0,
    );
    const linkedSegmentIds = [...new Set(linkedEvents.map((e) => e.segmentId))];

    const sbIssues = storyboardValidation.issues.filter((iss) =>
      iss.sceneIds.includes(scene.sceneId),
    );
    const visualInspection = visualInspectionsByScene[scene.sceneId] ?? null;
    const continuityIssues = continuityIssuesByScene[scene.sceneId] ?? [];

    const segConfidences = linkedSegmentIds
      .map((segId) => narrationAnalysis.segments.find((s) => s.segmentId === segId)?.confidence)
      .filter((c): c is number => typeof c === 'number');
    const narrationConfidence =
      segConfidences.length > 0
        ? segConfidences.reduce((a, b) => a + b, 0) / segConfidences.length
        : 0.8;

    const score = deriveSceneScore({
      scene,
      linkedEvents,
      eventCoverageScores,
      storyboardIssues: sbIssues,
      visualInspection,
      continuityIssues,
      narrationConfidence,
    });

    const sceneRecs: ActionableRecommendation[] = [];
    for (const iss of sbIssues) {
      if (iss.exempted || iss.severity === 'info') continue;
      const lvl = recommendLevelForIssue(iss);
      const priority: ActionableRecommendation['priority'] =
        iss.severity === 'critical'
          ? 'p0_blocker'
          : iss.severity === 'major'
            ? 'p1_high'
            : 'p2_medium';
      const plan = planRegeneration(sortedScenes, dependencyGraph, {
        targetSceneId: scene.sceneId,
        level: lvl,
        reason: iss.message,
      });
      const rec: ActionableRecommendation = {
        id: `REC_${String(recSeq++).padStart(3, '0')}`,
        sceneId: scene.sceneId,
        priority,
        regenerationLevel: lvl,
        regenerationLabel: REGENERATION_LEVEL_LABELS[lvl],
        issueSummary: iss.message,
        why: iss.why,
        whatToChange: iss.whatToChange,
        affectedDownstreamSceneIds: plan.downstreamInvalidated,
      };
      sceneRecs.push(rec);
      allRecommendations.push(rec);
    }

    if (visualInspection) {
      for (const vd of visualInspection.defects) {
        if (vd.resolved || vd.severity === 'info') continue;
        const lvl = selectRegenerationLevel({ visualDefect: vd });
        const priority: ActionableRecommendation['priority'] =
          vd.severity === 'critical'
            ? 'p0_blocker'
            : vd.severity === 'major'
              ? 'p1_high'
              : 'p2_medium';
        const plan = planRegeneration(sortedScenes, dependencyGraph, {
          targetSceneId: scene.sceneId,
          level: lvl,
          reason: vd.evidence,
        });
        const rec: ActionableRecommendation = {
          id: `REC_${String(recSeq++).padStart(3, '0')}`,
          sceneId: scene.sceneId,
          priority,
          regenerationLevel: lvl,
          regenerationLabel: REGENERATION_LEVEL_LABELS[lvl],
          issueSummary: `[${vd.type}] ${vd.evidence}`,
          why: vd.why,
          whatToChange: vd.whatToChange,
          affectedDownstreamSceneIds: plan.downstreamInvalidated,
        };
        sceneRecs.push(rec);
        allRecommendations.push(rec);
      }
    }

    for (const ci of continuityIssues) {
      if (ci.resolved || ci.severity === 'info') continue;
      const lvl = selectRegenerationLevel({ continuityIssue: ci });
      const priority: ActionableRecommendation['priority'] =
        ci.severity === 'critical'
          ? 'p0_blocker'
          : ci.severity === 'major'
            ? 'p1_high'
            : 'p2_medium';
      const plan = planRegeneration(sortedScenes, dependencyGraph, {
        targetSceneId: scene.sceneId,
        level: lvl,
        reason: `${ci.entityId}.${ci.field}`,
      });
      const rec: ActionableRecommendation = {
        id: `REC_${String(recSeq++).padStart(3, '0')}`,
        sceneId: scene.sceneId,
        priority,
        regenerationLevel: lvl,
        regenerationLabel: REGENERATION_LEVEL_LABELS[lvl],
        issueSummary: `[continuity:${ci.entityId}.${ci.field}] ${ci.previousValue} -> ${ci.nextValue}`,
        why: ci.why,
        whatToChange: ci.whatToChange,
        affectedDownstreamSceneIds: plan.downstreamInvalidated,
      };
      sceneRecs.push(rec);
      allRecommendations.push(rec);
    }

    const validationStatus: SceneQAReport['validationStatus'] = visualInspection
      ? 'validated_full'
      : 'validated_phase1';

    sceneReports.push({
      sceneId: scene.sceneId,
      shotNumber: scene.shotNumber,
      kind: scene.kind,
      timeRange: { start: scene.start, end: scene.end, duration: scene.duration },
      validationStatus,
      associatedEventIds: linkedEventIds,
      associatedSegmentIds: linkedSegmentIds,
      storyboardIssues: sbIssues,
      visualInspection,
      continuityIssues,
      score,
      recommendations: sceneRecs,
      generatedFrames: scene.generatedFrames,
      referenceAssets: scene.referenceAssets,
    });
  }

  // Also capture unanchored storyboard issues (e.g., missing event with no overlapping scene)
  for (const iss of storyboardValidation.issues) {
    if (iss.sceneIds.length === 0 && !iss.exempted) {
      const lvl = recommendLevelForIssue(iss);
      allRecommendations.push({
        id: `REC_${String(recSeq++).padStart(3, '0')}`,
        sceneId: null,
        priority: iss.severity === 'critical' ? 'p0_blocker' : 'p1_high',
        regenerationLevel: lvl,
        regenerationLabel: REGENERATION_LEVEL_LABELS[lvl],
        issueSummary: iss.message,
        why: iss.why,
        whatToChange: iss.whatToChange,
        affectedDownstreamSceneIds: [],
      });
    }
  }

  const bandCounts: Record<ScoreBand, number> = {
    Excellent: 0,
    Good: 0,
    'Needs improvement': 0,
    Rejected: 0,
  };
  let scoreSum = 0;
  let confSum = 0;
  let criticalDefectsCount = 0;

  for (const sr of sceneReports) {
    bandCounts[sr.score.effectiveBand]++;
    scoreSum += sr.score.effectiveScore;
    confSum += sr.score.confidence.overall;
    criticalDefectsCount += sr.score.criticalDefects.filter((d) => !d.resolved).length;
  }

  const hasFullVisual = sceneReports.some((s) => s.validationStatus === 'validated_full');
  const readinessGate = evaluateReadinessGate({
    scenes: sceneReports,
    missingCriticalEventIds: storyboardValidation.missingCriticalEventIds,
    manualOverrides,
  });

  return {
    schemaVersion: '1.0.0',
    phase: hasFullVisual ? 'phase2_full_alignment' : 'phase1_storyboard_narration',
    episodeId,
    episodeTitle,
    generatedAt: new Date().toISOString(),
    durationSeconds,
    fps,
    animationCadence: '12 FPS on twos inside 24 FPS output',
    inputHashes: {
      storyConfigHash,
      narrationManifestHash,
    },
    summary: {
      totalScenes: sceneReports.length,
      totalNarrationSegments: narrationAnalysis.totalSegments,
      totalStoryEvents: narrationAnalysis.totalEvents,
      averageEffectiveScore:
        sceneReports.length > 0 ? Math.round(scoreSum / sceneReports.length) : 0,
      averageConfidence:
        sceneReports.length > 0
          ? Number((confSum / sceneReports.length).toFixed(3))
          : 0,
      bandCounts,
      criticalDefectsCount,
      cacheHits: narrationAnalysis.cacheHits,
      cacheMisses: narrationAnalysis.cacheMisses,
    },
    readinessGate,
    narrationAnalysis,
    storyboardValidation,
    scenes: sceneReports,
    recommendations: allRecommendations,
  };
}

export function writeQAReportJson(report: EpisodeQAReport, outputPath: string): void {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2), 'utf8');
}
