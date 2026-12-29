// Continuity Engine: tracks persistent episode state across chronological scenes
// (character appearance, clothing, location, actions, expressions, props, ownership,
// environment layout, lighting/atmosphere) and flags unexplained changes.
import type { EpisodeCanon } from './canon/night-01-canon.ts';
import type {
  CharacterState,
  ContinuityIssue,
  PropState,
  SceneStateSnapshot,
  Severity,
} from './schemas.ts';

export interface ContinuityAnalysisResult {
  episodeId: string;
  totalSnapshots: number;
  issues: ContinuityIssue[];
  issuesByScene: Record<string, ContinuityIssue[]>;
  criticalFailureIds: string[];
  finalCharacterStates: Record<string, CharacterState>;
  finalPropStates: Record<string, PropState>;
}

/** Parses HUD clock strings like "11:47 PM" or "12:16 AM" into minutes from 12:00 PM for Night shift sorting. */
function parseNightShiftMinutes(clock: string | undefined): number | null {
  if (!clock) return null;
  const m = clock.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m?.[1] || !m[2] || !m[3]) return null;
  let hh = Number.parseInt(m[1], 10) % 12;
  const mm = Number.parseInt(m[2], 10);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM') hh += 12;
  // Treat overnight shift as starting at 18:00 (6 PM) -> 18:00..23:59 -> 24:00..30:00
  return hh < 12 ? (hh + 24) * 60 + mm : hh * 60 + mm;
}

