// Platform Zero Night 01 Continuity Canon & Observed State Authority.
// Derived from:
//   - Scripts/Platform Zero/platform_zero_production_bible/03_CONTINUITY_AND_PROPS.md
//   - characters/NOAH_VALE.md, JUNE_VALE.md, MR_ROOK.md
//   - Direct inspection of Trial/Platform Zero/night1-animatic/qc_full/qc_grid_1.jpg & qc_grid_2.jpg
import type { SceneStateSnapshot } from '../schemas.ts';

export interface CharacterCanonLock {
  characterId: string;
  name: string;
  age: number;
  appearanceLock: string;
  clothingLock: string;
  signatureTraits: string[];
  forbiddenTraits: string[];
}

export interface PropCanonLock {
  propId: string;
  name: string;
  descriptionLock: string;
  initialOwner: string | null;
  criticalRules: string[];
}

export interface EnvironmentCanonLock {
  environmentId: string;
  name: string;
  layoutLock: string;
  defaultLighting: string;
  dangerLighting: string;
}

export interface EpisodeCanon {
  episodeId: string;
  yearPresent: number;
  yearIncident: number;
  missingPassengersCount: number;
  characters: Record<string, CharacterCanonLock>;
  props: Record<string, PropCanonLock>;
  environments: Record<string, EnvironmentCanonLock>;
  /** Explicit story-authorized prop handoffs (prevents false positives on valid transfers). */
  authorizedOwnershipTransfers: Array<{
    propId: string;
    fromOwner: string | null;
    toOwner: string | null;
    inSceneId: string;
    reason: string;
  }>;
  /** Explicit story-authorized location/lighting/atmosphere shifts. */
  authorizedTransitions: Array<{
    sceneId: string;
    entityType: 'character' | 'prop' | 'environment' | 'lighting';
    entityId: string;
    field: string;
    reason: string;
  }>;
}

