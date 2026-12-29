// Platform Zero — Narration-Visual Alignment Checker Schemas & Runtime Validators
// Erasable-syntax TypeScript (Node 24 native strip mode + Vite/tsc strict compatible).

// ---------------------------------------------------------------------------
// 1. Existing Platform Zero Data Models (non-invasive adapters)
// ---------------------------------------------------------------------------

/** Mirrors a shot entry in Trial/Platform Zero/night1-animatic/src/story-config.js */
export interface PZShot {
  id: number;
  kind: string;
  start: number;
  end: number;
  clock: string;
  danger: boolean;
  b1: string;
  b2: string;
}

export interface PZRule {
  num: string;
  text: string;
  at: number;
  scratchedAt?: number;
}

export interface PZCaption {
  s: number;
  e: number;
  sp: string | null;
  html: string;
}

export interface PZStoryConfig {
  duration: number;
  fps: number;
  shots: PZShot[];
  rules: PZRule[];
  captions: PZCaption[];
}

/** Mirrors a dialogue entry in Trial/Platform Zero/audio/manifests/night-01-full.json */
export interface DialogueLine {
  id: string;
  character: string;
  start: number;
  max_duration: number;
  emotion: string;
  delivery: string;
  fx: string;
  text: string;
  output: string;
}

export interface NarrationManifest {
  episode: string;
  title: string;
  duration_seconds: number;
  video_input: string;
  video_output: string;
  model_design?: string;
  model_base?: string;
  dialogue: DialogueLine[];
}

export interface GenerationLogEntry {
  character: string;
  model: string;
  ref_sha256: string;
  seed: number;
  duration_s: number;
  sample_rate: number;
  emotion_note: string;
  delivery_note: string;
  text: string;
  timestamp: string;
}

export type GenerationLog = Record<string, GenerationLogEntry>;

/** Mirrors planned ShotDefinition from 08_SHOT_MANIFEST_AND_TIMELINE.md */
export interface ShotDefinition {
  id: string;
  durationSeconds: number;
  environment: string;
  characters: string[];
  props: string[];
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
  };
  actions: Array<{
    target: string;
    property: string;
    from: number;
    to: number;
    start: number;
    end: number;
    easing?: 'linear' | 'smooth' | 'easeIn' | 'easeOut';
  }>;
  audioCues: string[];
}

// ---------------------------------------------------------------------------
// 2. Narration Analyzer Schemas
// ---------------------------------------------------------------------------

export const NARRATIVE_IMPORTANCE_VALUES = ['critical', 'high', 'medium', 'low'] as const;
export type NarrativeImportance = (typeof NARRATIVE_IMPORTANCE_VALUES)[number];

export const EMOTIONAL_STATE_VALUES = [
  'calm',
  'ominous',
  'somber',
  'serious',
  'uneasy',
  'tense',
  'urgent',
  'dread',
  'quiet_dread',
  'eerily_calm',
  'shocked',
  'determined',
  'hopeful',
  'neutral',
] as const;
export type EmotionalState = (typeof EMOTIONAL_STATE_VALUES)[number];

export interface VisualEvidenceRequirement {
  id: string;
  description: string;
  category: 'character' | 'action' | 'prop' | 'environment' | 'text' | 'emotion' | 'lighting';
  required: boolean;
}

export const VISUAL_EVIDENCE_MODE_VALUES = [
  'literal',
  'dramatic',
  'symbolic',
  'atmospheric',
  'informational',
] as const;
export type VisualEvidenceMode = (typeof VISUAL_EVIDENCE_MODE_VALUES)[number];

export interface DramaticVisualAlternatives {
  characters: string[];
  actions: string[];
  props: string[];
  environments: string[];
}