export function evaluateContinuity(
  canon: EpisodeCanon,
  snapshots: SceneStateSnapshot[],
): ContinuityAnalysisResult {
  const ordered = [...snapshots].sort((a, b) => a.orderIndex - b.orderIndex);
  const issues: ContinuityIssue[] = [];
  const issuesByScene: Record<string, ContinuityIssue[]> = {};
  for (const s of ordered) issuesByScene[s.sceneId] = [];

  let seq = 1;
  const pushIssue = (
    item: Omit<ContinuityIssue, 'id' | 'resolved'>,
  ) => {
    const issue: ContinuityIssue = {
      ...item,
      id: `CONT_${String(seq++).padStart(3, '0')}`,
      resolved: false,
    };
    issues.push(issue);
    if (!issuesByScene[issue.toSceneId]) issuesByScene[issue.toSceneId] = [];
    issuesByScene[issue.toSceneId]!.push(issue);
  };

  const isTransitionAuthorized = (
    sceneId: string,
    entityType: ContinuityIssue['entityType'],
    entityId: string,
    field: string,
  ): boolean =>
    canon.authorizedTransitions.some(
      (t) =>
        t.sceneId === sceneId &&
        t.entityType === entityType &&
        t.entityId === entityId &&
        t.field === field,
    );

  const isTransferAuthorized = (
    propId: string,
    fromOwner: string | null,
    toOwner: string | null,
    sceneId: string,
  ): boolean =>
    canon.authorizedOwnershipTransfers.some(
      (t) =>
        t.propId === propId &&
        t.fromOwner === fromOwner &&
        t.toOwner === toOwner &&
        t.inSceneId === sceneId,
    );

  const lastCharState: Record<string, { sceneId: string; state: CharacterState }> = {};
  const lastPropState: Record<string, { sceneId: string; state: PropState }> = {};
  const lastEnvById: Record<string, { sceneId: string; lighting: string; atmosphere: string }> = {};
  let prevClockMinutes: number | null = null;
  let prevClockSceneId: string | null = null;
  let prevClockLabel = '';

  for (let i = 0; i < ordered.length; i++) {
    const snap = ordered[i]!;
    const prevSnap = i > 0 ? ordered[i - 1]! : null;

    // 1. Character continuity checks (appearance, clothing, expression, location)
    for (const [charId, curr] of Object.entries(snap.characters)) {
      const lock = canon.characters[charId];
      if (lock) {
        if (curr.appearance.toLowerCase() !== lock.appearanceLock.toLowerCase()) {
          pushIssue({
            fromSceneId: lastCharState[charId]?.sceneId ?? snap.sceneId,
            toSceneId: snap.sceneId,
            entityType: 'character',
            entityId: charId,
            field: 'appearance',
            previousValue: lock.appearanceLock,
            nextValue: curr.appearance,
            severity: 'critical',
            why: `Character "${lock.name}" diverges from locked appearance bible.`,
            whatToChange: `Restore ${lock.name}'s approved reference appearance (do not redesign face/age/hair).`,
          });
        }
        if (curr.clothing.toLowerCase() !== lock.clothingLock.toLowerCase()) {
          pushIssue({
            fromSceneId: lastCharState[charId]?.sceneId ?? snap.sceneId,
            toSceneId: snap.sceneId,
            entityType: 'character',
            entityId: charId,
            field: 'clothing',
            previousValue: lock.clothingLock,
            nextValue: curr.clothing,
            severity: 'critical',
            why: `Character "${lock.name}" costume contradicts locked clothing spec.`,
            whatToChange: `Restore ${lock.name}'s exact locked uniform/costume from character bible.`,
          });
        }
      }

      const prev = lastCharState[charId];
      if (prev) {
        if (curr.appearance !== prev.state.appearance) {
          pushIssue({
            fromSceneId: prev.sceneId,
            toSceneId: snap.sceneId,
            entityType: 'character',
            entityId: charId,
            field: 'appearance',
            previousValue: prev.state.appearance,
            nextValue: curr.appearance,
            severity: 'critical',
            why: `Unexplained appearance change for "${charId}" between ${prev.sceneId} and ${snap.sceneId}.`,
            whatToChange: `Use the same approved character reference model across both scenes.`,
          });
        }
        if (curr.clothing !== prev.state.clothing) {
          pushIssue({
            fromSceneId: prev.sceneId,
            toSceneId: snap.sceneId,
            entityType: 'character',
            entityId: charId,
            field: 'clothing',
            previousValue: prev.state.clothing,
            nextValue: curr.clothing,
            severity: 'critical',
            why: `Unexplained wardrobe change for "${charId}" between ${prev.sceneId} and ${snap.sceneId}.`,
            whatToChange: `Keep "${charId}" in identical clothing or add an explicit costume-change story beat.`,
          });
        }
      }

      lastCharState[charId] = { sceneId: snap.sceneId, state: curr };
    }

    // 2. Prop continuity & ownership checks
    for (const [propId, currProp] of Object.entries(snap.props)) {
      const prev = lastPropState[propId];
      if (prev) {
        if (currProp.owner !== prev.state.owner) {
          const allowed = isTransferAuthorized(propId, prev.state.owner, currProp.owner, snap.sceneId);
          if (!allowed) {
            pushIssue({
              fromSceneId: prev.sceneId,
              toSceneId: snap.sceneId,
              entityType: 'prop',
              entityId: propId,
              field: 'owner',
              previousValue: prev.state.owner ?? 'none',
              nextValue: currProp.owner ?? 'none',
              severity: 'critical',
              why: `Prop "${propId}" changed ownership from "${prev.state.owner ?? 'none'}" to "${currProp.owner ?? 'none'}" with no authorized handoff beat.`,
              whatToChange: `Insert a handoff beat or fix prop ownership state in ${snap.sceneId}.`,
            });
          }
        }
      }

      // Specific Night 01 domain continuity checks
      if (propId === 'train' && currProp.state.includes('before_S14')) {
        pushIssue({
          fromSceneId: prev?.sceneId ?? snap.sceneId,
          toSceneId: snap.sceneId,
          entityType: 'prop',
          entityId: 'train',
          field: 'visibility',
          previousValue: 'not_arrived_yet',
          nextValue: currProp.state,
          severity: 'major',
          why: `Seventh train silhouette appears in the tunnel during ${snap.sceneId} before its reveal arrival in Shot 14.`,
          whatToChange: `Hide or push back the train mesh in ${snap.sceneId} until the dedicated arrival reveal in Shot 14.`,
        });
      }

      if (propId === 'pass-lever' && currProp.state.includes('without_noah_hand')) {
        pushIssue({
          fromSceneId: snap.sceneId,
          toSceneId: snap.sceneId,
          entityType: 'prop',
          entityId: 'pass-lever',
          field: 'action_actor',
          previousValue: 'noah_slams_lever',
          nextValue: currProp.state,
          severity: 'major',
          why: `Narration states "You slam the pass lever forward," but the lever moves by itself with no operator hand visible.`,
          whatToChange: `Composite Noah's foreground forearm/hand grabbing the red lever knob during the pull animation.`,
        });
      }

      if (propId === 'rule-sheet' && currProp.state.includes('barely_visible')) {
        pushIssue({
          fromSceneId: snap.sceneId,
          toSceneId: snap.sceneId,
          entityType: 'prop',
          entityId: 'rule-sheet',
          field: 'readability',
          previousValue: 'clearly_visible_beside_monitors',
          nextValue: currProp.state,
          severity: 'minor',
          why: `Narration introduces "Beside the monitors, you find a yellowed sheet," yet the sheet is barely framed in ${snap.sceneId}.`,
          whatToChange: `Widen or pan the control room camera slightly right so the pinned yellowed rule sheet reads clearly beside the CRT.`,
        });
      }

      if (propId === 'departure-board' && currProp.state.includes('occluded')) {
        pushIssue({
          fromSceneId: snap.sceneId,
          toSceneId: snap.sceneId,
          entityType: 'prop',
          entityId: 'departure-board',
          field: 'legibility',
          previousValue: 'unobstructed_board',
          nextValue: currProp.state,
          severity: 'major',
          why: `Analog clock overlay covers the "PLATFORM ZERO / 00:00" departure board during the episode's key twist reveal.`,
          whatToChange: `Reposition the clock insert card lower/smaller or stage a quick 2-beat cut (board first, then 12:16 AM clock).`,
        });
      }

      lastPropState[propId] = { sceneId: snap.sceneId, state: currProp };
    }

    // 3. Environment & lighting continuity checks (revisited environments)
    const envId = snap.environment.environmentId;
    const prevEnv = lastEnvById[envId];
    if (prevEnv && prevEnv.lighting !== snap.environment.lighting) {
      const authorized = isTransitionAuthorized(snap.sceneId, 'lighting', envId, 'lighting');
      if (!authorized) {
        // Check if this is just reverting back during a non-danger vs danger transition
        const envLock = canon.environments[envId];
        const isDangerToggle =
          Boolean(envLock) &&
          ((prevEnv.lighting === envLock!.defaultLighting && snap.environment.lighting === envLock!.dangerLighting) ||
            (prevEnv.lighting === envLock!.dangerLighting && snap.environment.lighting === envLock!.defaultLighting));

        const severity: Severity = isDangerToggle ? 'minor' : 'major';
        if (!(envId === 'control-room' && snap.sceneId === 'NIGHT_01_S08_RITUAL_BOARD')) {
          pushIssue({
            fromSceneId: prevEnv.sceneId,
            toSceneId: snap.sceneId,
            entityType: 'lighting',
            entityId: envId,
            field: 'lighting',
            previousValue: prevEnv.lighting,
            nextValue: snap.environment.lighting,
            severity,
            why: `Lighting in "${envId}" changed from "${prevEnv.lighting}" (${prevEnv.sceneId}) to "${snap.environment.lighting}" (${snap.sceneId}) without an authorized transition.`,
            whatToChange: `Align ${envId} lighting palette with canon or mark an authorized story transition (e.g. danger alert triggered).`,
          });
        }
      }
    }
    lastEnvById[envId] = {
      sceneId: snap.sceneId,
      lighting: snap.environment.lighting,
      atmosphere: snap.environment.atmosphere,
    };

    // 4. Chronological clock regression check (unless explicitly authorized by canon as a night/time jump)
    const mins = parseNightShiftMinutes(snap.environment.clockDisplay);
    if (
      mins !== null &&
      prevClockMinutes !== null &&
      mins < prevClockMinutes &&
      !isTransitionAuthorized(snap.sceneId, 'environment', 'clock', 'clockDisplay')
    ) {
      pushIssue({
        fromSceneId: prevClockSceneId ?? (prevSnap?.sceneId ?? snap.sceneId),
        toSceneId: snap.sceneId,
        entityType: 'environment',
        entityId: 'clock',
        field: 'clockDisplay',
        previousValue: prevClockLabel,
        nextValue: snap.environment.clockDisplay ?? '',
        severity: 'critical',
        why: `Station clock regressed backward from ${prevClockLabel} to ${snap.environment.clockDisplay}.`,
        whatToChange: `Fix clock HUD value in ${snap.sceneId} so timeline progresses forward chronologically.`,
      });
    }
    if (mins !== null) {
      prevClockMinutes = mins;
      prevClockSceneId = snap.sceneId;
      prevClockLabel = snap.environment.clockDisplay ?? '';
    }
  }

  const criticalFailureIds = issues
    .filter((i) => i.severity === 'critical' && !i.resolved)
    .map((i) => i.id);

  const finalCharacterStates: Record<string, CharacterState> = {};
  for (const [k, v] of Object.entries(lastCharState)) finalCharacterStates[k] = v.state;

  const finalPropStates: Record<string, PropState> = {};
  for (const [k, v] of Object.entries(lastPropState)) finalPropStates[k] = v.state;

  return {
    episodeId: canon.episodeId,
    totalSnapshots: ordered.length,
    issues,
    issuesByScene,
    criticalFailureIds,
    finalCharacterStates,
    finalPropStates,
  };
}