export const NIGHT_01_CANON: EpisodeCanon = {
  episodeId: 'night-01',
  yearPresent: 2026,
  yearIncident: 1998,
  missingPassengersCount: 7,
  characters: {
    noah: {
      characterId: 'noah',
      name: 'Noah Vale',
      age: 31,
      appearanceLock: 'Lean 31yo man, narrow face, short dark-brown hair with loose fringe, light stubble, small scar through left eyebrow.',
      clothingLock: 'Worn dark navy railway-operator jacket, muted grey crew-neck shirt, dark charcoal trousers, black work shoes.',
      signatureTraits: ['left_eyebrow_scar', 'loose_fringe', 'navy_operator_jacket'],
      forbiddenTraits: ['hat', 'cap', 'glasses', 'beard', 'tie', 'superhero_build'],
    },
    'mr-rook': {
      characterId: 'mr-rook',
      name: 'Mr. Rook',
      age: 61,
      appearanceLock: 'Tall slightly stooped 61yo man, pale olive skin, narrow lined face, silver hair combed back, close-cropped grey moustache.',
      clothingLock: 'Long charcoal overcoat, dark burgundy waistcoat, white shirt, dark tie, silver wristwatch.',
      signatureTraits: ['silver_hair', 'grey_moustache', 'burgundy_waistcoat'],
      forbiddenTraits: ['young_face', 'bald', 'long_beard', 'modern_suit'],
    },
    june: {
      characterId: 'june',
      name: 'June Vale',
      age: 8,
      appearanceLock: 'Small 8yo girl, warm medium-brown skin, large dark-brown eyes, chin-length dark bob with fringe, faded yellow star hair clip on right side.',
      clothingLock: 'Muted mustard-yellow cardigan over off-white dress with small dark collar, dark ankle socks, worn dark shoes.',
      signatureTraits: ['yellow_star_clip_right', 'mustard_cardigan', 'paper_star'],
      forbiddenTraits: ['teenager', 'glowing_eyes', 'ghost_transparency', 'blood', 'monster_features'],
    },
  },
  props: {
    'brass-key': {
      propId: 'brass-key',
      name: "Noah's Brass Key",
      descriptionLock: 'Long old brass station key on plain dark metal ring with small stamped 0 on bow.',
      initialOwner: 'mr-rook',
      criticalRules: ['Stamped with 0', 'Same size, shape, and brass color in every appearance'],
    },
    'rule-sheet': {
      propId: 'rule-sheet',
      name: 'The Rule Sheet',
      descriptionLock: 'Yellowed folded lined paper sheet with 7 handwritten rules; rules 1-6 dark ink, rule 7 scratched out with faint red-brown ink beneath.',
      initialOwner: null,
      criticalRules: ['Always exactly 7 rules', 'Exact order 1-7 preserved', 'Rule 7 scratched out on Night 1'],
    },
    'departure-board': {
      propId: 'departure-board',
      name: 'Departure Board',
      descriptionLock: 'Old dark railway board displaying station status, switching to PLATFORM ZERO / 00:00 at 12:16 AM.',
      initialOwner: null,
      criticalRules: ['Exact post-production text', 'Displays 00:00 when Platform Zero triggers'],
    },
    train: {
      propId: 'train',
      name: 'Seventh Train',
      descriptionLock: 'Old dark steel-grey subway train, rounded front, rectangular windows, worn paint, no modern displays.',
      initialOwner: null,
      criticalRules: ['Silent arrival', 'Windows appear pitch black / unlit', 'No visible driver'],
    },
    'signal-lamp': {
      propId: 'signal-lamp',
      name: 'Red Signal Lamp',
      descriptionLock: 'Small round railway signal lamp glowing emergency red only when Platform Zero is active.',
      initialOwner: null,
      criticalRules: ['Red reserved sparingly for Platform Zero activation'],
    },
    clock: {
      propId: 'clock',
      name: 'Old Station Clock',
      descriptionLock: 'Round analog clock with cream face and black hands; stops at 12:16 whenever Platform Zero is active.',
      initialOwner: null,
      criticalRules: ['Stopped at 12:16 during Platform Zero'],
    },
  },
  environments: {
    'meridian-station': {
      environmentId: 'meridian-station',
      name: 'Meridian Station',
      layoutLock: 'Late-1970s underground station, dirty pale tiles, dark floor, yellow platform stripe, structural pillars, dark tunnel portal.',
      defaultLighting: 'cold_blue_fluorescent',
      dangerLighting: 'emergency_red_wash',
    },
    'control-room': {
      environmentId: 'control-room',
      name: 'Control Room',
      layoutLock: 'Reinforced glass window overlooking tracks, wood console desk, green CRT monitors, amber desk lamp, red-tipped override lever, pinned rule sheet.',
      defaultLighting: 'green_crt_and_amber_lamp',
      dangerLighting: 'red_crt_alert',
    },
    'gate-4': {
      environmentId: 'gate-4',
      name: 'Gate 4',
      layoutLock: 'Heavy steel platform gate bars with crossbar and brass padlock.',
      defaultLighting: 'cold_navy_shadow',
      dangerLighting: 'emergency_red_wash',
    },
    'platform-zero': {
      environmentId: 'platform-zero',
      name: 'Platform Zero',
      layoutLock: 'Hidden platform revealed when board displays PLATFORM ZERO / 00:00 and red signal activates.',
      defaultLighting: 'emergency_red_wash',
      dangerLighting: 'emergency_red_wash',
    },
    'train-interior': {
      environmentId: 'train-interior',
      name: 'Seventh Train Carriage Window',
      layoutLock: 'Dark reflective carriage glass framed in worn steel inside pitch-black interior.',
      defaultLighting: 'dark_reflective_glass',
      dangerLighting: 'dark_reflective_glass',
    },
  },
  authorizedOwnershipTransfers: [
    {
      propId: 'brass-key',
      fromOwner: 'mr-rook',
      toOwner: 'noah',
      inSceneId: 'NIGHT_01_S03_KEY_HANDOFF',
      reason: 'Mr. Rook formally hands the stamped-0 brass key to Noah on Night 1.',
    },
  ],
  authorizedTransitions: [
    {
      sceneId: 'NIGHT_01_S12_PLATFORM_ZERO',
      entityType: 'lighting',
      entityId: 'meridian-station',
      field: 'lighting',
      reason: 'Platform Zero activates at 12:16 AM, triggering emergency red wash.',
    },
    {
      sceneId: 'NIGHT_01_S13_OVERRIDE_FAIL',
      entityType: 'lighting',
      entityId: 'control-room',
      field: 'lighting',
      reason: 'Control room CRT switches to red alert during failed override.',
    },
    {
      sceneId: 'NIGHT_01_S14_TRAIN_ARRIVAL',
      entityType: 'environment',
      entityId: 'platform-zero',
      field: 'environmentId',
      reason: 'Camera cuts to Platform Zero tracks as the seventh train emerges.',
    },
    {
      sceneId: 'NIGHT_01_S15_JUNE_KNOCKS',
      entityType: 'lighting',
      entityId: 'train-interior',
      field: 'lighting',
      reason: 'Cut to dark carriage glass interior as June knocks three times.',
    },
    {
      sceneId: 'NIGHT_01_S16_PA_WELCOME_BACK',
      entityType: 'lighting',
      entityId: 'meridian-station',
      field: 'lighting',
      reason: 'Cut to ceiling PA speaker bathed in red warning pulse.',
    },
  ],
};