export interface StoryEvent {
  id: string;
  segmentId: string;
  eventIndex: number;
  orderIndex: number;
  start: number;
  end: number;
  text: string;
  summary: string;
  characters: string[];
  actions: string[];
  props: string[];
  environments: string[];
  emotionalState: EmotionalState;
  narrativeImportance: NarrativeImportance;
  isRevelation: boolean;
  requiredVisualEvidence: VisualEvidenceRequirement[];
  evidenceModes?: VisualEvidenceMode[];
  dramaticAlternatives?: DramaticVisualAlternatives;
}

export interface NarrationSegmentAnalysis {
  segmentId: string;
  speaker: string;
  start: number;
  end: number;
  rawText: string;
  contentHash: string;
  events: StoryEvent[];
  confidence: number;
  analyzerId: string;
  cached: boolean;
}

export interface NarrationAnalysisResult {
  episodeId: string;
  manifestHash: string;
  totalSegments: number;
  totalEvents: number;
  cacheHits: number;
  cacheMisses: number;
  segments: NarrationSegmentAnalysis[];
  events: StoryEvent[];
}

// ---------------------------------------------------------------------------
// 3. Storyboard Representation & Validation Schemas
// ---------------------------------------------------------------------------

export interface StoryboardExemption {
  type: 'stylistic_repetition' | 'visual_metaphor' | 'intentional_silence' | 'audience_cta';
  reason: string;
}

/** Normalized storyboard scene enriched from PZShot (or ShotDefinition). */
export interface StoryboardScene {
  sceneId: string;
  shotNumber: number;
  kind: string;
  start: number;
  end: number;
  duration: number;
  clock: string;
  danger: boolean;
  hudBadges: string[];
  environment: string;
  expectedCharacters: string[];
  expectedActions: string[];
  expectedProps: string[];
  expectedEmotion: EmotionalState;
  framing: 'wide' | 'medium' | 'close_up' | 'macro' | 'split_panel' | 'insert_card' | 'ui_modal';
  visualSummary: string;
  isRequired: boolean;
  isRevelationShot: boolean;
  exemptions: StoryboardExemption[];
  captionTexts: string[];
  referenceAssets: string[];
  generatedFrames: string[];
  evidenceMode?: VisualEvidenceMode;
}

export interface EventCoverageLink {
  eventId: string;
  segmentId: string;
  importance: NarrativeImportance;
  matchedSceneIds: string[];
  primarySceneId: string | null;
  coverageScore: number; // 0..100
  missingCharacters: string[];
  missingActions: string[];
  missingProps: string[];
  missingEnvironments: string[];
  status: 'covered' | 'partial' | 'missing';
  evidenceModeUsed?: VisualEvidenceMode;
}

export const STORYBOARD_ISSUE_TYPES = [
  'missing_event',
  'partial_event_coverage',
  'chronological_order',
  'redundant_scene',
  'low_shot_diversity',
  'weak_narrative_progression',
  'pacing_too_fast',
  'pacing_too_slow',
  'revelation_underserved',
  'unmapped_scene',
] as const;
export type StoryboardIssueType = (typeof STORYBOARD_ISSUE_TYPES)[number];

export const SEVERITY_VALUES = ['critical', 'major', 'minor', 'info'] as const;
export type Severity = (typeof SEVERITY_VALUES)[number];

export interface StoryboardValidationIssue {
  id: string;
  type: StoryboardIssueType;
  severity: Severity;
  sceneIds: string[];
  eventIds: string[];
  message: string;
  why: string;
  whatToChange: string;
  exempted: boolean;
  exemptionReason?: string;
}

export interface StoryboardValidationResult {
  episodeId: string;
  totalEvents: number;
  coveredEvents: number;
  partialEvents: number;
  missingEvents: number;
  missingCriticalEventIds: string[];
  eventLinks: EventCoverageLink[];
  sceneEventMap: Record<string, string[]>;
  issues: StoryboardValidationIssue[];
  exemptedFindingsCount: number;
  metrics: {
    eventCoverageRatio: number;
    chronologicalOrderValid: boolean;
    uniqueShotKindRatio: number;
    meanShotDurationSec: number;
    medianShotDurationSec: number;
    revelationCoverageRatio: number;
  };
}

