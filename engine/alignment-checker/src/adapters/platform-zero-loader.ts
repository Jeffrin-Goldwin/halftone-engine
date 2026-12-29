// Non-invasive loader for existing Platform Zero episode files.
// Reads story-config.js, audio/manifests/night-01-full.json, generation_log.json,
// refs/*.png, and qc_full/*.jpg WITHOUT modifying any existing project files.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { hashContent } from '../hash-cache.ts';
import type {
  EmotionalState,
  GenerationLog,
  NarrationManifest,
  PZShot,
  PZStoryConfig,
  StoryboardExemption,
  StoryboardScene,
} from '../schemas.ts';
import { validateNarrationManifest, validatePZStoryConfig } from '../schemas.ts';

export interface LoadedEpisode {
  episodeId: string;
  platformZeroRoot: string;
  storyConfigPath: string;
  narrationManifestPath: string;
  storyConfigHash: string;
  narrationManifestHash: string;
  storyConfig: PZStoryConfig;
  narrationManifest: NarrationManifest;
  generationLog: GenerationLog | null;
  referenceAssets: Record<string, string[]>;
  qcFramesByShotNumber: Record<number, string[]>;
  storyboardScenes: StoryboardScene[];
}

/** Strips minimal HTML tags (e.g. `<span class='amber'>`) from caption HTML. */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

/** Safely evaluates `window.PZ_NIGHT1 = { ... }` in an isolated VM context. */
export function loadStoryConfigJs(filePath: string): PZStoryConfig {
  const source = fs.readFileSync(filePath, 'utf8');
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: path.basename(filePath), timeout: 1000 });

  const candidate =
    sandbox.window.PZ_NIGHT1 ??
    sandbox.window.PZ_STORY ??
    Object.values(sandbox.window)[0];

  const validated = validatePZStoryConfig(candidate);
  if (!validated.ok) {
    throw new Error(`Invalid story config in ${filePath}: ${validated.errors.join('; ')}`);
  }
  return validated.value;
}

export function loadNarrationManifestJson(filePath: string): NarrationManifest {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
  const validated = validateNarrationManifest(raw);
  if (!validated.ok) {
    throw new Error(`Invalid narration manifest in ${filePath}: ${validated.errors.join('; ')}`);
  }
  return validated.value;
}

export function loadGenerationLogIfExists(filePath: string): GenerationLog | null {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as GenerationLog;
}

