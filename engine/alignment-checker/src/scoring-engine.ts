// Deterministic Scoring Engine for Platform Zero Narration-Visual Alignment Checker.
// Locked weights:
//   - Narration relevance:     30%
//   - Action accuracy:         20%
//   - Character consistency:   15%
//   - Environment consistency: 15%
//   - Emotional alignment:     10%
//   - Visual storytelling:     10%
// Thresholds:
//   - 90-100: Excellent
//   - 80-89:  Good
//   - 65-79:  Needs improvement
//   - <65:    Rejected
// Critical defects ALWAYS override the weighted score to "Rejected" (capped <= 64).
import type {
  ConfidenceTracking,
  ContinuityIssue,
  CriticalDefect,
  ScoreBand,
  ScoreBreakdown,
  SceneScoreResult,
  StoryboardScene,
  StoryboardValidationIssue,
  StoryEvent,
  VisualInspectionResult,
} from './schemas.ts';
import { SCORE_THRESHOLDS, SCORE_WEIGHTS, validateScoreBreakdown } from './schemas.ts';

const CRITICAL_SCORE_CAP = 64;

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function classifyScoreBand(score: number): ScoreBand {
  if (score >= SCORE_THRESHOLDS.excellent) return 'Excellent';
  if (score >= SCORE_THRESHOLDS.good) return 'Good';
  if (score >= SCORE_THRESHOLDS.needsImprovement) return 'Needs improvement';
  return 'Rejected';
}

export function computeWeightedScore(breakdown: ScoreBreakdown): number {
  const check = validateScoreBreakdown(breakdown);
  if (!check.ok) {
    throw new Error(`Invalid score breakdown: ${check.errors.join('; ')}`);
  }

  const raw =
    breakdown.narrationRelevance * SCORE_WEIGHTS.narrationRelevance +
    breakdown.actionAccuracy * SCORE_WEIGHTS.actionAccuracy +
    breakdown.characterConsistency * SCORE_WEIGHTS.characterConsistency +
    breakdown.environmentConsistency * SCORE_WEIGHTS.environmentConsistency +
    breakdown.emotionalAlignment * SCORE_WEIGHTS.emotionalAlignment +
    breakdown.visualStorytelling * SCORE_WEIGHTS.visualStorytelling;

  return clampScore(raw);
}

export interface ScoreSceneInput {
  breakdown: ScoreBreakdown;
  criticalDefects?: CriticalDefect[];
  confidence: ConfidenceTracking;
}

/** Pure deterministic scorer: combines 6 weighted dimensions + critical defect override. */
export function scoreScene(sceneId: string, input: ScoreSceneInput): SceneScoreResult {
  const sanitized: ScoreBreakdown = {
    narrationRelevance: clampScore(input.breakdown.narrationRelevance),
    actionAccuracy: clampScore(input.breakdown.actionAccuracy),
    characterConsistency: clampScore(input.breakdown.characterConsistency),
    environmentConsistency: clampScore(input.breakdown.environmentConsistency),
    emotionalAlignment: clampScore(input.breakdown.emotionalAlignment),
    visualStorytelling: clampScore(input.breakdown.visualStorytelling),
  };

  const rawWeightedScore = computeWeightedScore(sanitized);
  const rawBand = classifyScoreBand(rawWeightedScore);
  const defects = input.criticalDefects ?? [];
  const unresolvedCritical = defects.filter((d) => !d.resolved);

  const overrideApplied = unresolvedCritical.length > 0;
  const effectiveScore = overrideApplied
    ? Math.min(rawWeightedScore, CRITICAL_SCORE_CAP)
    : rawWeightedScore;
  const effectiveBand: ScoreBand = overrideApplied ? 'Rejected' : rawBand;
  const overrideReason = overrideApplied
    ? `${unresolvedCritical.length} unresolved critical defect(s): ${unresolvedCritical.map((d) => d.code).join(', ')}`
    : null;

  return {
    sceneId,
    breakdown: sanitized,
    rawWeightedScore,
    effectiveScore,
    rawBand,
    effectiveBand,
    criticalDefects: defects,
    overrideApplied,
    overrideReason,
    confidence: {
      overall: Number(Math.max(0, Math.min(1, input.confidence.overall)).toFixed(3)),
      narrationConfidence: Number(
        Math.max(0, Math.min(1, input.confidence.narrationConfidence)).toFixed(3),
      ),
      visualConfidence:
        input.confidence.visualConfidence === null
          ? null
          : Number(Math.max(0, Math.min(1, input.confidence.visualConfidence)).toFixed(3)),
      source: input.confidence.source,
      notes: input.confidence.notes,
    },
  };
}