/**
 * Baseline Night 01 chronological scene state snapshots built from actual
 * story-config.js staging & QC frames (qc_full/qc_grid_1.jpg & qc_grid_2.jpg).
 * Any unexplained mismatch (like clock 11:59 vs midnight or train peeking early)
 * is intentionally preserved faithfully so the Continuity Engine reports it!
 */
export function buildNight01ObservedStates(): SceneStateSnapshot[] {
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
      sceneId: 'NIGHT_01_S01_STATION_OPEN',
      orderIndex: 0,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'sweep_flashlight', expression: 'back_view_calm', holdingProps: ['flashlight'] },
      },
      props: {
        'brass-key': { propId: 'brass-key', location: 'mr-rook-coat', owner: 'mr-rook', state: 'hidden' },
        'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'CLOSED · 1998' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Platform 4 empty with pillars and yellow stripe', lighting: 'cold_blue_fluorescent', atmosphere: 'quiet_flickering', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S02_ROOK_INTRO',
      orderIndex: 1,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'listen', expression: 'off_frame_badge_shown', holdingProps: ['badge'] },
        'mr-rook': { ...rookBase, location: 'meridian-station', action: 'warn', expression: 'grave_controlled', holdingProps: ['brass-key'] },
      },
      props: {
        'brass-key': { propId: 'brass-key', location: 'mr-rook-coat', owner: 'mr-rook', state: 'held_off_closeup' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Platform 4 by pillars', lighting: 'cold_blue_fluorescent', atmosphere: 'restrained_tension', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S03_KEY_HANDOFF',
      orderIndex: 2,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'receive_key', expression: 'hands_only_closeup', holdingProps: ['brass-key'] },
        'mr-rook': { ...rookBase, location: 'meridian-station', action: 'hand_off_key', expression: 'hands_only_closeup', holdingProps: [] },
      },
      props: {
        'brass-key': { propId: 'brass-key', location: 'noah-hand', owner: 'noah', state: 'stamped_0_visible' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Macro handoff frame', lighting: 'cold_blue_fluorescent', atmosphere: 'ominous_stillness', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S04_LORE_TUNNEL',
      orderIndex: 3,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'react', expression: 'suspicious_narrowed', holdingProps: ['brass-key'] },
        'mr-rook': { ...rookBase, location: 'meridian-station', action: 'stare', expression: 'grave_unreadable', holdingProps: [] },
      },
      props: {
        'brass-key': { propId: 'brass-key', location: 'noah-waist', owner: 'noah', state: 'carried' },
        'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: '1998 INCIDENT · 7 MISSING PASSENGERS' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Dark tunnel void pan + split-screen eyes', lighting: 'cold_blue_fluorescent', atmosphere: 'somber_mystery', clockDisplay: '11:47 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S05_CONTROL_REVEAL',
      orderIndex: 4,
      characters: {
        noah: { ...noahBase, location: 'control-room', action: 'observe_console', expression: 'off_frame_pov', holdingProps: ['brass-key'] },
      },
      props: {
        'rule-sheet': { propId: 'rule-sheet', location: 'control-room-wall', owner: null, state: 'pinned_edge_barely_visible' },
        'brass-key': { propId: 'brass-key', location: 'noah-waist', owner: 'noah', state: 'carried' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Green CRT console, amber lamp, reinforced window', lighting: 'green_crt_and_amber_lamp', atmosphere: 'quiet_surveillance', clockDisplay: '11:52 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S06_RULES_1_TO_6',
      orderIndex: 5,
      characters: {},
      props: {
        'rule-sheet': { propId: 'rule-sheet', location: 'control-room-overlay', owner: null, state: 'rules_1_to_6_visible' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Dimmed control room behind lined rule sheet', lighting: 'green_crt_and_amber_lamp', atmosphere: 'focused_tension', clockDisplay: '11:52 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S07_RULE_7_SCRATCH',
      orderIndex: 6,
      characters: {},
      props: {
        'rule-sheet': { propId: 'rule-sheet', location: 'control-room-overlay', owner: null, state: 'rule_7_scratched_red_ink_faint' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Zoomed rule sheet over red-alert CRT', lighting: 'red_crt_alert', atmosphere: 'uneasy_dread', clockDisplay: '11:54 PM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_S08_RITUAL_BOARD',
      orderIndex: 7,
      characters: {},
      props: {
        'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'TEST RUNS: 6 / 6 PASSED' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Station departure board close-up', lighting: 'cold_blue_fluorescent', atmosphere: 'routine_calm', clockDisplay: '11:59 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S09_RITUAL_GATE',
      orderIndex: 8,
      characters: {},
      props: {
        'gate-4': { propId: 'gate-4', location: 'gate-4', owner: null, state: 'locked_padlock_shut' },
      },
      environment: { environmentId: 'gate-4', layoutNotes: 'Iron gate bars with brass padlock', lighting: 'cold_navy_shadow', atmosphere: 'routine_calm', clockDisplay: '11:59 PM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S10_RITUAL_CRT',
      orderIndex: 9,
      characters: {},
      props: {
        monitors: { propId: 'monitors', location: 'control-room', owner: null, state: 'all_4_feeds_empty' },
      },
      environment: { environmentId: 'control-room', layoutNotes: '4-cam CRT green feed grid', lighting: 'green_crt_and_amber_lamp', atmosphere: 'routine_calm', clockDisplay: '12:00 AM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S11_RITUAL_LOGBOOK',
      orderIndex: 10,
      characters: {},
      props: {
        logbook: { propId: 'logbook', location: 'control-room', owner: 'noah', state: 'typing_night_1_quiet' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Logbook card over dimmed CRT desk', lighting: 'green_crt_and_amber_lamp', atmosphere: 'quiet_false_safety', clockDisplay: '12:00 AM', dangerActive: false },
    },
    {
      sceneId: 'NIGHT_01_S12_PLATFORM_ZERO',
      orderIndex: 11,
      characters: {},
      props: {
        'departure-board': { propId: 'departure-board', location: 'meridian-station', owner: null, state: 'PLATFORM ZERO · 00:00 (partially occluded by clock)' },
        clock: { propId: 'clock', location: 'overlay-center', owner: null, state: 'stopped_12_16_AM' },
        train: { propId: 'train', location: 'tunnel-background-early', owner: null, state: 'visible_in_background_before_S14' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Board behind clock overlay; red tint active', lighting: 'emergency_red_wash', atmosphere: 'sudden_alarm', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_S13_OVERRIDE_FAIL',
      orderIndex: 12,
      characters: {},
      props: {
        'pass-lever': { propId: 'pass-lever', location: 'control-room', owner: null, state: 'moves_without_noah_hand' },
        'signal-lamp': { propId: 'signal-lamp', location: 'control-room', owner: null, state: 'locked_red' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Close-up of red-tipped lever and alert CRT', lighting: 'red_crt_alert', atmosphere: 'urgent_failure', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_S14_TRAIN_ARRIVAL',
      orderIndex: 13,
      characters: {},
      props: {
        train: { propId: 'train', location: 'platform-zero', owner: null, state: 'arriving_dark_windows_no_driver' },
        'signal-lamp': { propId: 'signal-lamp', location: 'platform-zero', owner: null, state: 'emergency_red' },
        'departure-board': { propId: 'departure-board', location: 'platform-zero', owner: null, state: 'PLATFORM ZERO · 00:00 · UNLISTED' },
      },
      environment: { environmentId: 'platform-zero', layoutNotes: 'Old steel train emerging from dark tunnel', lighting: 'emergency_red_wash', atmosphere: 'heavy_dread', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_S15_JUNE_KNOCKS',
      orderIndex: 14,
      characters: {
        june: { ...juneBase, location: 'train-interior', action: 'knock_glass_three_times', expression: 'gentle_frightened', holdingProps: ['paper-star'] },
      },
      props: {
        'paper-star': { propId: 'paper-star', location: 'june-hands', owner: 'june', state: 'held_at_chest' },
        train: { propId: 'train', location: 'platform-zero', owner: null, state: 'stopped_glass_window_closeup' },
      },
      environment: { environmentId: 'train-interior', layoutNotes: 'Dark reflective window framing June + separate knocking hand circle', lighting: 'dark_reflective_glass', atmosphere: 'dead_silence_dread', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_S16_PA_WELCOME_BACK',
      orderIndex: 15,
      characters: {
        noah: { ...noahBase, location: 'meridian-station', action: 'shock_react', expression: 'wide_eyes_gasp_red_reflection', holdingProps: ['brass-key'] },
      },
      props: {
        'pa-speaker': { propId: 'pa-speaker', location: 'meridian-station-ceiling', owner: null, state: 'active_red_sound_waves' },
      },
      environment: { environmentId: 'meridian-station', layoutNotes: 'Ceiling PA horn + inset reaction panel of Noah', lighting: 'emergency_red_wash', atmosphere: 'eerily_calm_horror', clockDisplay: '12:16 AM', dangerActive: true },
    },
    {
      sceneId: 'NIGHT_01_S17_VOTE_MODAL',
      orderIndex: 16,
      characters: {},
      props: {
        monitors: { propId: 'monitors', location: 'control-room', owner: null, state: 'dimmed_backdrop_red_alert' },
      },
      environment: { environmentId: 'control-room', layoutNotes: 'Binary choice modal over dimmed control room', lighting: 'red_crt_alert', atmosphere: 'suspended_tension', clockDisplay: '12:16 AM', dangerActive: true },
    },
  ];
}
