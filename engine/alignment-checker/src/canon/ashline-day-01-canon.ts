// ASHLINE Day 1 Continuity Canon & Observed State Builder for Alignment Checker Phase 2.
// Conforms strictly to EpisodeCanon (matches Platform Zero canon contract with zero schema forks).
// Checks glove/sleeve consistency, wire orientation/material (RIGHT -> LEFT thin copper),
// bearing 247 deg, flare 1/1 lifecycle, trapdoor floor plane lock, and authorized color-script ramp.
import type { SceneStateSnapshot } from '../schemas.ts';
import type { EpisodeCanon } from './night-01-canon.ts';

export const ASHLINE_DAY_01_CANON: EpisodeCanon = {
  episodeId: 'ashline-day-01-v4',
  yearPresent: 2026,
  yearIncident: 1998,
  missingPassengersCount: 0,
  characters: {
    ranger_hand: {
      characterId: 'ranger_hand',
      name: 'Lookout POV Hand',
      age: 30,
      appearanceLock: 'dark_brown_leather_glove',
      clothingLock: 'rust_canvas_sleeve_dark_cuff',
      signatureTraits: ['dark_brown_leather_glove', 'rust_canvas_sleeve_dark_cuff'],
      forbiddenTraits: ['bare_skin_hand', 'wooden_ball_joint_elbow'],
    },
  },
  props: {
    copper_wire: {
      propId: 'copper_wire',
      name: 'Backup Copper Landline',
      descriptionLock: 'thin_tan_copper',
      initialOwner: null,
      criticalRules: ['Connects Tower 2 (left) -> Pole (right) -> Tower 1 (right)', 'Clean 45 deg diagonal shear cut in s09'],
    },
    flare_tube: {
      propId: 'flare_tube',
      name: 'Last Signal Flare (1 / 1)',
      descriptionLock: 'unused_1_of_1',
      initialOwner: 'lookout_pov',
      criticalRules: ['Must remain unused 1/1 throughout Day 1', 'All digits unobstructed in s02 and s13'],
    },
  },
  environments: {
    ashline_lookout: {
      environmentId: 'ashline_lookout',
      name: 'Shoshone Pines Tower One',
      layoutLock: 'Single coherent perspective plane per shot',
      defaultLighting: 'firewatch_sunset',
      dangerLighting: 'ember_anomaly',
    },
  },
  authorizedOwnershipTransfers: [],
  authorizedTransitions: [
    { sceneId: 'ASHLINE_DAY_01_V4_S06_RITUAL_MONTAGE', entityType: 'lighting', entityId: 'ashline_lookout', field: 'lighting', reason: 'Dusk ritual transitions sunset to indigo night as lantern clicks off.' },
    { sceneId: 'ASHLINE_DAY_01_V4_S09_ANOMALY_CUT_CLOSEUP', entityType: 'lighting', entityId: 'ashline_lookout', field: 'lighting', reason: '2:14 AM ember anomaly after wire snaps.' },
  ],
};

export function buildAshlineDay01ObservedStates(prefix = 'ASHLINE_DAY_01_V4'): SceneStateSnapshot[] {
  const handShots = [
    { id: `${prefix}_S03_FIREFINDER_RULE1`, order: 3, lighting: 'firewatch_sunset' },
    { id: `${prefix}_S04_TRAPDOOR_RULE2`, order: 4, lighting: 'firewatch_sunset' },
    { id: `${prefix}_S06_RITUAL_MONTAGE`, order: 6, lighting: 'indigo_night' },
    { id: `${prefix}_S07_RITUAL_LAMP_SIGNAL`, order: 7, lighting: 'indigo_night' },
    { id: `${prefix}_S09_ANOMALY_CUT_CLOSEUP`, order: 9, lighting: 'ember_anomaly' },
    { id: `${prefix}_S10_ANOMALY_TOWER2_SPLIT`, order: 10, lighting: 'ember_anomaly' },
    { id: `${prefix}_S13_NARRATED_DILEMMA`, order: 13, lighting: 'ember_anomaly' },
  ];
  return handShots.map((s) => ({
    sceneId: s.id,
    orderIndex: s.order,
    characters: {
      ranger_hand: {
        characterId: 'ranger_hand',
        appearance: 'dark_brown_leather_glove',
        clothing: 'rust_canvas_sleeve_dark_cuff',
        location: 'ashline_lookout',
        action: 'interact_prop',
        expression: 'n/a',
        holdingProps: [],
      },
    },
    props: {
      copper_wire: {
        propId: 'copper_wire',
        location: 'right_to_left_valley_line',
        owner: null,
        state: 'thin_tan_copper',
      },
      flare_tube: {
        propId: 'flare_tube',
        location: 'right_sill_or_hand',
        owner: 'lookout_pov',
        state: 'unused_1_of_1',
      },
    },
    environment: {
      environmentId: 'ashline_lookout',
      layoutNotes: 'Single coherent perspective plane per shot',
      lighting: s.lighting,
      atmosphere: 'halftone_comic',
    },
  }));
}