/**
 * Derives deterministic sub-scores from Phase 1 storyboard/narration alignment
 * (and automatically incorporates Phase 2 visual/continuity results when supplied).
 */
export function deriveSceneScore(params: {
  scene: StoryboardScene;
  linkedEvents: StoryEvent[];
  eventCoverageScores: number[];
  storyboardIssues: StoryboardValidationIssue[];
  visualInspection: VisualInspectionResult | null;
  continuityIssues: ContinuityIssue[];
  narrationConfidence: number;
}): SceneScoreResult {
  const {
    scene,
    linkedEvents,
    eventCoverageScores,
    storyboardIssues,
    visualInspection,
    continuityIssues,
    narrationConfidence,
  } = params;

  const isExemptSilenceOrCta = scene.exemptions.some(
    (e) => e.type === 'audience_cta' || e.type === 'intentional_silence',
  );

  // 1. Narration relevance (30%)
  let narrationRelevance = 100;
  if (linkedEvents.length > 0) {
    const avgCov =
      eventCoverageScores.reduce((sum, s) => sum + s, 0) / Math.max(1, eventCoverageScores.length);
    narrationRelevance = avgCov;
  } else if (!isExemptSilenceOrCta) {
    narrationRelevance = 60;
  }

  const effectiveEv = (ev: StoryEvent) => {
    const mode = scene.evidenceMode ?? 'literal';
    if (
      (mode === 'dramatic' || mode === 'symbolic' || mode === 'atmospheric') &&
      ev.dramaticAlternatives &&
      (!ev.evidenceModes || ev.evidenceModes.includes(mode))
    ) {
      return ev.dramaticAlternatives;
    }
    return ev;
  };

  // 2. Action accuracy (20%)
  const reqActions = new Set<string>();
  for (const ev of linkedEvents) {
    for (const a of effectiveEv(ev).actions) reqActions.add(a);
  }
  const missingActs = [...reqActions].filter((a) => !scene.expectedActions.includes(a));
  let actionAccuracy =
    reqActions.size === 0
      ? 100
      : ((reqActions.size - missingActs.length) / reqActions.size) * 100;

  // 3. Character consistency (15%)
  const reqChars = new Set<string>();
  for (const ev of linkedEvents) {
    for (const c of effectiveEv(ev).characters) {
      if (c !== 'passengers') reqChars.add(c);
    }
  }
  const missingChars = [...reqChars].filter((c) => !scene.expectedCharacters.includes(c));
  let characterConsistency =
    reqChars.size === 0
      ? 100
      : ((reqChars.size - missingChars.length) / reqChars.size) * 100;

  // 4. Environment consistency (15%)
  const reqEnvs = new Set<string>();
  for (const ev of linkedEvents) {
    for (const e of effectiveEv(ev).environments) reqEnvs.add(e);
  }
  let environmentConsistency =
    reqEnvs.size === 0 || reqEnvs.has(scene.environment) ? 100 : 45;

  // 5. Emotional alignment (10%)
  let emotionalAlignment = 100;
  if (linkedEvents.length > 0) {
    const matched = linkedEvents.filter((ev) => ev.emotionalState === scene.expectedEmotion).length;
    const partialMatch = linkedEvents.filter((ev) => {
      const pair = `${ev.emotionalState}|${scene.expectedEmotion}`;
      return (
        pair.includes('dread') && pair.includes('tense') ||
        pair.includes('ominous') && pair.includes('uneasy') ||
        pair.includes('somber') && pair.includes('calm') ||
        pair.includes('quiet_dread') && pair.includes('dread') ||
        pair.includes('eerily_calm') && pair.includes('tense') ||
        pair.includes('serious') && pair.includes('calm')
      );
    }).length;
    emotionalAlignment = ((matched + partialMatch * 0.65) / linkedEvents.length) * 100;
  }

  // 6. Visual storytelling (10%) — framing, refs present, props coverage, non-exempt pacing
  let visualStorytelling = 92;
  const reqProps = new Set<string>();
  for (const ev of linkedEvents) {
    for (const p of ev.props) reqProps.add(p);
  }
  const missingProps = [...reqProps].filter((p) => !scene.expectedProps.includes(p));
  if (missingProps.length > 0) {
    visualStorytelling -= Math.min(40, missingProps.length * 14);
  }
  if (scene.referenceAssets.length === 0 && scene.expectedCharacters.length > 0) {
    visualStorytelling -= 10;
  }
  const nonExemptPacingIssues = storyboardIssues.filter(
    (i) => !i.exempted && (i.type === 'pacing_too_fast' || i.type === 'pacing_too_slow'),
  );
  visualStorytelling -= nonExemptPacingIssues.length * 8;
  const underservedRev = storyboardIssues.filter((i) => !i.exempted && i.type === 'revelation_underserved');
  visualStorytelling -= underservedRev.length * 18;

  // Critical defect collection
  const criticalDefects: CriticalDefect[] = [];
  for (const sb of storyboardIssues) {
    if (!sb.exempted && sb.severity === 'critical') {
      criticalDefects.push({
        id: sb.id,
        source: 'storyboard',
        code: sb.type,
        description: sb.message,
        why: sb.why,
        whatToChange: sb.whatToChange,
        resolved: false,
      });
    }
  }

  // Incorporate Phase 2 visual inspection when present
  let visualConfidence: number | null = null;
  if (visualInspection) {
    visualConfidence = visualInspection.modelConfidence;
    narrationRelevance = (narrationRelevance + visualInspection.threeWay.narrationVsVisual.score) / 2;
    actionAccuracy = (actionAccuracy + visualInspection.threeWay.storyboardVsVisual.score) / 2;

    for (const d of visualInspection.defects) {
      if (d.resolved) continue;
      if (d.type === 'missing_character') characterConsistency -= d.severity === 'critical' ? 50 : 25;
      if (d.type === 'incorrect_location') environmentConsistency -= d.severity === 'critical' ? 55 : 30;
      if (d.type === 'incorrect_action') actionAccuracy -= d.severity === 'critical' ? 50 : 25;
      if (d.type === 'emotional_mismatch') emotionalAlignment -= d.severity === 'critical' ? 45 : 22;
      if (
        d.type === 'missing_prop' ||
        d.type === 'irrelevant_imagery' ||
        d.type === 'contradictory_visual' ||
        d.type === 'floating_character' ||
        d.type === 'sinking_character' ||
        d.type === 'prop_clipping' ||
        d.type === 'out_of_frame_crop' ||
        d.type === 'hud_or_caption_overlap' ||
        d.type === 'proportion_distortion' ||
        d.type === 'premature_reveal' ||
        d.type === 'frozen_frame'
      ) {
        visualStorytelling -= d.severity === 'critical' ? 45 : d.severity === 'major' ? 20 : 8;
      }
      if (d.severity === 'critical') {
        criticalDefects.push({
          id: d.id,
          source: 'visual',
          code: d.type,
          description: d.evidence,
          why: d.why,
          whatToChange: d.whatToChange,
          resolved: false,
        });
      }
    }
  }

  // Incorporate Phase 2 continuity issues when present
  for (const ci of continuityIssues) {
    if (ci.resolved) continue;
    if (ci.entityType === 'character') characterConsistency -= ci.severity === 'critical' ? 45 : 20;
    if (ci.entityType === 'environment' || ci.entityType === 'lighting') {
      environmentConsistency -= ci.severity === 'critical' ? 45 : 20;
    }
    if (ci.entityType === 'prop') visualStorytelling -= ci.severity === 'critical' ? 35 : 15;
    if (ci.severity === 'critical') {
      criticalDefects.push({
        id: ci.id,
        source: 'continuity',
        code: `continuity_${ci.entityType}_${ci.field}`,
        description: `${ci.entityId}.${ci.field} jumped from "${ci.previousValue}" to "${ci.nextValue}"`,
        why: ci.why,
        whatToChange: ci.whatToChange,
        resolved: false,
      });
    }
  }

  const overallConfidence =
    visualConfidence === null
      ? narrationConfidence * 0.85 // honest Phase 1 ceiling: no visual pass yet
      : (narrationConfidence + visualConfidence) / 2;

  return scoreScene(scene.sceneId, {
    breakdown: {
      narrationRelevance,
      actionAccuracy,
      characterConsistency,
      environmentConsistency,
      emotionalAlignment,
      visualStorytelling,
    },
    criticalDefects,
    confidence: {
      overall: overallConfidence,
      narrationConfidence,
      visualConfidence,
      source: visualConfidence === null ? 'deterministic_phase1' : 'hybrid_phase2',
      notes:
        visualConfidence === null
          ? 'Phase 1 evaluates narration vs. storyboard metadata only; generated frames await Phase 2 VLM inspection.'
          : 'Hybrid confidence combining narration analyzer and vision-language model inspection.',
    },
  });
}