// ---------------------------------------------------------------------------
// 4. Deterministic Scoring Engine Schemas
// ---------------------------------------------------------------------------

export const SCORE_WEIGHTS = {
  narrationRelevance: 0.30,
  actionAccuracy: 0.20,
  characterConsistency: 0.15,
  environmentConsistency: 0.15,
  emotionalAlignment: 0.10,
  visualStorytelling: 0.10,
} as const;

export const SCORE_THRESHOLDS = {
  excellent: 90,
  good: 80,
  needsImprovement: 65,
} as const;

export const SCORE_BAND_VALUES = [
  'Excellent',
  'Good',
  'Needs improvement',
  'Rejected',
] as const;
export type ScoreBand = (typeof SCORE_BAND_VALUES)[number];

export interface ScoreBreakdown {
  narrationRelevance: number; // 0..100 (weight 30%)
  actionAccuracy: number; // 0..100 (weight 20%)
  characterConsistency: number; // 0..100 (weight 15%)
  environmentConsistency: number; // 0..100 (weight 15%)
  emotionalAlignment: number; // 0..100 (weight 10%)
  visualStorytelling: number; // 0..100 (weight 10%)
}

export interface CriticalDefect {
  id: string;
  source: 'storyboard' | 'visual' | 'continuity' | 'narration';
  code: string;
  description: string;
  why: string;
  whatToChange: string;
  resolved: boolean;
}

export interface ConfidenceTracking {
  /** 0..1 confidence score tracked SEPARATELY from quality score */
  overall: number;
  narrationConfidence: number;
  visualConfidence: number | null;
  source: 'deterministic_phase1' | 'hybrid_phase2';
  notes: string;
}

export interface SceneScoreResult {
  sceneId: string;
  breakdown: ScoreBreakdown;
  rawWeightedScore: number; // 0..100 before critical defect override
  effectiveScore: number; // 0..100 (never falsely elevated when overridden)
  rawBand: ScoreBand;
  effectiveBand: ScoreBand;
  criticalDefects: CriticalDefect[];
  overrideApplied: boolean;
  overrideReason: string | null;
  confidence: ConfidenceTracking;
}

// ---------------------------------------------------------------------------
// 5. Phase 2 Forward Schemas (Visual Alignment, Continuity, Regeneration)
// ---------------------------------------------------------------------------

export const VISUAL_DEFECT_TYPES = [
  'irrelevant_imagery',
  'incorrect_action',
  'missing_character',
  'missing_prop',
  'incorrect_location',
  'contradictory_visual',
  'emotional_mismatch',
  'floating_character',
  'sinking_character',
  'prop_clipping',
  'out_of_frame_crop',
  'hud_or_caption_overlap',
  'proportion_distortion',
  'premature_reveal',
  'frozen_frame',
] as const;
export type VisualDefectType = (typeof VISUAL_DEFECT_TYPES)[number];

export interface VisualDefect {
  id: string;
  type: VisualDefectType;
  severity: Severity;
  comparison: 'narration_vs_storyboard' | 'storyboard_vs_visual' | 'narration_vs_visual';
  evidence: string;
  why: string;
  whatToChange: string;
  resolved: boolean;
}

export interface ThreeWayComparison {
  narrationVsStoryboard: { aligned: boolean; score: number; notes: string };
  storyboardVsVisual: { aligned: boolean; score: number; notes: string };
  narrationVsVisual: { aligned: boolean; score: number; notes: string };
}

export interface VisualInspectionResult {
  sceneId: string;
  framePaths: string[];
  providerId: string;
  modelConfidence: number; // separate from quality score
  threeWay: ThreeWayComparison;
  defects: VisualDefect[];
  observedCharacters: string[];
  observedActions: string[];
  observedProps: string[];
  observedEnvironment: string;
  observedEmotion: EmotionalState;
  cached: boolean;
}

