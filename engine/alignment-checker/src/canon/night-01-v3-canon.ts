// Platform Zero Night 01 v3 Continuity Canon & Observed State Authority.
// Derived directly from v3 rendered frames (v3_grid_1.jpg, v3_grid_2.jpg, v3_rule4_check.jpg, v3_final_grid.jpg)
// and 03_CONTINUITY_AND_PROPS.md — truthfully preserving remaining minor issues!
import type { SceneStateSnapshot } from '../schemas.ts';
import type { EpisodeCanon } from './night-01-canon.ts';
import { NIGHT_01_CANON } from './night-01-canon.ts';

export const NIGHT_01_V3_CANON: EpisodeCanon = {
  ...NIGHT_01_CANON,
  episodeId: 'night-01-v3',
  authorizedOwnershipTransfers: [
    {
      propId: 'brass-key',
      fromOwner: 'mr-rook',
      toOwner: 'noah',
      inSceneId: 'NIGHT_01_V3_S04_KEY_HANDOFF',
      reason: 'Mr. Rook hands stamped-0 brass key to Noah.',
    },
  ],
  authorizedTransitions: [
    {
      sceneId: 'NIGHT_01_V3_S09_RULE2_CORRIDOR',
      entityType: 'environment',
      entityId: 'meridian-station',
      field: 'environmentId',
      reason: 'Live rule visualization cuts to platform corridor.',
    },
    {
      sceneId: 'NIGHT_01_V3_S11_RULE4_WINDOWS',
      entityType: 'environment',
      entityId: 'platform-zero',
      field: 'environmentId',
      reason: 'Live rule visualization previews unlit dark-windowed train.',
    },
    {
      sceneId: 'NIGHT_01_V3_S14_RULE_7_SCRATCH',
      entityType: 'lighting',
      entityId: 'control-room',
      field: 'lighting',
      reason: 'Control room dims and CRT shifts red under scratched Rule 7 reveal.',
    },
    {
      sceneId: 'NIGHT_01_V3_S17_RITUAL_CRT',
      entityType: 'lighting',
      entityId: 'control-room',
      field: 'lighting',
      reason: 'Control room returns to calm green CRT baseline for the Midnight Routine.',
    },
    {
      sceneId: 'NIGHT_01_V3_S19_PLATFORM_ZERO',
      entityType: 'lighting',
      entityId: 'meridian-station',
      field: 'lighting',
      reason: 'Platform Zero activates at 12:16 AM, triggering emergency red wash.',
    },
    {
      sceneId: 'NIGHT_01_V3_S20_LEVER_SLAM',
      entityType: 'lighting',
      entityId: 'control-room',
      field: 'lighting',
      reason: 'Urgent red lighting during OVERRIDE lever slam.',
    },
    {
      sceneId: 'NIGHT_01_V3_S22_TRAIN_ARRIVAL',
      entityType: 'environment',
      entityId: 'platform-zero',
      field: 'environmentId',
      reason: 'Seventh train arrives on Platform Zero tracks.',
    },
    {
      sceneId: 'NIGHT_01_V3_S22_TRAIN_ARRIVAL',
      entityType: 'lighting',
      entityId: 'platform-zero',
      field: 'lighting',
      reason: 'Platform Zero shifts from calm Rule 4 preview to emergency red arrival lighting.',
    },
    {
      sceneId: 'NIGHT_01_V3_S25_JUNE_KNOCKS',
      entityType: 'lighting',
      entityId: 'train-interior',
      field: 'lighting',
      reason: 'Cut to dark carriage glass interior as June knocks three times.',
    },
    {
      sceneId: 'NIGHT_01_V3_S26_PA_WELCOME_BACK',
      entityType: 'lighting',
      entityId: 'meridian-station',
      field: 'lighting',
      reason: 'Ceiling PA speaker bathed in red warning pulse.',
    },
  ],
};

