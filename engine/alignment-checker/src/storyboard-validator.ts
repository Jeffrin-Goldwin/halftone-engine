// Storyboard Validator: event coverage, chronological order, missing events,
// redundant scenes (respecting stylistic repetition & visual metaphor exemptions),
// shot diversity, narrative progression, pacing, and key revelations.
import type {
  EventCoverageLink,
  NarrationAnalysisResult,
  StoryboardScene,
  StoryboardValidationIssue,
  StoryboardValidationResult,
  StoryEvent,
} from './schemas.ts';

function overlapSeconds(aStart: number, aEnd: number, bStart: number, bEnd: number): number {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Number((((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2).toFixed(2))
    : Number((sorted[mid] ?? 0).toFixed(2));
}

/** Evaluates how well a single storyboard scene covers a single story event (0..100). */
function computePairCoverage(
  event: StoryEvent,
  scene: StoryboardScene,
): {
  score: number;
  missingCharacters: string[];
  missingActions: string[];
  missingProps: string[];
  missingEnvironments: string[];
  evidenceModeUsed: NonNullable<StoryboardScene['evidenceMode']>;
} {
  const overlap = overlapSeconds(event.start, event.end, scene.start, scene.end);
  const evDur = Math.max(0.05, event.end - event.start);
  const timeMatch = Math.min(1, overlap / evDur);

  const requestedMode = scene.evidenceMode ?? 'literal';
  const useDramaticAlt =
    (requestedMode === 'dramatic' || requestedMode === 'symbolic' || requestedMode === 'atmospheric') &&
    Boolean(event.dramaticAlternatives) &&
    (!event.evidenceModes || event.evidenceModes.includes(requestedMode));

  const reqChars = useDramaticAlt ? event.dramaticAlternatives!.characters : event.characters;
  const reqActs = useDramaticAlt ? event.dramaticAlternatives!.actions : event.actions;
  const reqProps = useDramaticAlt ? event.dramaticAlternatives!.props : event.props;
  const reqEnvs = useDramaticAlt ? event.dramaticAlternatives!.environments : event.environments;

  const missingCharacters = reqChars.filter(
    (c) => c !== 'passengers' && !scene.expectedCharacters.includes(c),
  );
  const missingActions = reqActs.filter((a) => !scene.expectedActions.includes(a));
  const missingProps = reqProps.filter((p) => !scene.expectedProps.includes(p));
  const missingEnvironments = reqEnvs.filter((e) => e !== scene.environment);

  const charTotal = reqChars.filter((c) => c !== 'passengers').length;
  const charScore = charTotal === 0 ? 1 : (charTotal - missingCharacters.length) / charTotal;

  const actTotal = reqActs.length;
  const actScore = actTotal === 0 ? 1 : (actTotal - missingActions.length) / actTotal;

  const propTotal = reqProps.length;
  const propScore = propTotal === 0 ? 1 : (propTotal - missingProps.length) / propTotal;

  const envTotal = reqEnvs.length;
  const envScore = envTotal === 0 ? 1 : (envTotal - missingEnvironments.length) / envTotal;

  // Weighted match: timing establishes primary pairing; entities confirm visual fidelity.
  // Crucial guard: never let timestamp overlap alone mask an unrelated scene with zero entity matches.
  const entityDenominator =
    (propTotal > 0 ? 0.35 : 0) +
    (actTotal > 0 ? 0.30 : 0) +
    (charTotal > 0 ? 0.20 : 0) +
    (envTotal > 0 ? 0.15 : 0);

  const entityWeighted =
    entityDenominator > 0
      ? ((propTotal > 0 ? propScore * 0.35 : 0) +
          (actTotal > 0 ? actScore * 0.30 : 0) +
          (charTotal > 0 ? charScore * 0.20 : 0) +
          (envTotal > 0 ? envScore * 0.15 : 0)) /
        entityDenominator
      : 1;

  const raw =
    entityDenominator > 0 && entityWeighted === 0
      ? Math.min(0.25, timeMatch * 0.25)
      : timeMatch * 0.30 + entityWeighted * 0.70;

  return {
    score: Math.round(raw * 100),
    missingCharacters,
    missingActions,
    missingProps,
    missingEnvironments,
    evidenceModeUsed: useDramaticAlt ? requestedMode : (event.evidenceModes?.includes('informational') && requestedMode === 'informational' ? 'informational' : requestedMode),
  };
}

export interface StoryboardValidatorOptions {
  /** Minimum duration before flagging non-cutaway pacing issues (seconds). */
  minShotDurationSec?: number;
  /** Maximum duration for non-exempted shots before flagging static pacing (seconds). */
  maxShotDurationSec?: number;
  /** Minimum event coverage score to consider an event "covered". */
  coveredThreshold?: number;
  /** Minimum event coverage score to consider an event "partial" (below = missing). */
  partialThreshold?: number;
}

export function validateStoryboard(
  episodeId: string,
  narration: NarrationAnalysisResult,
  scenes: StoryboardScene[],
  options: StoryboardValidatorOptions = {},
): StoryboardValidationResult {
  const minDur = options.minShotDurationSec ?? 1.2;
  const maxDur = options.maxShotDurationSec ?? 12.0;
  const coveredThreshold = options.coveredThreshold ?? 75;
  const partialThreshold = options.partialThreshold ?? 40;

  const issues: StoryboardValidationIssue[] = [];
  let issueSeq = 1;
  const nextIssueId = (prefix: string) => `${prefix}_${String(issueSeq++).padStart(3, '0')}`;

  const sortedScenes = [...scenes].sort((a, b) => a.start - b.start);
  const sceneEventMap: Record<string, string[]> = {};
  for (const s of scenes) sceneEventMap[s.sceneId] = [];

  const eventLinks: EventCoverageLink[] = [];
  const missingCriticalEventIds: string[] = [];

  let lastPrimarySceneIdx = -1;
  let chronologicalOrderValid = true;
  let revelationTotal = 0;
  let revelationServed = 0;

  // 1. Event-to-scene association & coverage checks
  for (const event of narration.events) {
    if (event.isRevelation) revelationTotal++;

    const strictOverlaps = sortedScenes.filter(
      (s) => overlapSeconds(event.start, event.end, s.start, s.end) > 0.25,
    );
    const overlappingScenes =
      strictOverlaps.length > 0
        ? strictOverlaps
        : sortedScenes.filter((s) => overlapSeconds(event.start, event.end, s.start, s.end) > 0.05);
    const candidateScenes = overlappingScenes.length > 0 ? overlappingScenes : sortedScenes;

    let bestScene: StoryboardScene | null = null;
    let bestEval: ReturnType<typeof computePairCoverage> = {
      score: 0,
      missingCharacters: event.characters.filter((c) => c !== 'passengers'),
      missingActions: [...event.actions],
      missingProps: [...event.props],
      missingEnvironments: [...event.environments],
      evidenceModeUsed: 'literal',
    };

    for (const sc of candidateScenes) {
      const ev = computePairCoverage(event, sc);
      if (ev.score > bestEval.score) {
        bestEval = ev;
        bestScene = sc;
      }
    }

    const matchedSceneIds = overlappingScenes.map((s) => s.sceneId);
    if (bestScene && matchedSceneIds.length === 0 && bestEval.score >= partialThreshold) {
      matchedSceneIds.push(bestScene.sceneId);
    }

    for (const sid of matchedSceneIds) {
      sceneEventMap[sid]?.push(event.id);
    }

    const status: EventCoverageLink['status'] =
      bestEval.score >= coveredThreshold
        ? 'covered'
        : bestEval.score >= partialThreshold
          ? 'partial'
          : 'missing';

    eventLinks.push({
      eventId: event.id,
      segmentId: event.segmentId,
      importance: event.narrativeImportance,
      matchedSceneIds,
      primarySceneId: bestScene?.sceneId ?? null,
      coverageScore: bestEval.score,
      missingCharacters: bestEval.missingCharacters,
      missingActions: bestEval.missingActions,
      missingProps: bestEval.missingProps,
      missingEnvironments: bestEval.missingEnvironments,
      status,
      evidenceModeUsed: bestEval.evidenceModeUsed,
    });

    if (status === 'missing') {
      const isCrit = event.narrativeImportance === 'critical';
      if (isCrit) missingCriticalEventIds.push(event.id);
      issues.push({
        id: nextIssueId('SB_MISS'),
        type: 'missing_event',
        severity: isCrit ? 'critical' : event.narrativeImportance === 'high' ? 'major' : 'minor',
        sceneIds: bestScene ? [bestScene.sceneId] : [],
        eventIds: [event.id],
        message: `Story event "${event.summary}" has insufficient storyboard coverage (${bestEval.score}/100).`,
        why: `Missing visual grounding — characters: [${bestEval.missingCharacters.join(', ') || 'none'}], actions: [${bestEval.missingActions.join(', ') || 'none'}], props: [${bestEval.missingProps.join(', ') || 'none'}], env: [${bestEval.missingEnvironments.join(', ') || 'none'}].`,
        whatToChange: bestScene
          ? `Update scene ${bestScene.sceneId} storyboard spec (or add a dedicated insert shot) to depict: ${event.text}`
          : `Insert a new storyboard shot covering [${event.start}s–${event.end}s] for: ${event.text}`,
        exempted: false,
      });
    } else if (status === 'partial') {
      const gaps: string[] = [];
      if (bestEval.missingCharacters.length > 0) gaps.push(`characters(${bestEval.missingCharacters.join(',')})`);
      if (bestEval.missingActions.length > 0) gaps.push(`actions(${bestEval.missingActions.join(',')})`);
      if (bestEval.missingProps.length > 0) gaps.push(`props(${bestEval.missingProps.join(',')})`);
      if (bestEval.missingEnvironments.length > 0) gaps.push(`env(${bestEval.missingEnvironments.join(',')})`);

      issues.push({
        id: nextIssueId('SB_PART'),
        type: 'partial_event_coverage',
        severity: event.narrativeImportance === 'critical' ? 'major' : 'minor',
        sceneIds: matchedSceneIds.length > 0 ? matchedSceneIds : bestScene ? [bestScene.sceneId] : [],
        eventIds: [event.id],
        message: `Story event "${event.summary}" is only partially represented (${bestEval.score}/100).`,
        why: `Storyboard scene matches timing but omits: ${gaps.join(', ') || 'required evidence'}.`,
        whatToChange: `Add missing visual elements (${gaps.join(', ')}) to ${bestScene?.sceneId ?? 'the aligned shot'} so the beat reads clearly even with sound off.`,
        exempted: false,
      });
    }

    // 2. Chronological order check
    if (bestScene && status !== 'missing') {
      const primaryIdx = sortedScenes.findIndex((s) => s.sceneId === bestScene!.sceneId);
      if (primaryIdx !== -1 && primaryIdx < lastPrimarySceneIdx) {
        chronologicalOrderValid = false;
        issues.push({
          id: nextIssueId('SB_ORDER'),
          type: 'chronological_order',
          severity: 'major',
          sceneIds: [bestScene.sceneId],
          eventIds: [event.id],
          message: `Event ${event.id} maps out of chronological order to earlier scene ${bestScene.sceneId}.`,
          why: `Narration event #${event.orderIndex + 1} (${event.start}s–${event.end}s) resolved to shot index ${primaryIdx + 1}, before prior event's shot index ${lastPrimarySceneIdx + 1}.`,
          whatToChange: `Reorder the shot timeline or adjust narration timestamps so scene order matches narrative progression.`,
          exempted: false,
        });
      } else if (primaryIdx > lastPrimarySceneIdx) {
        lastPrimarySceneIdx = primaryIdx;
      }
    }

    // 3. Key revelation staging check
    if (event.isRevelation) {
      const isMarkedRevelation = overlappingScenes.some((s) => s.isRevelationShot);
      const hasStrongFraming = overlappingScenes.some((s) =>
        s.framing === 'close_up' || s.framing === 'macro' || s.framing === 'split_panel' || s.duration >= 2.2,
      );
      if (isMarkedRevelation && hasStrongFraming && status !== 'missing') {
        revelationServed++;
      } else {
        issues.push({
          id: nextIssueId('SB_REV'),
          type: 'revelation_underserved',
          severity: 'major',
          sceneIds: matchedSceneIds,
          eventIds: [event.id],
          message: `Key revelation "${event.summary}" may lack dedicated reveal staging.`,
          why: isMarkedRevelation
            ? `Reveal shot exists, but framing/duration or event coverage (${bestEval.score}/100) is weak.`
            : `None of the overlapping scenes are flagged as a dedicated revelation shot.`,
          whatToChange: `Give "${event.summary}" a dedicated close-up/macro/reveal beat with readable hold time (>= 2.2s) and clear visual emphasis.`,
          exempted: false,
        });
      }
    }
  }

  // 4. Scene-level checks: redundancy (w/ exemptions), diversity, pacing, progression
  let prevKind: string | null = null;
  let sameKindRun = 0;

  for (const scene of sortedScenes) {
    const linkedEvents = sceneEventMap[scene.sceneId] ?? [];
    const exemptRepeat = scene.exemptions.find(
      (ex) => ex.type === 'stylistic_repetition' || ex.type === 'visual_metaphor' || ex.type === 'audience_cta',
    );

    // Unmapped scene (zero narration events)
    if (linkedEvents.length === 0) {
      const isExempt = scene.exemptions.length > 0;
      issues.push({
        id: nextIssueId('SB_UNMAP'),
        type: isExempt ? 'redundant_scene' : 'unmapped_scene',
        severity: isExempt ? 'info' : 'minor',
        sceneIds: [scene.sceneId],
        eventIds: [],
        message: `Scene ${scene.sceneId} (${scene.kind}) has no directly overlapping narration events.`,
        why: isExempt
          ? `Exempted: ${scene.exemptions.map((e) => e.reason).join(' ')}`
          : `No narration segment overlaps [${scene.start}s–${scene.end}s]; verify whether this is intentional breathing room or filler.`,
        whatToChange: isExempt
          ? 'No change required (intentional serialized beat).'
          : `Either trim dead air, mark an intentional silence/metaphor exemption, or bind a visual storytelling cue.`,
        exempted: isExempt,
        exemptionReason: isExempt ? scene.exemptions.map((e) => e.reason).join(' ') : undefined,
      });
    }

    // Consecutive identical shot kind (shot diversity check)
    if (scene.kind === prevKind) {
      sameKindRun++;
      if (sameKindRun >= 2) {
        issues.push({
          id: nextIssueId('SB_DIV'),
          type: exemptRepeat ? 'redundant_scene' : 'low_shot_diversity',
          severity: exemptRepeat ? 'info' : 'minor',
          sceneIds: [scene.sceneId],
          eventIds: linkedEvents,
          message: `Repeated shot kind "${scene.kind}" appears consecutively.`,
          why: exemptRepeat
            ? `Exempted stylistic motif: ${exemptRepeat.reason}`
            : `Repeating the exact same visual template back-to-back weakens visual variety.`,
          whatToChange: exemptRepeat
            ? 'No change required (deliberate stylistic repetition).'
            : `Vary framing, camera angle, or insert panel type to maintain visual reset cadence.`,
          exempted: Boolean(exemptRepeat),
          exemptionReason: exemptRepeat?.reason,
        });
      }
    } else {
      prevKind = scene.kind;
      sameKindRun = 1;
    }

    // Pacing checks (respecting stylistic repetition / rulebook exemptions)
    if (scene.duration < minDur) {
      issues.push({
        id: nextIssueId('SB_PACE'),
        type: 'pacing_too_fast',
        severity: 'minor',
        sceneIds: [scene.sceneId],
        eventIds: linkedEvents,
        message: `Scene ${scene.sceneId} duration (${scene.duration}s) is shorter than ${minDur}s minimum.`,
        why: `Very short shots risk unreadable captions or props on vertical 9:16 mobile screens.`,
        whatToChange: `Extend shot duration or ensure the visual cue is a simple graphic impact flash.`,
        exempted: false,
      });
    } else if (scene.duration > maxDur && !exemptRepeat) {
      issues.push({
        id: nextIssueId('SB_PACE'),
        type: 'pacing_too_slow',
        severity: 'minor',
        sceneIds: [scene.sceneId],
        eventIds: linkedEvents,
        message: `Scene ${scene.sceneId} runs ${scene.duration}s (> ${maxDur}s threshold).`,
        why: `Long unsegmented shots can stall narrative progression and visual momentum on 9:16 short-form video.`,
        whatToChange: `Split into sub-beats (e.g. establishing -> reaction insert -> detail macro) or document a stylistic hold exemption.`,
        exempted: false,
      });
    } else if (scene.duration > maxDur && exemptRepeat) {
      issues.push({
        id: nextIssueId('SB_PACE'),
        type: 'pacing_too_slow',
        severity: 'info',
        sceneIds: [scene.sceneId],
        eventIds: linkedEvents,
        message: `Scene ${scene.sceneId} runs ${scene.duration}s (exempted sequential format).`,
        why: `Exempted: ${exemptRepeat.reason}`,
        whatToChange: `Keep internal visual resets active (e.g. animated rule mini-panels every ~4-5s) so viewer retention stays high.`,
        exempted: true,
        exemptionReason: exemptRepeat.reason,
      });
    }
  }

  // 5. Narrative progression check (non-increasing timestamps or empty gap check)
  for (let i = 1; i < sortedScenes.length; i++) {
    const prev = sortedScenes[i - 1]!;
    const curr = sortedScenes[i]!;
    if (curr.start < prev.end - 0.01) {
      issues.push({
        id: nextIssueId('SB_PROG'),
        type: 'weak_narrative_progression',
        severity: 'major',
        sceneIds: [prev.sceneId, curr.sceneId],
        eventIds: [],
        message: `Timeline overlap between ${prev.sceneId} (ends ${prev.end}s) and ${curr.sceneId} (starts ${curr.start}s).`,
        why: `Overlapping shot windows cause ambiguous deterministic frame evaluation.`,
        whatToChange: `Set ${curr.sceneId}.start = ${prev.end} so shot ranges partition the episode cleanly.`,
        exempted: false,
      });
    }
  }

  const durations = sortedScenes.map((s) => s.duration);
  const meanDur =
    durations.length > 0
      ? Number((durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(2))
      : 0;
  const uniqueKinds = new Set(sortedScenes.map((s) => s.kind)).size;
  const coveredEvents = eventLinks.filter((l) => l.status === 'covered').length;
  const partialEvents = eventLinks.filter((l) => l.status === 'partial').length;
  const missingEvents = eventLinks.filter((l) => l.status === 'missing').length;
  const exemptedFindingsCount = issues.filter((i) => i.exempted).length;

  return {
    episodeId,
    totalEvents: narration.events.length,
    coveredEvents,
    partialEvents,
    missingEvents,
    missingCriticalEventIds,
    eventLinks,
    sceneEventMap,
    issues,
    exemptedFindingsCount,
    metrics: {
      eventCoverageRatio:
        narration.events.length > 0
          ? Number((coveredEvents / narration.events.length).toFixed(3))
          : 1,
      chronologicalOrderValid,
      uniqueShotKindRatio:
        sortedScenes.length > 0 ? Number((uniqueKinds / sortedScenes.length).toFixed(3)) : 1,
      meanShotDurationSec: meanDur,
      medianShotDurationSec: median(durations),
      revelationCoverageRatio:
        revelationTotal > 0 ? Number((revelationServed / revelationTotal).toFixed(3)) : 1,
    },
  };
}