export interface CharacterState {
  characterId: string;
  appearance: string;
  clothing: string;
  location: string;
  action: string;
  expression: string;
  holdingProps: string[];
}

export interface PropState {
  propId: string;
  location: string;
  owner: string | null;
  state: string;
}

export interface EnvironmentState {
  environmentId: string;
  layoutNotes: string;
  lighting: string;
  atmosphere: string;
  clockDisplay?: string;
  dangerActive?: boolean;
}

export interface SceneStateSnapshot {
  sceneId: string;
  orderIndex: number;
  characters: Record<string, CharacterState>;
  props: Record<string, PropState>;
  environment: EnvironmentState;
}

export interface ContinuityIssue {
  id: string;
  fromSceneId: string;
  toSceneId: string;
  entityType: 'character' | 'prop' | 'environment' | 'lighting';
  entityId: string;
  field: string;
  previousValue: string;
  nextValue: string;
  severity: Severity;
  why: string;
  whatToChange: string;
  resolved: boolean;
}

export const REGENERATION_LEVEL_LABELS = {
  1: 'Visual-only regeneration',
  2: 'Storyboard correction and visual regeneration',
  3: 'Continuity correction',
  4: 'Narration revision and affected storyboard regeneration',
} as const;
export type RegenerationLevel = 1 | 2 | 3 | 4;

export interface SceneVersionRecord {
  sceneId: string;
  version: number;
  createdAt: string;
  imagePaths: string[];
  promptText: string | null;
  reportHash: string;
  score: number;
  band: ScoreBand;
  reason: string;
}

export interface ManualOverrideRecord {
  id: string;
  targetType: 'episode' | 'scene' | 'defect';
  targetId: string;
  approvedBy: string;
  reason: string;
  timestamp: string;
}

// ---------------------------------------------------------------------------
// 6. QA Report Schemas
// ---------------------------------------------------------------------------

export interface ActionableRecommendation {
  id: string;
  sceneId: string | null;
  priority: 'p0_blocker' | 'p1_high' | 'p2_medium' | 'p3_low';
  regenerationLevel: RegenerationLevel;
  regenerationLabel: string;
  issueSummary: string;
  why: string;
  whatToChange: string;
  affectedDownstreamSceneIds: string[];
}

export interface SceneQAReport {
  sceneId: string;
  shotNumber: number;
  kind: string;
  timeRange: { start: number; end: number; duration: number };
  validationStatus: 'validated_phase1' | 'validated_full' | 'unvalidated';
  associatedEventIds: string[];
  associatedSegmentIds: string[];
  storyboardIssues: StoryboardValidationIssue[];
  visualInspection: VisualInspectionResult | null;
  continuityIssues: ContinuityIssue[];
  score: SceneScoreResult;
  recommendations: ActionableRecommendation[];
  generatedFrames: string[];
  referenceAssets: string[];
}

export interface EpisodeReadinessGate {
  readyForRender: boolean;
  blockingReasons: string[];
  missingCriticalEventIds: string[];
  unresolvedCriticalVisualDefectIds: string[];
  criticalContinuityFailureIds: string[];
  unvalidatedRequiredSceneIds: string[];
  manualOverridesApplied: ManualOverrideRecord[];
}

export interface EpisodeQAReport {
  schemaVersion: '1.0.0';
  phase: 'phase1_storyboard_narration' | 'phase2_full_alignment';
  episodeId: string;
  episodeTitle: string;
  generatedAt: string;
  durationSeconds: number;
  fps: number;
  animationCadence: string;
  inputHashes: {
    storyConfigHash: string;
    narrationManifestHash: string;
  };
  summary: {
    totalScenes: number;
    totalNarrationSegments: number;
    totalStoryEvents: number;
    averageEffectiveScore: number;
    averageConfidence: number;
    bandCounts: Record<ScoreBand, number>;
    criticalDefectsCount: number;
    cacheHits: number;
    cacheMisses: number;
  };
  readinessGate: EpisodeReadinessGate;
  narrationAnalysis: NarrationAnalysisResult;
  storyboardValidation: StoryboardValidationResult;
  scenes: SceneQAReport[];
  recommendations: ActionableRecommendation[];
}