/** Scans Trial/Platform Zero/refs/ and buckets PNG references by character/location. */
export function scanReferenceAssets(refsDir: string): Record<string, string[]> {
  const buckets: Record<string, string[]> = {
    noah: [],
    june: [],
    iris: [],
    'mr-rook': [],
    'meridian-station': [],
    'control-room': [],
    train: [],
  };
  if (!fs.existsSync(refsDir)) return buckets;

  const files = fs.readdirSync(refsDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
  for (const file of files) {
    const lower = file.toLowerCase();
    const full = path.join(refsDir, file);
    if (lower.includes('noah')) buckets.noah!.push(full);
    if (lower.includes('june')) buckets.june!.push(full);
    if (lower.includes('iris')) buckets.iris!.push(full);
    if (lower.includes('rook')) buckets['mr-rook']!.push(full);
    if (lower.includes('station')) buckets['meridian-station']!.push(full);
    if (lower.includes('control_room') || lower.includes('control room')) {
      buckets['control-room']!.push(full);
    }
    if (lower.includes('train')) buckets.train!.push(full);
  }
  return buckets;
}

/** Parses QC_TIMES / QC_TIMES_B from render.mjs and maps saved qc_full JPGs to shot numbers. */
export function mapQcFramesToShots(
  renderMjsPath: string,
  qcDir: string,
  shots: PZShot[],
): Record<number, string[]> {
  const byShot: Record<number, string[]> = {};
  for (const s of shots) byShot[s.id] = [];

  if (!fs.existsSync(renderMjsPath) || !fs.existsSync(qcDir)) return byShot;

  const src = fs.readFileSync(renderMjsPath, 'utf8');
  const extractArray = (name: string): number[] => {
    const re = new RegExp(`const\\s+${name}\\s*=\\s*\\[([\\s\\S]*?)\\];`);
    const match = src.match(re);
    if (!match?.[1]) return [];
    const stripped = match[1].replace(/\/\/[^\n]*/g, '');
    return stripped
      .split(',')
      .map((s) => Number.parseFloat(s.trim()))
      .filter((n) => Number.isFinite(n));
  };

  // Put back train_stop before Night 2 kinds? (Handled cleanly via spread above — wait, keep train_stop!)
  const qcA = extractArray('QC_TIMES');
  const qcB = extractArray('QC_TIMES_B');
  const v3A = extractArray('QC_A');
  const v3B = extractArray('QC_B');

  const assign = (times: number[], prefix: string) => {
    times.forEach((timeSec, idx) => {
      const fp = path.join(qcDir, `${prefix}_${String(idx).padStart(2, '0')}.jpg`);
      if (!fs.existsSync(fp)) return;
      const shot = shots.find((s) => timeSec >= s.start && timeSec < s.end);
      if (shot) {
        byShot[shot.id]!.push(fp);
      }
    });
  };

  assign(qcA, 'qc');
  assign(qcB, 'qcb');
  const n2A = extractArray('QC_A');
  const n2B = extractArray('QC_B');
  assign(v3A, 'v3a');
  assign(v3B, 'v3b');
  assign(n2A, 'n2a');
  assign(n2B, 'n2b');
  assign(n2A, 'n3a');
  assign(n2B, 'n3b');
  // Dedicated rendered-MP4 check frames for v3 full 27/27 coverage (only used if present in qcDir)
  const extraChecks: Array<[string, string]> = [
    ['rule4_windows', 'v3_rule4_check.jpg'],
    ['train_arrival', 'v3_s22_train.jpg'],
    ['train_stop', 'v3_s24_stop.jpg'],
    ['pa_welcome_back', 'v3_s26_pa.jpg'],
  ];
  for (const [kind, filename] of extraChecks) {
    const fp = path.join(qcDir, filename);
    if (!fs.existsSync(fp)) continue;
    const match = shots.find((s) => s.kind === kind);
    if (match) byShot[match.id] = [fp];
  }
  return byShot;
}

interface ShotKindSpec {
  environment: string;
  expectedCharacters: string[];
  expectedActions: string[];
  expectedProps: string[];
  expectedEmotion: EmotionalState;
  framing: StoryboardScene['framing'];
  visualSummary: string;
  isRevelationShot: boolean;
  exemptions: StoryboardExemption[];
}

/**
 * Storyboard metadata aligned with the actual Night 1 shot kinds in
 * Trial/Platform Zero/night1-animatic/index.html (renderAt switch cases).
 */
const NIGHT1_KIND_SPECS: Record<string, ShotKindSpec> = {
  station_open: {
    environment: 'meridian-station',
    expectedCharacters: ['noah'],
    expectedActions: ['establish', 'sweep_flashlight', 'observe'],
    expectedProps: ['flashlight', 'departure-board', 'fluorescent-lights'],
    expectedEmotion: 'calm',
    framing: 'wide',
    visualSummary: 'Wide vertical shot of Meridian Station with Noah holding flashlight facing dark tracks; CLOSED 1998 board.',
    isRevelationShot: false,
    exemptions: [],
  },
  rook_intro: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'mr-rook'],
    expectedActions: ['introduce', 'warn', 'speak'],
    expectedProps: ['badge', 'folder'],
    expectedEmotion: 'calm',
    framing: 'medium',
    visualSummary: 'Station two-shot of Mr. Rook warning Noah while Noah ID badge card introduces shift 1.',
    isRevelationShot: false,
    exemptions: [],
  },
  key_handoff: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'mr-rook'],
    expectedActions: ['hand_off', 'receive'],
    expectedProps: ['brass-key'],
    expectedEmotion: 'ominous',
    framing: 'macro',
    visualSummary: 'Close-up handoff and macro reveal of brass station key stamped with 0.',
    isRevelationShot: true,
    exemptions: [],
  },
  lore_tunnel: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'mr-rook'],
    expectedActions: ['pan_tunnel', 'react'],
    expectedProps: ['departure-board'],
    expectedEmotion: 'somber',
    framing: 'split_panel',
    visualSummary: 'Tunnel pan showing 7 missing passengers in 1998, followed by split-screen Rook and Noah eye reaction panels.',
    isRevelationShot: false,
    exemptions: [],
  },
  control_reveal: {
    environment: 'control-room',
    expectedCharacters: ['noah'],
    expectedActions: ['reveal', 'find'],
    expectedProps: ['monitors', 'rule-sheet', 'desk-lamp', 'pass-lever'],
    expectedEmotion: 'calm',
    framing: 'wide',
    visualSummary: 'Control room console reveal with green CRT monitors, amber desk lamp, lever, and pinned rule sheet.',
    isRevelationShot: false,
    exemptions: [],
  },
  rules_1_to_6: {
    environment: 'control-room',
    expectedCharacters: [],
    expectedActions: ['display_rules', 'read'],
    expectedProps: ['rule-sheet', 'monitors'],
    expectedEmotion: 'serious',
    framing: 'insert_card',
    visualSummary: 'Yellowed lined rule sheet displaying Rules 1-6 sequentially with miniature comic warning panels.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'stylistic_repetition',
        reason: 'Deliberate sequential rulebook cadence matching the serialized rules-horror format.',
      },
    ],
  },
  rule_7_scratch: {
    environment: 'control-room',
    expectedCharacters: [],
    expectedActions: ['zoom', 'scratch_out', 'reveal_ink'],
    expectedProps: ['rule-sheet'],
    expectedEmotion: 'uneasy',
    framing: 'close_up',
    visualSummary: 'Tight zoom on Rule 7 heavily scratched out in black ink with faint red ink underneath.',
    isRevelationShot: true,
    exemptions: [],
  },
  ritual_board: {
    environment: 'meridian-station',
    expectedCharacters: [],
    expectedActions: ['display_status', 'pass_tests'],
    expectedProps: ['departure-board'],
    expectedEmotion: 'calm',
    framing: 'medium',
    visualSummary: 'Midnight Ritual 1: departure board confirming 6/6 test runs passed at 11:59 PM.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'stylistic_repetition',
        reason: 'Part of the repeatable 4-shot Midnight Routine motif established for Nights 1-7.',
      },
    ],
  },
  ritual_gate: {
    environment: 'gate-4',
    expectedCharacters: [],
    expectedActions: ['lock_gate'],
    expectedProps: ['gate-4', 'padlock'],
    expectedEmotion: 'calm',
    framing: 'close_up',
    visualSummary: 'Midnight Ritual 2: heavy brass padlock snapping shut across Gate 4 iron bars.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'stylistic_repetition',
        reason: 'Part of the repeatable 4-shot Midnight Routine motif established for Nights 1-7.',
      },
    ],
  },
  ritual_crt: {
    environment: 'control-room',
    expectedCharacters: [],
    expectedActions: ['check_monitors'],
    expectedProps: ['monitors'],
    expectedEmotion: 'calm',
    framing: 'insert_card',
    visualSummary: 'Midnight Ritual 3: 4-camera green CRT sweep showing Platforms 1-4 empty.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'stylistic_repetition',
        reason: 'Part of the repeatable 4-shot Midnight Routine motif established for Nights 1-7.',
      },
    ],
  },
  ritual_logbook: {
    environment: 'control-room',
    expectedCharacters: [],
    expectedActions: ['write_log'],
    expectedProps: ['logbook', 'monitors'],
    expectedEmotion: 'calm',
    framing: 'insert_card',
    visualSummary: 'Midnight Ritual 4: logbook card typing "Night 1. Quiet." over dimmed control room.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'stylistic_repetition',
        reason: 'Part of the repeatable 4-shot Midnight Routine motif established for Nights 1-7.',
      },
    ],
  },
  platform_zero: {
    environment: 'meridian-station',
    expectedCharacters: [],
    expectedActions: ['flicker_board', 'display_anomaly'],
    expectedProps: ['departure-board', 'clock', 'signal-lamp'],
    expectedEmotion: 'tense',
    framing: 'medium',
    visualSummary: 'Departure board flickers to PLATFORM ZERO / 00:00 as analog clock stops at 12:16 AM in emergency red.',
    isRevelationShot: true,
    exemptions: [],
  },
  override_fail: {
    environment: 'control-room',
    expectedCharacters: ['noah'],
    expectedActions: ['slam_lever', 'override_fail'],
    expectedProps: ['pass-lever', 'signal-lamp', 'monitors'],
    expectedEmotion: 'urgent',
    framing: 'close_up',
    visualSummary: 'Red-tipped pass lever moves forward while alert CRT and banner show OVERRIDE FAILED — SIGNAL LOCKED RED.',
    isRevelationShot: false,
    exemptions: [],
  },
  train_arrival: {
    environment: 'platform-zero',
    expectedCharacters: [],
    expectedActions: ['train_arrive', 'train_stop'],
    expectedProps: ['train', 'train-windows', 'signal-lamp', 'departure-board'],
    expectedEmotion: 'dread',
    framing: 'wide',
    visualSummary: 'Seventh dark steel train glides out of tunnel with pitch-black windows and no driver, coming to a stop.',
    isRevelationShot: true,
    exemptions: [],
  },
  june_knocks: {
    environment: 'train-interior',
    expectedCharacters: ['june'],
    expectedActions: ['doors_open', 'knock_glass'],
    expectedProps: ['train-doors', 'train-windows', 'paper-star'],
    expectedEmotion: 'quiet_dread',
    framing: 'close_up',
    visualSummary: 'Close-up on dark carriage glass showing June Vale (mustard cardigan, yellow star clip, paper star) knocking three times.',
    isRevelationShot: true,
    exemptions: [
      {
        type: 'intentional_silence',
        reason: 'Deliberate dead-air silence bed letting three distinct glass knocks carry maximum dread.',
      },
    ],
  },
  pa_welcome_back: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'station-pa'],
    expectedActions: ['pa_announce', 'react'],
    expectedProps: ['pa-speaker'],
    expectedEmotion: 'eerily_calm',
    framing: 'split_panel',
    visualSummary: 'Ceiling PA horn radiating red sound arcs paired with inset close-up of Noah shocked with red signal reflection.',
    isRevelationShot: true,
    exemptions: [],
  },
  vote_modal: {
    environment: 'control-room',
    expectedCharacters: [],
    expectedActions: ['prompt_vote'],
    expectedProps: ['monitors'],
    expectedEmotion: 'tense',
    framing: 'ui_modal',
    visualSummary: 'Interactive binary choice modal (A: Check the camera / B: Shut down & leave) + delayed follow pill.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'audience_cta',
        reason: 'Intentional serialized interactive ending card with zero narration overlap.',
      },
    ],
  },
  // ---- Night 1 v3 Living Graphic Novel Shot Kinds (27 shots) ----
  noah_badge_arrival: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'mr-rook'],
    expectedActions: ['introduce', 'observe'],
    expectedProps: ['badge'],
    expectedEmotion: 'calm',
    framing: 'medium',
    visualSummary: 'Medium shot of Noah at station turnstile with clipped NOAH VALE jacket ID badge as Rook enters from shadow.',
    isRevelationShot: false,
    exemptions: [],
  },
  rook_warning: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'mr-rook'],
    expectedActions: ['warn', 'speak'],
    expectedProps: ['brass-key'],
    expectedEmotion: 'calm',
    framing: 'medium',
    visualSummary: 'Tight authority shot of Mr. Rook delivering the seventh-train warning with Noah shoulder silhouette in foreground.',
    isRevelationShot: false,
    exemptions: [],
  },
  abandoned_1998: {
    environment: 'meridian-station',
    expectedCharacters: [],
    expectedActions: ['pan_tunnel', 'establish'],
    expectedProps: ['departure-board'],
    expectedEmotion: 'somber',
    framing: 'wide',
    visualSummary: 'Lateral pan across dusty abandoned bench, 7 missing-passenger silhouettes, and fluttering CLOSED 1998 caution tape.',
    isRevelationShot: false,
    exemptions: [],
  },
  lights_back_on: {
    environment: 'meridian-station',
    expectedCharacters: ['noah'],
    expectedActions: ['walk', 'establish'],
    expectedProps: ['fluorescent-lights', 'departure-board'],
    expectedEmotion: 'calm',
    framing: 'wide',
    visualSummary: 'Ceiling fluorescents clack ON sequentially front-to-back as Noah walks toward control stairs; board reads TEST RUNS: ACTIVE.',
    isRevelationShot: false,
    exemptions: [],
  },
  rule1_gate: {
    environment: 'gate-4',
    expectedCharacters: [],
    expectedActions: ['display_rules', 'rattle_gate'],
    expectedProps: ['gate-4', 'padlock'],
    expectedEmotion: 'serious',
    framing: 'close_up',
    visualSummary: 'Full-frame steel Gate 4 bars and padlock rattling under compact RULE 1 banner.',
    isRevelationShot: false,
    exemptions: [],
  },
  rule2_corridor: {
    environment: 'meridian-station',
    expectedCharacters: ['noah'],
    expectedActions: ['display_rules', 'walk'],
    expectedProps: ['fluorescent-lights'],
    expectedEmotion: 'uneasy',
    framing: 'medium',
    visualSummary: 'Noah walking forward briskly as a tall dark shadow lags one step too close behind him with STEP. SFX.',
    isRevelationShot: false,
    exemptions: [],
  },
  rule3_pa: {
    environment: 'meridian-station',
    expectedCharacters: ['noah', 'station-pa'],
    expectedActions: ['display_rules', 'pa_announce'],
    expectedProps: ['pa-speaker'],
    expectedEmotion: 'uneasy',
    framing: 'close_up',
    visualSummary: 'Low-angle ceiling PA horn crackling with crimson static arcs above Noah freezing in foreground.',
    isRevelationShot: false,
    exemptions: [],
  },
  rule4_windows: {
    environment: 'platform-zero',
    expectedCharacters: ['noah'],
    expectedActions: ['display_rules', 'avert_gaze'],
    expectedProps: ['train', 'train-windows'],
    expectedEmotion: 'uneasy',
    framing: 'medium',
    visualSummary: 'Noah averting gaze downward while pitch-black unlit subway cars slice continuously behind him.',
    isRevelationShot: false,
    exemptions: [],
  },
  rule5_cam4: {
    environment: 'control-room',
    expectedCharacters: ['noah'],
    expectedActions: ['display_rules', 'hesitate'],
    expectedProps: ['monitors'],
    expectedEmotion: 'tense',
    framing: 'close_up',
    visualSummary: 'Extreme close-up of CAM 4 CRT static snow with Noah hand hovering over toggle and pulling back.',
    isRevelationShot: false,
    exemptions: [],
  },
  rule6_board: {
    environment: 'control-room',
    expectedCharacters: [],
    expectedActions: ['display_rules', 'flicker_board'],
    expectedProps: ['departure-board'],
    expectedEmotion: 'tense',
    framing: 'medium',
    visualSummary: 'Control room glass OTS framing overhead board blipping 00:00 above the red SHUT DOWN toggle.',
    isRevelationShot: false,
    exemptions: [],
  },
  ritual_desk: {
    environment: 'control-room',
    expectedCharacters: ['noah'],
    expectedActions: ['write_log'],
    expectedProps: ['logbook', 'brass-key', 'clock'],
    expectedEmotion: 'calm',
    framing: 'insert_card',
    visualSummary: 'Top-down desk framing Noah hand writing "Night 1. Quiet." beside resting stamped-0 brass key and 12:00 AM clock.',
    isRevelationShot: false,
    exemptions: [
      {
        type: 'stylistic_repetition',
        reason: 'Part of the repeatable 4-shot Midnight Routine motif established for Nights 1-7.',
      },
    ],
  },
  lever_slam: {
    environment: 'control-room',
    expectedCharacters: ['noah'],
    expectedActions: ['slam_lever'],
    expectedProps: ['pass-lever'],
    expectedEmotion: 'urgent',
    framing: 'close_up',
    visualSummary: 'Noah navy-sleeved hand gripping and slamming the red-tipped OVERRIDE pass lever forward with CLUNK! SFX.',
    isRevelationShot: false,
    exemptions: [],
  },
  signal_red_lock: {
    environment: 'meridian-station',
    expectedCharacters: [],
    expectedActions: ['override_fail'],
    expectedProps: ['signal-lamp'],
    expectedEmotion: 'urgent',
    framing: 'close_up',
    visualSummary: 'Track signal lamp buzzing and locked blazing emergency red (green bulb dead).',
    isRevelationShot: false,
    exemptions: [],
  },
  empty_cab: {
    environment: 'platform-zero',
    expectedCharacters: [],
    expectedActions: ['reveal_empty_cab'],
    expectedProps: ['train', 'train-windows'],
    expectedEmotion: 'dread',
    framing: 'close_up',
    visualSummary: 'Extreme close-up straight into dark reflective train windshield showing completely empty driver seat and dead controls.',
    isRevelationShot: true,
    exemptions: [],
  },
  train_stop: {
    environment: 'platform-zero',
    expectedCharacters: [],
    expectedActions: ['train_stop'],
    expectedProps: ['train', 'train-windows', 'signal-lamp'],
    expectedEmotion: 'dread',
    framing: 'wide',
    visualSummary: 'Locked symmetrical halt on Platform 4 with RULE 4 banner and ambient drop into dead silence.',
    isRevelationShot: false,
    exemptions: [],
  },
  // ---- Night 2 ("The Empty Train") Shot Kinds (20 shots) ----
  branch_a_card:       { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['check_monitors'], expectedProps: ['monitors'], expectedEmotion: 'tense', framing: 'close_up', visualSummary: 'CAM 4 rewind CCTV showing Noah seated.', isRevelationShot: false, exemptions: [] },
  branch_a_rewind:     { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['check_monitors'], expectedProps: ['monitors'], expectedEmotion: 'tense', framing: 'close_up', visualSummary: 'Tall red-rimmed shadow figure stands directly behind Noah on CAM 4.', isRevelationShot: true, exemptions: [] },
  branch_a_turn_empty: { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['turn_around'], expectedProps: [], expectedEmotion: 'tense', framing: 'medium', visualSummary: 'Noah whips around to completely empty doorway & chair.', isRevelationShot: false, exemptions: [] },
  platform_zero_ret:   { environment: 'meridian-station', expectedCharacters: [], expectedActions: ['display_anomaly'], expectedProps: ['clock', 'departure-board', 'signal-lamp'], expectedEmotion: 'tense', framing: 'medium', visualSummary: '12:16 AM clock + clear PLATFORM ZERO · 00:00 · AGAIN board over empty track void.', isRevelationShot: true, exemptions: [] },
  train_return:        { environment: 'platform-zero',    expectedCharacters: [], expectedActions: ['train_arrive'], expectedProps: ['train', 'signal-lamp', 'departure-board'], expectedEmotion: 'dread', framing: 'wide', visualSummary: 'Same steel-grey train returns into red-washed station.', isRevelationShot: false, exemptions: [] },
  empty_seats:         { environment: 'platform-zero',    expectedCharacters: [], expectedActions: ['establish'], expectedProps: ['train', 'train-windows'], expectedEmotion: 'dread', framing: 'close_up', visualSummary: 'Close-up through windows showing empty subway benches and swaying straps.', isRevelationShot: true, exemptions: [] },
  tracking_blank:      { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['check_monitors'], expectedProps: ['monitors'], expectedEmotion: 'uneasy', framing: 'medium', visualSummary: 'Blank green radar CRT reading NO TRAIN DETECTED + Noah confused inset.', isRevelationShot: false, exemptions: [] },
  cam_check_empty:     { environment: 'control-room',     expectedCharacters: [], expectedActions: ['check_monitors'], expectedProps: ['monitors'], expectedEmotion: 'uneasy', framing: 'insert_card', visualSummary: '4-camera green CRT sweep showing all platforms empty.', isRevelationShot: false, exemptions: [] },
  intercom_unplugged:  { environment: 'control-room',     expectedCharacters: [], expectedActions: ['display_anomaly'], expectedProps: ['intercom'], expectedEmotion: 'tense', framing: 'close_up', visualSummary: 'Cream intercom box glowing active with cord dangling unplugged below EMPTY socket.', isRevelationShot: true, exemptions: [] },
  intercom_call_1:     { environment: 'control-room',     expectedCharacters: ['june'], expectedActions: ['whisper'], expectedProps: ['intercom'], expectedEmotion: 'quiet_dread', framing: 'close_up', visualSummary: 'Vibrating speaker grille whispering "Noah?" in dead silence.', isRevelationShot: true, exemptions: [{ type: 'intentional_silence', reason: 'Dead-air silence drop isolating June whisper.' }] },
  hand_hover_switch:   { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['hesitate'], expectedProps: ['intercom'], expectedEmotion: 'uneasy', framing: 'close_up', visualSummary: 'Noah trembling hand frozen inches above red TALK switch.', isRevelationShot: false, exemptions: [] },
  memory_flash_beat:   { environment: 'control-room',     expectedCharacters: ['noah', 'june'], expectedActions: ['remember'], expectedProps: ['paper-star'], expectedEmotion: 'somber', framing: 'split_panel', visualSummary: 'Warm amber 1998 memory flashes of 8yo sister hand holding 3yo hand + star.', isRevelationShot: true, exemptions: [{ type: 'visual_metaphor', reason: 'Stylized abstract memory flash, not literal flashback.' }] },
  intercom_call_2:     { environment: 'control-room',     expectedCharacters: ['june'], expectedActions: ['whisper'], expectedProps: ['intercom'], expectedEmotion: 'quiet_dread', framing: 'close_up', visualSummary: 'Speaker grille pulsing with "Little Noey... are you still there?" in dead silence.', isRevelationShot: true, exemptions: [{ type: 'intentional_silence', reason: 'Dead-air silence drop isolating June nickname whisper.' }] },
  intercom_dead:       { environment: 'control-room',     expectedCharacters: [], expectedActions: ['display_status'], expectedProps: ['intercom'], expectedEmotion: 'quiet_dread', framing: 'close_up', visualSummary: 'Dead intercom box with black LED and LINE DEAD. flatline.', isRevelationShot: false, exemptions: [] },
  desk_paper_star:     { environment: 'control-room',     expectedCharacters: [], expectedActions: ['reveal'], expectedProps: ['brass-key', 'paper-star'], expectedEmotion: 'uneasy', framing: 'macro', visualSummary: 'Top-down desk framing brass key 0 beside unexplained folded paper star.', isRevelationShot: true, exemptions: [] },
  star_flip:           { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['turn_star'], expectedProps: ['paper-star'], expectedEmotion: 'tense', framing: 'macro', visualSummary: 'Noah inked hands and outward navy sleeves flipping the paper star over.', isRevelationShot: false, exemptions: [] },
  star_message:        { environment: 'control-room',     expectedCharacters: ['noah'], expectedActions: ['reveal'], expectedProps: ['paper-star'], expectedEmotion: 'dread', framing: 'macro', visualSummary: 'Back of paper star reading exact 5 words: YOU PROMISED TO FIND ME.', isRevelationShot: true, exemptions: [] },
  // ---- Night 3 ("The Passenger List") Shot Kinds (19 shots) ----
  branch_a_intercom:    { environment: 'control-room', expectedCharacters: ['june'], expectedActions: ['whisper'], expectedProps: ['intercom'], expectedEmotion: 'quiet_dread', framing: 'close_up', visualSummary: 'Vibrating cream intercom speaker grille whispering Branch A line.', isRevelationShot: true, exemptions: [{ type: 'intentional_silence', reason: 'Dead-air silence drop isolating June whisper.' }] },
  drawer_unlock_pop:    { environment: 'control-room', expectedCharacters: [], expectedActions: ['display_anomaly'], expectedProps: ['filing-cabinet', 'manifest-1998'], expectedEmotion: 'tense', framing: 'close_up', visualSummary: '1998 filing cabinet lock clicks open autonomously revealing ledger.', isRevelationShot: true, exemptions: [] },
  control_room_search:  { environment: 'control-room', expectedCharacters: ['noah'], expectedActions: ['search_records'], expectedProps: ['filing-cabinet'], expectedEmotion: 'dread', framing: 'wide', visualSummary: 'Noah leaning cautiously toward open cabinet beneath Meridian Plat 4 window.', isRevelationShot: false, exemptions: [] },
  pull_ledger:          { environment: 'control-room', expectedCharacters: ['noah'], expectedActions: ['retrieve_manifest'], expectedProps: ['manifest-1998', 'filing-cabinet'], expectedEmotion: 'uneasy', framing: 'close_up', visualSummary: 'Noah inked hand pulls leather 1998 Passenger Manifest from drawer.', isRevelationShot: false, exemptions: [] },
  manifest_desk_open:   { environment: 'control-room', expectedCharacters: [], expectedActions: ['reveal'], expectedProps: ['manifest-1998', 'brass-key', 'paper-star'], expectedEmotion: 'uneasy', framing: 'macro', visualSummary: 'Top-down desk framing brass key 0, paper star, and open 1998 ledger.', isRevelationShot: false, exemptions: [] },
  manifest_seven_names: { environment: 'control-room', expectedCharacters: ['noah'], expectedActions: ['scan_manifest'], expectedProps: ['manifest-1998'], expectedEmotion: 'uneasy', framing: 'close_up', visualSummary: 'Rows 1-6 stamped MISSING as Noah pointing finger glides down margin.', isRevelationShot: false, exemptions: [] },
  page_turn_last:       { environment: 'control-room', expectedCharacters: [], expectedActions: ['turn_page'], expectedProps: ['manifest-1998'], expectedEmotion: 'tense', framing: 'close_up', visualSummary: 'Curled page flip revealing final entry page 2/2.', isRevelationShot: false, exemptions: [] },
  margin_note_macro:    { environment: 'control-room', expectedCharacters: [], expectedActions: ['reveal'], expectedProps: ['manifest-1998'], expectedEmotion: 'quiet_dread', framing: 'macro', visualSummary: 'Macro handwritten note: Passenger seven was travelling with her brother.', isRevelationShot: true, exemptions: [] },
  june_vale_reveal:     { environment: 'control-room', expectedCharacters: ['noah'], expectedActions: ['freeze_hand'], expectedProps: ['manifest-1998'], expectedEmotion: 'somber', framing: 'macro', visualSummary: 'Row 7 JUNE VALE · AGE 8 · MISSING with trembling hand below.', isRevelationShot: true, exemptions: [] },
  noah_memory_sister:   { environment: 'control-room', expectedCharacters: ['noah', 'june'], expectedActions: ['remember'], expectedProps: ['paper-star'], expectedEmotion: 'somber', framing: 'split_panel', visualSummary: 'Amber 1998 sister hand flash inside Noah stunned close-up.', isRevelationShot: true, exemptions: [{ type: 'visual_metaphor', reason: 'Stylized brief memory flash, not literal flashback.' }] },
  noah_ots_ledger:      { environment: 'control-room', expectedCharacters: ['noah'], expectedActions: ['stare_at_ledger'], expectedProps: ['manifest-1998'], expectedEmotion: 'tense', framing: 'medium', visualSummary: 'OTS Noah staring at open 7. JUNE VALE ledger under swinging lamp.', isRevelationShot: false, exemptions: [] },
  clock_stop_macro:     { environment: 'control-room', expectedCharacters: [], expectedActions: ['display_anomaly'], expectedProps: ['clock'], expectedEmotion: 'tense', framing: 'macro', visualSummary: 'Cream analogue clock stops dead at 12:16 AM.', isRevelationShot: true, exemptions: [{ type: 'intentional_silence', reason: 'Tick... tick... dead stop silence.' }] },
  crt_power_on:         { environment: 'control-room', expectedCharacters: [], expectedActions: ['display_anomaly'], expectedProps: ['monitors'], expectedEmotion: 'uneasy', framing: 'medium', visualSummary: 'Retro CRT monitor ignites autonomously revealing dark carriage 4.', isRevelationShot: true, exemptions: [] },
  june_window_seat:     { environment: 'control-room', expectedCharacters: ['june'], expectedActions: ['sit_by_window'], expectedProps: ['monitors', 'paper-star'], expectedEmotion: 'quiet_dread', framing: 'medium', visualSummary: '8yo June Vale seated beside train window holding folded paper star.', isRevelationShot: true, exemptions: [] },
  empty_seat_pan:       { environment: 'control-room', expectedCharacters: ['june'], expectedActions: ['sit_by_window'], expectedProps: ['monitors'], expectedEmotion: 'dread', framing: 'medium', visualSummary: 'Pan right revealing SEAT RESERVED empty bench beside June.', isRevelationShot: false, exemptions: [] },
  photo_taped_glass:    { environment: 'control-room', expectedCharacters: [], expectedActions: ['reveal'], expectedProps: ['monitors', 'photo-noah'], expectedEmotion: 'tense', framing: 'close_up', visualSummary: 'Taped Polaroid photograph of Noah on carriage glass.', isRevelationShot: true, exemptions: [] },
  photo_zoom_noah:      { environment: 'control-room', expectedCharacters: ['noah'], expectedActions: ['see_self_photo'], expectedProps: ['photo-noah'], expectedEmotion: 'shocked', framing: 'macro', visualSummary: 'Macro push on Noah Polaroid YESTERDAY w/ ghostly glass reflection.', isRevelationShot: true, exemptions: [] },
  rail_clank_cut:       { environment: 'control-room', expectedCharacters: [], expectedActions: ['impact_cut'], expectedProps: ['photo-noah'], expectedEmotion: 'shocked', framing: 'macro', visualSummary: 'Sharp rail CLANK! impact flash cutting to black.', isRevelationShot: false, exemptions: [] },
};

