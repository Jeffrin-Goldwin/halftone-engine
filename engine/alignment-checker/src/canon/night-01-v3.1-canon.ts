// Platform Zero Night 01 v3.1 Continuity Canon & Observed State Authority.
// Reflects actual fixed frames in Trial/Platform Zero/night1-animatic-v3.1/qc/v31_grid_1.jpg & v31_grid_2.jpg.
// Preserves night-01 and night-01-v3 canon files completely untouched.
import type { SceneStateSnapshot } from '../schemas.ts';
import type { EpisodeCanon } from './night-01-canon.ts';
import { NIGHT_01_CANON } from './night-01-canon.ts';
import { buildNight01V3ObservedStates, NIGHT_01_V3_CANON } from './night-01-v3-canon.ts';

export const NIGHT_01_V31_CANON: EpisodeCanon = {
  ...NIGHT_01_V3_CANON,
  episodeId: 'night-01-v3.1',
  authorizedOwnershipTransfers: NIGHT_01_V3_CANON.authorizedOwnershipTransfers.map((t) => ({
    ...t,
    inSceneId: t.inSceneId.replace('NIGHT_01_V3_', 'NIGHT_01_V3_1_'),
  })),
  authorizedTransitions: NIGHT_01_V3_CANON.authorizedTransitions.map((t) => ({
    ...t,
    sceneId: t.sceneId.replace('NIGHT_01_V3_', 'NIGHT_01_V3_1_'),
  })),
};

export function buildNight01V31ObservedStates(): SceneStateSnapshot[] {
  const base = buildNight01V3ObservedStates().map((s) => ({
    ...s,
    sceneId: s.sceneId.replace('NIGHT_01_V3_', 'NIGHT_01_V3_1_'),
    characters: structuredClone(s.characters),
    props: structuredClone(s.props),
    environment: structuredClone(s.environment),
  }));

  const byId = new Map(base.map((s) => [s.sceneId, s]));

  // S03 fix: Noah shoulder clearly visible inside left frame
  const s03 = byId.get('NIGHT_01_V3_1_S03_ROOK_WARNING');
  if (s03?.characters.noah) {
    s03.characters.noah.expression = 'back_shoulder_in_frame';
    s03.environment.layoutNotes = 'Platform 4 Rook authority shot w/ Noah shoulder clearly framed left';
  }
  // S07 fix: Pinned yellowed rule sheet clearly visible beside green CRTs
  const s07 = byId.get('NIGHT_01_V3_1_S07_CONTROL_REVEAL');
  if (s07?.props['rule-sheet']) {
    s07.props['rule-sheet'].state = 'pinned_clearly_beside_crt';
    s07.environment.layoutNotes = 'Green CRTs, pinned yellowed 7-rule sheet w/ red pin, and red-tipped lever all visible';
  }
  // S14 fix: Underlying faded red-brown ink clearly glints through thinner black scribble
  const s14 = byId.get('NIGHT_01_V3_1_S14_RULE_7_SCRATCH');
  if (s14?.props['rule-sheet']) {
    s14.props['rule-sheet'].state = 'rule_7_scratched_red_ink_visible';
  }
  // S19 fix: Train completely hidden far outside tunnel until S22
  const s19 = byId.get('NIGHT_01_V3_1_S19_PLATFORM_ZERO');
  if (s19) {
    delete s19.props.train;
    s19.environment.layoutNotes = 'Empty dark track void behind 12:16 clock, shock inset, and clear PLATFORM ZERO board';
  }
  // S22 / S24 fix: PLATFORM ZERO board completely clear of top-left HUD
  const s22 = byId.get('NIGHT_01_V3_1_S22_TRAIN_ARRIVAL');
  if (s22) s22.environment.layoutNotes = 'Train emerging from tunnel; PLATFORM ZERO board completely clear right of HUD';
  const s24 = byId.get('NIGHT_01_V3_1_S24_TRAIN_STOP');
  if (s24) s24.environment.layoutNotes = 'Halted train; PLATFORM ZERO board completely clear right of HUD';
  // S25 fix: Attached mustard-cardigan forearm & cuff connecting shoulder to knocking hand
  const s25 = byId.get('NIGHT_01_V3_1_S25_JUNE_KNOCKS');
  if (s25) {
    s25.environment.layoutNotes = 'Dark glass w/ June anchored mustard-cardigan arm/sleeve & 3 dead-air knocks (audio retake pending)';
  }
  void NIGHT_01_CANON;
  return base;
}