// ---------------------------------------------------------------------------
// 7. Strict Runtime Validators (Zero external dependencies)
// ---------------------------------------------------------------------------

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: string[] };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((item) => typeof item === 'string');
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isOneOf<T extends readonly string[]>(v: unknown, allowed: T): v is T[number] {
  return typeof v === 'string' && (allowed as readonly string[]).includes(v);
}

export function validateStoryEvent(input: unknown, path = 'event'): string[] {
  const errors: string[] = [];
  if (!isRecord(input)) return [`${path} must be an object`];

  if (typeof input.id !== 'string' || !input.id.trim()) errors.push(`${path}.id must be a non-empty string`);
  if (typeof input.segmentId !== 'string' || !input.segmentId.trim()) errors.push(`${path}.segmentId must be a non-empty string`);
  if (!isFiniteNumber(input.eventIndex) || input.eventIndex < 0) errors.push(`${path}.eventIndex must be >= 0`);
  if (!isFiniteNumber(input.orderIndex) || input.orderIndex < 0) errors.push(`${path}.orderIndex must be >= 0`);
  if (!isFiniteNumber(input.start) || input.start < 0) errors.push(`${path}.start must be >= 0`);
  if (!isFiniteNumber(input.end) || (isFiniteNumber(input.start) && input.end < input.start)) {
    errors.push(`${path}.end must be a number >= start`);
  }
  if (typeof input.text !== 'string' || !input.text.trim()) errors.push(`${path}.text must be a non-empty string`);
  if (typeof input.summary !== 'string' || !input.summary.trim()) errors.push(`${path}.summary must be a non-empty string`);
  if (!isStringArray(input.characters)) errors.push(`${path}.characters must be string[]`);
  if (!isStringArray(input.actions)) errors.push(`${path}.actions must be string[]`);
  if (!isStringArray(input.props)) errors.push(`${path}.props must be string[]`);
  if (!isStringArray(input.environments)) errors.push(`${path}.environments must be string[]`);
  if (!isOneOf(input.emotionalState, EMOTIONAL_STATE_VALUES)) {
    errors.push(`${path}.emotionalState must be one of ${EMOTIONAL_STATE_VALUES.join(', ')}`);
  }
  if (!isOneOf(input.narrativeImportance, NARRATIVE_IMPORTANCE_VALUES)) {
    errors.push(`${path}.narrativeImportance must be one of ${NARRATIVE_IMPORTANCE_VALUES.join(', ')}`);
  }
  if (typeof input.isRevelation !== 'boolean') errors.push(`${path}.isRevelation must be boolean`);

  if (!Array.isArray(input.requiredVisualEvidence)) {
    errors.push(`${path}.requiredVisualEvidence must be an array`);
  } else {
    const allowedCats = ['character', 'action', 'prop', 'environment', 'text', 'emotion', 'lighting'] as const;
    input.requiredVisualEvidence.forEach((ev, idx) => {
      if (!isRecord(ev)) {
        errors.push(`${path}.requiredVisualEvidence[${idx}] must be an object`);
        return;
      }
      if (typeof ev.id !== 'string' || !ev.id) errors.push(`${path}.requiredVisualEvidence[${idx}].id required`);
      if (typeof ev.description !== 'string' || !ev.description) errors.push(`${path}.requiredVisualEvidence[${idx}].description required`);
      if (!isOneOf(ev.category, allowedCats)) errors.push(`${path}.requiredVisualEvidence[${idx}].category invalid`);
      if (typeof ev.required !== 'boolean') errors.push(`${path}.requiredVisualEvidence[${idx}].required must be boolean`);
    });
  }

  return errors;
}