export function buildNight01V3ObservedStates(): SceneStateSnapshot[] {
  const noahBase = {
    characterId: 'noah',
    appearance: NIGHT_01_CANON.characters.noah!.appearanceLock,
    clothing: NIGHT_01_CANON.characters.noah!.clothingLock,
  };
  const rookBase = {
    characterId: 'mr-rook',
    appearance: NIGHT_01_CANON.characters['mr-rook']!.appearanceLock,
    clothing: NIGHT_01_CANON.characters['mr-rook']!.clothingLock,
  };
  const juneBase = {
    characterId: 'june',
    appearance: NIGHT_01_CANON.characters.june!.appearanceLock,
    clothing: NIGHT_01_CANON.characters.june!.clothingLock,
  };

  return [
    {
      sceneId: 'NIGHT_01_V3_S01_STATION_OPEN', orderIndex: 0,
      characters: { noah: { ...noahBase, location: 'meridian-station', action: 'sweep_flashlight', expression: 'back_view_calm', holdingProps: ['flashlight'] } },
      props: { 'brass-key': { propId: 'brass-key', location: 'mr-rook-coat', owner: 'mr-rook', state: 'hidden' }, 'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'CLOSED · 1998' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Empty platform w/ tunnel glint tease', lighting: 'cold_blue_fluorescent', atmosphere: 'quiet_flickering', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S02_NOAH_BADGE_ARRIVAL', orderIndex: 1,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'check_badge', expression: 'tired_uneasy', holdingProps: ['badge'] },
        'mr-rook': { ...rookBase, location: 'meridian-station', action: 'approach_shadow', expression: 'silhouette', holdingProps: ['brass-key'] },
      },
      props: { 'brass-key': { propId: 'brass-key', location: 'mr-rook-coat', owner: 'mr-rook', state: 'hidden' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Turnstile iron bars + clipped NOAH VALE badge', lighting: 'cold_blue_fluorescent', atmosphere: 'restrained_tension', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S03_ROOK_WARNING', orderIndex: 2,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'listen', expression: 'off_frame_left_crop', holdingProps: [] },
        'mr-rook': { ...rookBase, location: 'meridian-station', action: 'warn', expression: 'grave_controlled', holdingProps: ['brass-key'] },
      },
      props: { 'brass-key': { propId: 'brass-key', location: 'mr-rook-coat', owner: 'mr-rook', state: 'ready' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Platform 4 Rook authority shot', lighting: 'cold_blue_fluorescent', atmosphere: 'quiet_warning', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S04_KEY_HANDOFF', orderIndex: 3,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'receive_key', expression: 'hands_only_closeup', holdingProps: ['brass-key'] },
        'mr-rook': { ...rookBase, location: 'meridian-station', action: 'hand_off_key', expression: 'hands_only_closeup', holdingProps: [] },
      },
      props: { 'brass-key': { propId: 'brass-key', location: 'noah-hand', owner: 'noah', state: 'stamped_0_visible' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Macro brass key handoff w/ CLINK!', lighting: 'cold_blue_fluorescent', atmosphere: 'ominous_stillness', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S05_ABANDONED_1998', orderIndex: 4,
      characters: {},
      props: { 'brass-key': { propId: 'brass-key', location: 'noah-pocket', owner: 'noah', state: 'carried' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Empty bench, 7 missing silhouettes, CLOSED 1998 tape', lighting: 'cold_blue_fluorescent', atmosphere: 'somber_mystery', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S06_LIGHTS_BACK_ON', orderIndex: 5,
      characters: { noah: { ...noahBase, location: 'meridian-station', action: 'walk_to_control', expression: 'back_view_calm', holdingProps: [] } },
      props: { 'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'TEST RUNS: ACTIVE' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Sequential fluorescents clacking ON', lighting: 'cold_blue_fluorescent', atmosphere: 'reopened_unease', clockDisplay: '11:50 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S07_CONTROL_REVEAL', orderIndex: 6,
      characters: {},
      props: { monitors: { propId: 'monitors', location: 'control-room', owner: null, state: 'all_clear_crt' }, 'rule-sheet': { propId: 'rule-sheet', location: 'control-room-wall', owner: null, state: 'pinned_off_center' } },
      environment: { environmentId: 'control-room', layoutNotes: 'Clean CRT console reveal w/o duplicate banner', lighting: 'green_crt_and_amber_lamp', atmosphere: 'quiet_surveillance', clockDisplay: '11:52 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S08_RULE1_GATE', orderIndex: 7,
      characters: {},
      props: { 'gate-4': { propId: 'gate-4', location: 'gate-4', owner: null, state: 'rattling_locked' } },
      environment: { environmentId: 'gate-4', layoutNotes: 'Full-frame steel gate bars & padlock', lighting: 'cold_navy_shadow', atmosphere: 'ominous_rule', clockDisplay: '11:52 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S09_RULE2_CORRIDOR', orderIndex: 8,
      characters: { noah: { ...noahBase, location: 'meridian-station', action: 'walk_tense', expression: 'side_dart_sweat', holdingProps: [] } },
      props: {},
      environment: { environmentId: 'meridian-station', layoutNotes: 'Corridor wall + tall creeping ink shadow behind Noah', lighting: 'cold_blue_fluorescent', atmosphere: 'stalked_tension', clockDisplay: '11:52 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S10_RULE3_PA', orderIndex: 9,
      characters: { noah: { ...noahBase, location: 'meridian-station', action: 'freeze_listen', expression: 'back_shoulder_tilt', holdingProps: [] } },
      props: { 'pa-speaker': { propId: 'pa-speaker', location: 'meridian-station-ceiling', owner: null, state: 'crackling_static_arcs' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Low-angle ceiling PA horn above Noah shoulder', lighting: 'cold_blue_fluorescent', atmosphere: 'eerie_warning', clockDisplay: '11:53 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S11_RULE4_WINDOWS', orderIndex: 10,
      characters: { noah: { ...noahBase, location: 'platform-zero', action: 'avert_gaze', expression: 'tense_sweat_looking_down', holdingProps: [] } },
      props: { train: { propId: 'train', location: 'platform-zero', owner: null, state: 'unlit_cars_passing_background' } },
      environment: { environmentId: 'platform-zero', layoutNotes: 'Continuous pitch-black unlit subway cars behind Noah', lighting: 'cold_navy_shadow', atmosphere: 'claustrophobic_dread', clockDisplay: '11:53 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S12_RULE5_CAM4', orderIndex: 11,
      characters: { noah: { ...noahBase, location: 'control-room', action: 'hesitate_hand', expression: 'hand_only_closeup', holdingProps: [] } },
      props: { monitors: { propId: 'monitors', location: 'control-room', owner: null, state: 'cam4_red_white_static' } },
      environment: { environmentId: 'control-room', layoutNotes: 'Close-up CAM 4 CRT static + crisp header bar', lighting: 'green_crt_and_amber_lamp', atmosphere: 'tense_hesitation', clockDisplay: '11:53 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S13_RULE6_BOARD', orderIndex: 12,
      characters: {},
      props: { 'departure-board': { propId: 'departure-board', location: 'control-room-window', owner: null, state: 'blips_00_00_crimson' } },
      environment: { environmentId: 'control-room', layoutNotes: 'Window OTS board + red SHUT DOWN toggle', lighting: 'green_crt_and_amber_lamp', atmosphere: 'urgent_warning', clockDisplay: '11:54 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S14_RULE_7_SCRATCH', orderIndex: 13,
      characters: { noah: { ...noahBase, location: 'control-room', action: 'shine_flashlight', expression: 'hand_flashlight_closeup', holdingProps: ['flashlight'] } },
      props: { 'rule-sheet': { propId: 'rule-sheet', location: 'control-room-overlay', owner: null, state: 'rule_7_scratched_red_ink_subtle' } },
      environment: { environmentId: 'control-room', layoutNotes: 'Zoomed paper w/ Noah trembling flashlight hand', lighting: 'red_crt_alert', atmosphere: 'uneasy_dread', clockDisplay: '11:54 PM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S15_RITUAL_BOARD', orderIndex: 14,
      characters: {},
      props: { 'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'TEST RUNS: 6 / 6 PASSED' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Clean station departure board', lighting: 'cold_blue_fluorescent', atmosphere: 'routine_calm', clockDisplay: '11:59 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S16_RITUAL_GATE', orderIndex: 15,
      characters: { noah: { ...noahBase, location: 'gate-4', action: 'lock_gate', expression: 'hand_sleeve_closeup', holdingProps: ['padlock'] } },
      props: { 'gate-4': { propId: 'gate-4', location: 'gate-4', owner: null, state: 'locked_by_noah_hand' } },
      environment: { environmentId: 'gate-4', layoutNotes: 'Noah navy sleeve snapping brass padlock shut', lighting: 'cold_navy_shadow', atmosphere: 'routine_calm', clockDisplay: '11:59 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S17_RITUAL_CRT', orderIndex: 16,
      characters: {},
      props: { monitors: { propId: 'monitors', location: 'control-room', owner: null, state: 'all_4_feeds_empty' } },
      environment: { environmentId: 'control-room', layoutNotes: '4-cam CRT green feed grid', lighting: 'green_crt_and_amber_lamp', atmosphere: 'routine_calm', clockDisplay: '12:00 AM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S18_RITUAL_DESK', orderIndex: 17,
      characters: { noah: { ...noahBase, location: 'control-room', action: 'write_log', expression: 'hand_writing_closeup', holdingProps: ['pen'] } },
      props: {
        logbook: { propId: 'logbook', location: 'control-room-desk', owner: 'noah', state: 'writing_night_1_quiet' },
        'brass-key': { propId: 'brass-key', location: 'control-room-desk', owner: 'noah', state: 'resting_next_to_logbook' },
        clock: { propId: 'clock', location: 'control-room-desk', owner: null, state: '12_00_AM' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Top-down unified desk w/ key 0, clock & pen hand', lighting: 'green_crt_and_amber_lamp', atmosphere: 'quiet_false_safety', clockDisplay: '12:00 AM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_V3_S19_PLATFORM_ZERO', orderIndex: 18,
      characters: { noah: { ...noahBase, location: 'meridian-station', action: 'shock_react', expression: 'wide_eyes_gasp', holdingProps: [] } },
      props: {
        'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'PLATFORM ZERO · 00:00 (clear beside clock)' },
        clock: { propId: 'clock', location: 'overlay-left', owner: null, state: 'stopped_12_16_AM' },
        train: { propId: 'train', location: 'tunnel-background-early', owner: null, state: 'faintly_visible_before_S22' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Side-by-side 12:16 clock + Noah shock inset + clear board', lighting: 'emergency_red_wash', atmosphere: 'sudden_alarm', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S20_LEVER_SLAM', orderIndex: 19,
      characters: { noah: { ...noahBase, location: 'control-room', action: 'slam_lever', expression: 'hand_sleeve_closeup', holdingProps: ['pass-lever'] } },
      props: { 'pass-lever': { propId: 'pass-lever', location: 'control-room', owner: 'noah', state: 'slammed_forward_by_noah' } },
      environment: { environmentId: 'control-room', layoutNotes: 'Close-up Noah hand slamming OVERRIDE lever w/ CLUNK!', lighting: 'red_crt_alert', atmosphere: 'urgent_action', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S21_SIGNAL_RED_LOCK', orderIndex: 20,
      characters: {},
      props: { 'signal-lamp': { propId: 'signal-lamp', location: 'meridian-station', owner: null, state: 'locked_red_green_dead' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Blazing crimson track signal, LOCKED RED clear below', lighting: 'emergency_red_wash', atmosphere: 'mechanical_failure', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S22_TRAIN_ARRIVAL', orderIndex: 21,
      characters: {},
      props: { train: { propId: 'train', location: 'platform-zero', owner: null, state: 'approaching_dark_windows' } },
      environment: { environmentId: 'platform-zero', layoutNotes: 'Low-angle train gliding out of dark tunnel w/ speed lines', lighting: 'emergency_red_wash', atmosphere: 'heavy_dread', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S23_EMPTY_CAB', orderIndex: 22,
      characters: {},
      props: { train: { propId: 'train', location: 'platform-zero', owner: null, state: 'empty_driver_cab_verified' } },
      environment: { environmentId: 'platform-zero', layoutNotes: 'Extreme close-up dark windshield & empty driver seat', lighting: 'emergency_red_wash', atmosphere: 'uncanny_dread', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S24_TRAIN_STOP', orderIndex: 23,
      characters: {},
      props: { train: { propId: 'train', location: 'platform-zero', owner: null, state: 'stopped_rule4_warning' } },
      environment: { environmentId: 'platform-zero', layoutNotes: 'Locked halt before silence drop', lighting: 'emergency_red_wash', atmosphere: 'tense_stillness', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S25_JUNE_KNOCKS', orderIndex: 24,
      characters: { june: { ...juneBase, location: 'train-interior', action: 'knock_glass_three_times', expression: 'gentle_frightened', holdingProps: ['paper-star'] } },
      props: { 'paper-star': { propId: 'paper-star', location: 'june-hands', owner: 'june', state: 'held_at_chest' }, train: { propId: 'train', location: 'platform-zero', owner: null, state: 'closed_glass_window_closeup' } },
      environment: { environmentId: 'train-interior', layoutNotes: 'Dark reflective window framing June + 3 dead-air knocks', lighting: 'dark_reflective_glass', atmosphere: 'dead_silence_dread', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S26_PA_WELCOME_BACK', orderIndex: 25,
      characters: { noah: { ...noahBase, location: 'meridian-station', action: 'shock_react', expression: 'wide_eyes_upturned_gasp', holdingProps: [] } },
      props: { 'pa-speaker': { propId: 'pa-speaker', location: 'meridian-station-ceiling', owner: null, state: 'active_red_sound_waves' } },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Ceiling PA horn + Noah upturned shock inset', lighting: 'emergency_red_wash', atmosphere: 'eerily_calm_horror', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_V3_S27_VOTE_MODAL', orderIndex: 26,
      characters: {},
      props: { monitors: { propId: 'monitors', location: 'control-room', owner: null, state: 'dimmed_backdrop_red_alert' } },
      environment: { environmentId: 'control-room', layoutNotes: 'Binary choice modal A vs B + delayed follow pill', lighting: 'red_crt_alert', atmosphere: 'suspended_tension', clockDisplay: '12:16 AM', dangerActive: true },
    },
  ];
}