export function buildStoryboardScenes(
  episodeId: string,
  storyConfig: PZStoryConfig,
  referenceAssets: Record<string, string[]>,
  qcFramesByShotNumber: Record<number, string[]>,
): StoryboardScene[] {
  return storyConfig.shots.map((shot) => {
    const spec = NIGHT1_KIND_SPECS[shot.kind];
    const captions = storyConfig.captions
      .filter((c) => c.e > shot.start && c.s < shot.end)
      .map((c) => stripHtml(c.html));

    const env = spec?.environment ?? 'meridian-station';
    const chars = spec?.expectedCharacters ?? [];
    const props = spec?.expectedProps ?? [];

    const refs = new Set<string>();
    for (const c of chars) {
      for (const r of referenceAssets[c] ?? []) refs.add(r);
    }
    for (const r of referenceAssets[env] ?? []) refs.add(r);
    if (props.includes('train') || env === 'train-interior' || env === 'platform-zero') {
      for (const r of referenceAssets.train ?? []) refs.add(r);
    }

    const padded = String(shot.id).padStart(2, '0');
    const epPrefix = episodeId.toUpperCase().replace(/[^A-Z0-9]/g, '_');

    // Explicit evidence mode for v3.1+ dramatized Rule 1-6 scenes (baseline night-01 & night-01-v3 stay untouched!)
    let evidenceMode: StoryboardScene['evidenceMode'] | undefined;
    if (episodeId === 'night-01-v3.1') {
      if (/^rule[1-6]_/.test(shot.kind)) evidenceMode = 'dramatic';
      else if (shot.kind === 'abandoned_1998' || shot.kind === 'lights_back_on') evidenceMode = 'atmospheric';
      else if (shot.kind === 'rule_7_scratch' || shot.kind === 'control_reveal') evidenceMode = 'informational';
      else evidenceMode = 'literal';
    }

    return {
      sceneId: `${epPrefix}_S${padded}_${shot.kind.toUpperCase()}`,
      shotNumber: shot.id,
      kind: shot.kind,
      start: shot.start,
      end: shot.end,
      duration: Number((shot.end - shot.start).toFixed(3)),
      clock: shot.clock,
      danger: shot.danger,
      hudBadges: [shot.b1, shot.b2].filter((b) => b.trim().length > 0),
      environment: env,
      expectedCharacters: [...chars],
      expectedActions: [...(spec?.expectedActions ?? [])],
      expectedProps: [...props],
      expectedEmotion: spec?.expectedEmotion ?? 'neutral',
      framing: spec?.framing ?? 'medium',
      visualSummary: spec?.visualSummary ?? `Shot ${shot.id}: ${shot.kind}`,
      isRequired: true,
      isRevelationShot: spec?.isRevelationShot ?? false,
      exemptions: [...(spec?.exemptions ?? [])],
      captionTexts: captions,
      referenceAssets: [...refs],
      generatedFrames: [...(qcFramesByShotNumber[shot.id] ?? [])],
      ...(evidenceMode ? { evidenceMode } : {}),
    };
  });
}