export function validateNarrationSegmentAnalysis(input: unknown): ValidationResult<NarrationSegmentAnalysis> {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ['segmentAnalysis must be an object'] };

  if (typeof input.segmentId !== 'string' || !input.segmentId.trim()) errors.push('segmentId must be a non-empty string');
  if (typeof input.speaker !== 'string' || !input.speaker.trim()) errors.push('speaker must be a non-empty string');
  if (!isFiniteNumber(input.start) || input.start < 0) errors.push('start must be >= 0');
  if (!isFiniteNumber(input.end) || (isFiniteNumber(input.start) && input.end < input.start)) errors.push('end must be >= start');
  if (typeof input.rawText !== 'string' || !input.rawText.trim()) errors.push('rawText must be a non-empty string');
  if (typeof input.contentHash !== 'string' || !input.contentHash.trim()) errors.push('contentHash must be a non-empty string');
  if (!isFiniteNumber(input.confidence) || input.confidence < 0 || input.confidence > 1) {
    errors.push('confidence must be a number between 0 and 1');
  }
  if (typeof input.analyzerId !== 'string' || !input.analyzerId.trim()) errors.push('analyzerId must be a non-empty string');
  if (typeof input.cached !== 'boolean') errors.push('cached must be boolean');

  if (!Array.isArray(input.events) || input.events.length === 0) {
    errors.push('events must be a non-empty array');
  } else {
    input.events.forEach((ev, idx) => {
      errors.push(...validateStoryEvent(ev, `events[${idx}]`));
    });
  }

  return errors.length === 0
    ? { ok: true, value: input as unknown as NarrationSegmentAnalysis }
    : { ok: false, errors };
}

export function validateNarrationManifest(input: unknown): ValidationResult<NarrationManifest> {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ['manifest must be an object'] };

  if (typeof input.episode !== 'string' || !input.episode.trim()) errors.push('episode required');
  if (typeof input.title !== 'string' || !input.title.trim()) errors.push('title required');
  if (!isFiniteNumber(input.duration_seconds) || input.duration_seconds <= 0) errors.push('duration_seconds must be > 0');
  if (!Array.isArray(input.dialogue) || input.dialogue.length === 0) {
    errors.push('dialogue must be a non-empty array');
  } else {
    input.dialogue.forEach((line, idx) => {
      if (!isRecord(line)) {
        errors.push(`dialogue[${idx}] must be an object`);
        return;
      }
      if (typeof line.id !== 'string' || !line.id) errors.push(`dialogue[${idx}].id required`);
      if (typeof line.character !== 'string' || !line.character) errors.push(`dialogue[${idx}].character required`);
      if (!isFiniteNumber(line.start) || line.start < 0) errors.push(`dialogue[${idx}].start must be >= 0`);
      if (!isFiniteNumber(line.max_duration) || line.max_duration <= 0) errors.push(`dialogue[${idx}].max_duration must be > 0`);
      if (typeof line.text !== 'string' || !line.text.trim()) errors.push(`dialogue[${idx}].text required`);
    });
  }

  return errors.length === 0
    ? { ok: true, value: input as unknown as NarrationManifest }
    : { ok: false, errors };
}

export function validatePZStoryConfig(input: unknown): ValidationResult<PZStoryConfig> {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ['storyConfig must be an object'] };

  if (!isFiniteNumber(input.duration) || input.duration <= 0) errors.push('duration must be > 0');
  if (!isFiniteNumber(input.fps) || input.fps <= 0) errors.push('fps must be > 0');
  if (!Array.isArray(input.shots) || input.shots.length === 0) {
    errors.push('shots must be a non-empty array');
  } else {
    input.shots.forEach((shot, idx) => {
      if (!isRecord(shot)) {
        errors.push(`shots[${idx}] must be an object`);
        return;
      }
      if (!isFiniteNumber(shot.id)) errors.push(`shots[${idx}].id must be a number`);
      if (typeof shot.kind !== 'string' || !shot.kind) errors.push(`shots[${idx}].kind required`);
      if (!isFiniteNumber(shot.start) || shot.start < 0) errors.push(`shots[${idx}].start must be >= 0`);
      if (!isFiniteNumber(shot.end) || (isFiniteNumber(shot.start) && shot.end <= shot.start)) {
        errors.push(`shots[${idx}].end must be > start`);
      }
    });
  }
  if (!Array.isArray(input.rules)) errors.push('rules must be an array');
  if (!Array.isArray(input.captions)) errors.push('captions must be an array');

  return errors.length === 0
    ? { ok: true, value: input as unknown as PZStoryConfig }
    : { ok: false, errors };
}

export function validateScoreBreakdown(input: unknown): ValidationResult<ScoreBreakdown> {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ['breakdown must be an object'] };

  const keys: Array<keyof ScoreBreakdown> = [
    'narrationRelevance',
    'actionAccuracy',
    'characterConsistency',
    'environmentConsistency',
    'emotionalAlignment',
    'visualStorytelling',
  ];
  for (const k of keys) {
    const val = input[k];
    if (!isFiniteNumber(val) || val < 0 || val > 100) {
      errors.push(`${k} must be a finite number in [0, 100]`);
    }
  }
  return errors.length === 0
    ? { ok: true, value: input as unknown as ScoreBreakdown }
    : { ok: false, errors };
}

export function validateVisualInspectionResult(input: unknown): ValidationResult<VisualInspectionResult> {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ['visualInspection must be an object'] };

  if (typeof input.sceneId !== 'string' || !input.sceneId) errors.push('sceneId required');
  if (!isStringArray(input.framePaths)) errors.push('framePaths must be string[]');
  if (typeof input.providerId !== 'string' || !input.providerId) errors.push('providerId required');
  if (!isFiniteNumber(input.modelConfidence) || input.modelConfidence < 0 || input.modelConfidence > 1) {
    errors.push('modelConfidence must be in [0, 1]');
  }
  if (!isRecord(input.threeWay)) {
    errors.push('threeWay must be an object');
  } else {
    for (const key of ['narrationVsStoryboard', 'storyboardVsVisual', 'narrationVsVisual'] as const) {
      const part = input.threeWay[key];
      if (!isRecord(part)) {
        errors.push(`threeWay.${key} must be an object`);
        continue;
      }
      if (typeof part.aligned !== 'boolean') errors.push(`threeWay.${key}.aligned must be boolean`);
      if (!isFiniteNumber(part.score) || part.score < 0 || part.score > 100) {
        errors.push(`threeWay.${key}.score must be in [0, 100]`);
      }
      if (typeof part.notes !== 'string') errors.push(`threeWay.${key}.notes must be string`);
    }
  }
  if (!Array.isArray(input.defects)) {
    errors.push('defects must be an array');
  } else {
    input.defects.forEach((d, idx) => {
      if (!isRecord(d)) {
        errors.push(`defects[${idx}] must be an object`);
        return;
      }
      if (!isOneOf(d.type, VISUAL_DEFECT_TYPES)) errors.push(`defects[${idx}].type invalid`);
      if (!isOneOf(d.severity, SEVERITY_VALUES)) errors.push(`defects[${idx}].severity invalid`);
      if (typeof d.why !== 'string' || !d.why) errors.push(`defects[${idx}].why required`);
      if (typeof d.whatToChange !== 'string' || !d.whatToChange) errors.push(`defects[${idx}].whatToChange required`);
    });
  }
  if (!isStringArray(input.observedCharacters)) errors.push('observedCharacters must be string[]');
  if (!isStringArray(input.observedActions)) errors.push('observedActions must be string[]');
  if (!isStringArray(input.observedProps)) errors.push('observedProps must be string[]');
  if (typeof input.observedEnvironment !== 'string') errors.push('observedEnvironment must be string');
  if (!isOneOf(input.observedEmotion, EMOTIONAL_STATE_VALUES)) errors.push('observedEmotion invalid');

  return errors.length === 0
    ? { ok: true, value: input as unknown as VisualInspectionResult }
    : { ok: false, errors };
}