/** Resolves the Platform Zero root directory across legacy, vault, and repo layouts. */
export function resolvePlatformZeroRoot(checkerRoot: string): string {
  const candidates = [
    process.env.PLATFORM_ZERO_ROOT,
    path.resolve(checkerRoot, '..'),
    path.resolve(checkerRoot, '..', '..', '..', 'Trial', 'Platform Zero'),
    path.resolve(checkerRoot, '..', '..', 'series', 'platform-zero'),
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, 'night1-animatic', 'src', 'story-config.js'))) {
      return candidate;
    }
  }
  return path.resolve(checkerRoot, '..', '..', 'series', 'platform-zero');
}

/** Loads an existing Platform Zero episode (`night-01`, `night-01-v3`, or `night-01-v3.1`). */
export function loadPlatformZeroEpisode(
  platformZeroRoot: string,
  episodeId: string,
): LoadedEpisode {
  if (episodeId !== 'night-01' && episodeId !== 'night-01-v3' && episodeId !== 'night-01-v3.1' && episodeId !== 'night-02' && episodeId !== 'night-03') {
    throw new Error(`Unsupported episodeId "${episodeId}". Available: night-01, night-01-v3, night-01-v3.1, night-02, night-03`);
  }

  const animDir =
    episodeId === 'night-03'
      ? 'night3-animatic'
      : episodeId === 'night-02'
        ? 'night2-animatic'
        : episodeId === 'night-01-v3.1'
          ? 'night1-animatic-v3.1'
          : episodeId === 'night-01-v3'
            ? 'night1-animatic-v3'
            : 'night1-animatic';
  const qcSub = episodeId === 'night-01' ? 'qc_full' : 'qc';
  const storyConfigPath = path.join(platformZeroRoot, animDir, 'src', 'story-config.js');
  const narrationManifestPath = path.join(
    platformZeroRoot,
    'audio',
    'manifests',
    episodeId === 'night-03'
      ? 'night-03-timed.json'
      : episodeId === 'night-02'
        ? 'night-02-timed.json'
        : episodeId === 'night-01-v3.1'
          ? 'night-01-v3.1.json'
          : 'night-01-full.json',
  );
  const generationLogPath = path.join(
    platformZeroRoot,
    'audio',
    'generated',
    episodeId === 'night-03' ? 'night-03' : episodeId === 'night-02' ? 'night-02' : 'night-01',
    'generation_log.json',
  );
  const renderMjsPath = path.join(platformZeroRoot, animDir, 'render.mjs');
  const qcDir = path.join(platformZeroRoot, animDir, qcSub);
  const refsDir = path.join(platformZeroRoot, 'refs');

  const storyConfig = loadStoryConfigJs(storyConfigPath);
  const narrationManifest = loadNarrationManifestJson(narrationManifestPath);
  const generationLog = loadGenerationLogIfExists(generationLogPath);
  const referenceAssets = scanReferenceAssets(refsDir);
  const qcFramesByShotNumber = mapQcFramesToShots(renderMjsPath, qcDir, storyConfig.shots);
  const storyboardScenes = buildStoryboardScenes(
    episodeId,
    storyConfig,
    referenceAssets,
    qcFramesByShotNumber,
  );

  return {
    episodeId,
    platformZeroRoot,
    storyConfigPath,
    narrationManifestPath,
    storyConfigHash: hashContent(storyConfig),
    narrationManifestHash: hashContent(narrationManifest),
    storyConfig,
    narrationManifest,
    generationLog,
    referenceAssets,
    qcFramesByShotNumber,
    storyboardScenes,
  };
}
