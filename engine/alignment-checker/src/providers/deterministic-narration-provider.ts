// Deterministic zero-cost offline Narration Analyzer Provider.
// Extracts multiple ordered story events per narration segment, characters,
// actions, props, environments, emotional states, narrative importance,
// and concrete required visual evidence.
import type {
  DialogueLine,
  EmotionalState,
  NarrationSegmentAnalysis,
  NarrativeImportance,
  StoryEvent,
  VisualEvidenceRequirement,
} from '../schemas.ts';
import { EMOTIONAL_STATE_VALUES } from '../schemas.ts';
import type { AnalyzerContext, NarrationAnalyzerProvider } from './interfaces.ts';

interface RuleMatch {
  pattern: RegExp;
  label: string;
}

const CHARACTER_RULES: RuleMatch[] = [
  { pattern: /\bnoah\b|\bfirst shift\b|\byour\b|\byou\b/i, label: 'noah' },
  { pattern: /\brooks?\b|\bmr\.?\s*rook\b|\bsupervisor\b/i, label: 'mr-rook' },
  { pattern: /\blittle girl\b|\bjune\b|\bchild\b/i, label: 'june' },
  { pattern: /\bwelcome back\b|\bannouncement\b|\bpa\b/i, label: 'station-pa' },
  { pattern: /\bseven passengers\b|\bpassengers\b/i, label: 'passengers' },
];

const ACTION_RULES: RuleMatch[] = [
  { pattern: /\bclosed\b/i, label: 'establish' },
  { pattern: /\barrives?\b|\bglides?\b|\bout of the dark\b/i, label: 'train_arrive' },
  { pattern: /\bstops?\b/i, label: 'train_stop' },
  { pattern: /\bdo not let .* stop\b/i, label: 'warn' },
  { pattern: /\bstamped\b|\bkey\b/i, label: 'hand_off' },
  { pattern: /\bvanished\b/i, label: 'pan_tunnel' },
  { pattern: /\breopened\b/i, label: 'pan_tunnel' },
  { pattern: /\bfind\b/i, label: 'find' },
  { pattern: /\bscratched out\b/i, label: 'scratch_out' },
  { pattern: /\bred ink\b/i, label: 'reveal_ink' },
  { pattern: /\bpassed\b/i, label: 'pass_tests' },
  { pattern: /\block\b/i, label: 'lock_gate' },
  { pattern: /\bcheck\b.*\bfeeds?\b/i, label: 'check_monitors' },
  { pattern: /\bwrite\b/i, label: 'write_log' },
  { pattern: /\bflickers?\b/i, label: 'flicker_board' },
  { pattern: /\bno platform zero\b|\bplatform zero\b/i, label: 'display_anomaly' },
  { pattern: /\bslam\b.*\blever\b/i, label: 'slam_lever' },
  { pattern: /\bstays?\s+red\b/i, label: 'override_fail' },
  { pattern: /\bdoors?\s+(?:slide\s+open|don'?t\s+open)\b/i, label: 'doors_open' },
  { pattern: /\bknocks?\b/i, label: 'knock_glass' },
  { pattern: /\bwelcome back\b/i, label: 'pa_announce' },
];

const PROP_RULES: RuleMatch[] = [
  { pattern: /\bstamped\b|\bkey\b/i, label: 'brass-key' },
  { pattern: /\byellowed sheet\b|\bseven rules\b|\bseventh rule\b|\brule\b/i, label: 'rule-sheet' },
  { pattern: /\bboard\b|\bclosed in 1998\b|\btest runs?\b|\b00:00\b|\bzero-zero-zero-zero\b/i, label: 'departure-board' },
  { pattern: /\bmonitors?\b|\bfeeds?\b|\bcamera\b/i, label: 'monitors' },
  { pattern: /\bplatform gates?\b|\bgate\s*(?:four|4)\b/i, label: 'gate-4' },
  { pattern: /\bpass lever\b|\blever\b/i, label: 'pass-lever' },
  { pattern: /\bsignal\b/i, label: 'signal-lamp' },
  { pattern: /\btrain\b/i, label: 'train' },
  { pattern: /\bwindows?\b/i, label: 'train-windows' },
  { pattern: /\bdoors?\b/i, label: 'train-doors' },
  { pattern: /\bglass\b/i, label: 'train-windows' },
  { pattern: /\bwrite it down\b|\bnight one\. quiet\b/i, label: 'logbook' },
  { pattern: /\bmidnight\b|\btwelve-sixteen\b|\beleven forty-seven\b|\bone am\b/i, label: 'clock' },
  { pattern: /\bwelcome back\b|\bannouncement\b/i, label: 'pa-speaker' },
];

const ENV_RULES: RuleMatch[] = [
  { pattern: /\bcontrol room\b|\bmonitors?\b|\byellowed sheet\b|\bpass lever\b|\bfeeds?\b|\bwrite it down\b/i, label: 'control-room' },
  { pattern: /\bplatform gates?\b|\bgate\s*(?:four|4)\b/i, label: 'gate-4' },
  { pattern: /\bplatform zero\b/i, label: 'platform-zero' },
  { pattern: /\bdoors?\s+slide\s+open\b|\bknocks?\s+on\s+the\s+glass\b|\blittle girl\b/i, label: 'train-interior' },
  { pattern: /\bmeridian station\b|\bstation\b|\bboard\b|\bvanished\b|\breopened\b|\bwelcome back\b/i, label: 'meridian-station' },
];

const RULE_LINE_RE = /^(one|two|three|four|five|six|seven)\.\s+/i;

const REVELATION_RE =
  /\b(stamped with a zero|scratched out|red ink underneath|platform zero|no platform zero|seventh train|little girl|knocks|welcome back,\s*noah)\b/i;

const CRITICAL_RE =
  /\b(do not let the seventh train stop|stamped with a zero|scratched out|platform zero|slam the pass lever|signal stays red|seventh train glides|windows pitch black|no driver|doors slide open|little girl knocks|welcome back,\s*noah)\b/i;

const HIGH_RE =
  /\b(meridian station closed|tonight, a train arrives|vanished|seven rules|never open|never answer|do not look|00:00|zero-zero-zero-zero|lock gate four|empty feeds|night one\. quiet)\b/i;

function normalizeEmotion(raw: string): EmotionalState {
  const lower = raw.toLowerCase().trim();
  if ((EMOTIONAL_STATE_VALUES as readonly string[]).includes(lower)) {
    return lower as EmotionalState;
  }
  return 'neutral';
}

function collectMatches(text: string, rules: RuleMatch[]): string[] {
  const found = new Set<string>();
  for (const r of rules) {
    if (r.pattern.test(text)) found.add(r.label);
  }
  return [...found];
}

/** Splits a narration segment into ordered atomic story clauses while keeping fragments intact. */
export function splitNarrationClauses(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  // Keep spoken rule-list entries together as a single rule-display event
  if (RULE_LINE_RE.test(trimmed)) {
    return [trimmed];
  }

  // Split on sentence boundaries (. ! ?)
  const rawParts = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (rawParts.length <= 1) return [trimmed];

  // Merge very short trailing modifiers (e.g. "Hard.", "Three times.", "No bodies.")
  // back onto their preceding event so we don't explode one beat into meaningless stubs.
  const merged: string[] = [];
  for (const part of rawParts) {
    const wordCount = part.split(/\s+/).length;
    const isShortModifier =
      wordCount <= 2 &&
      !/\b(midnight|stops|arrives|platform zero|welcome)\b/i.test(part);
    if (isShortModifier && merged.length > 0) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${part}`;
    } else {
      merged.push(part);
    }
  }
  return merged;
}

function classifyImportance(clause: string, isRuleLine: boolean): NarrativeImportance {
  if (isRuleLine) return 'high';
  if (CRITICAL_RE.test(clause)) return 'critical';
  if (HIGH_RE.test(clause)) return 'high';
  if (/\b(eleven forty-seven|first shift|test runs passed)\b/i.test(clause)) return 'medium';
  return 'medium';
}

function buildVisualEvidence(
  eventId: string,
  clause: string,
  characters: string[],
  actions: string[],
  props: string[],
  environments: string[],
  emotion: EmotionalState,
  isRuleLine: boolean,
): VisualEvidenceRequirement[] {
  const reqs: VisualEvidenceRequirement[] = [];
  let idx = 1;

  if (isRuleLine) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'prop',
      description: 'Yellowed rule sheet clearly readable on screen with numbered rule highlighted.',
      required: true,
    });
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'text',
      description: `Rule wording matches narration: "${clause}"`,
      required: true,
    });
    return reqs;
  }

  for (const ch of characters) {
    if (ch === 'passengers') continue;
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'character',
      description: `Character "${ch}" visually present or represented (voice/PA/silhouette as appropriate).`,
      required: ch !== 'station-pa',
    });
  }
  for (const pr of props) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'prop',
      description: `Story prop "${pr}" clearly visible and legible.`,
      required: true,
    });
  }
  for (const act of actions) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'action',
      description: `Visual beat depicts action "${act}".`,
      required: true,
    });
  }
  for (const env of environments) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'environment',
      description: `Scene staging matches environment "${env}".`,
      required: true,
    });
  }

  if (/\bzero\b/i.test(clause) && /\bstamped\b/i.test(clause)) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'text',
      description: 'Brass key bow visibly stamped with "0".',
      required: true,
    });
  }
  if (/\bred ink\b/i.test(clause)) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'lighting',
      description: 'Faint red-brown ink visible beneath black scratch-out on Rule 7.',
      required: true,
    });
  }
  if (/\bthree times\b/i.test(clause)) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'action',
      description: 'Three distinct knock beats visually signaled against carriage glass.',
      required: true,
    });
  }
  if (/\bpitch black\b/i.test(clause)) {
    reqs.push({
      id: `${eventId}_ev${idx++}`,
      category: 'lighting',
      description: 'Train windows appear dark/unlit with no visible driver.',
      required: true,
    });
  }

  reqs.push({
    id: `${eventId}_ev${idx++}`,
    category: 'emotion',
    description: `Lighting, framing, and performance reflect emotional tone "${emotion}".`,
    required: false,
  });

  return reqs;
}

export class DeterministicNarrationProvider implements NarrationAnalyzerProvider {
  readonly id = 'deterministic-rules-v1';

  async analyzeSegment(
    line: DialogueLine,
    context: AnalyzerContext,
    contentHash: string,
  ): Promise<NarrationSegmentAnalysis> {
    const segStart = line.start;
    const segEnd = Number((line.start + line.max_duration).toFixed(3));
    const totalDur = Math.max(0.1, segEnd - segStart);
    const clauses = splitNarrationClauses(line.text);
    const emotion = normalizeEmotion(line.emotion);
    const isRuleLine = RULE_LINE_RE.test(line.text.trim());

    const totalWords = clauses.reduce((sum, c) => sum + Math.max(1, c.split(/\s+/).length), 0);
    let cursor = segStart;

    const events: StoryEvent[] = clauses.map((clause, idx) => {
      const words = Math.max(1, clause.split(/\s+/).length);
      const frac = words / totalWords;
      const evStart = Number(cursor.toFixed(3));
      const evEnd = idx === clauses.length - 1 ? segEnd : Number((cursor + totalDur * frac).toFixed(3));
      cursor = evEnd;

      let characters: string[];
      let actions: string[];
      let props: string[];
      let environments: string[];
      let evidenceModes: import('../schemas.ts').VisualEvidenceMode[] = ['literal'];
      let dramaticAlternatives: import('../schemas.ts').DramaticVisualAlternatives | undefined;

      if (isRuleLine) {
        // Primary informational mode preserves baseline night-01 paper-sheet validation verbatim.
        characters = [];
        actions = ['display_rules', 'read'];
        props = ['rule-sheet'];
        environments = ['control-room'];
        evidenceModes = ['informational', 'dramatic', 'symbolic'];

        // Secondary dramatic/symbolic alternatives derived purely from the rule text domain!
        const altChars = collectMatches(clause, CHARACTER_RULES).filter((c) => c !== 'passengers');
        const altProps = collectMatches(clause, PROP_RULES).filter((p) => p !== 'rule-sheet' && p !== 'clock');
        const altEnvs = collectMatches(clause, ENV_RULES);
        const altActions: string[] = ['display_rules'];
        if (/\bopen\b.*\bgate/i.test(clause)) altActions.push('rattle_gate');
        if (/\bfootsteps?\b|\bkeep walking\b/i.test(clause)) {
          altActions.push('walk');
          if (!altChars.includes('noah')) altChars.push('noah');
        }
        if (/\bannouncement\b|\byour name\b/i.test(clause)) altActions.push('pa_announce');
        if (/\blights off\b|\bdo not look\b|\bwindows?\b/i.test(clause)) {
          altActions.push('avert_gaze');
          if (!altChars.includes('noah')) altChars.push('noah');
        }
        if (/\bcamera\b|\bplatform four/i.test(clause)) {
          altActions.push('hesitate');
          if (!altChars.includes('noah')) altChars.push('noah');
        }
        if (/\b00:00\b|\bzero-zero-zero-zero\b|\bboard\b/i.test(clause)) {
          altActions.push('flicker_board');
        }
        dramaticAlternatives = {
          characters: altChars,
          actions: [...new Set(altActions)],
          props: altProps,
          environments: altEnvs.length > 0 ? altEnvs : (altProps.includes('gate-4') ? ['gate-4'] : []),
        };
      } else {
        characters = collectMatches(clause, CHARACTER_RULES);
        actions = collectMatches(clause, ACTION_RULES);
        props = collectMatches(clause, PROP_RULES);
        environments = collectMatches(clause, ENV_RULES);

        // Spoken warnings ("do not let the seventh train stop") refer to a future threat,
        // not a literal on-screen train stop during the dialogue shot.
        if (/\bdo not let .* stop\b/i.test(clause)) {
          actions = actions.filter((a) => a !== 'train_stop');
          props = props.filter((p) => p !== 'train');
          if (!actions.includes('warn')) actions.push('warn');
        }
        // Speaker-specific grounding (e.g. Mr. Rook speaking directly to Noah)
        if (line.character === 'mr-rook' && !characters.includes('mr-rook')) {
          characters.unshift('mr-rook');
        }
        if (line.id.startsWith('pa-') && !characters.includes('station-pa')) {
          characters.unshift('station-pa');
        }
        if (/\bnoah\b/i.test(clause) && line.id.startsWith('pa-') && !characters.includes('noah')) {
          characters.push('noah');
        }
        // "Stamped with a zero." refers to Noah's brass key handoff even though "key" is in the script beat
        if (/^stamped with a zero\.?$/i.test(clause)) {
          if (!props.includes('brass-key')) props.push('brass-key');
          if (!actions.includes('hand_off')) actions.push('hand_off');
        }
        // "There is no Platform Zero." is the anomaly display beat
        if (/\bplatform zero\b/i.test(clause) && !props.includes('departure-board')) {
          props.push('departure-board');
        }
        // "No driver. It stops." ties directly to the train prop
        if (/\bno driver\b|\bit stops\b/i.test(clause) && !props.includes('train')) {
          props.push('train');
        }
      }

      const eventId = `${line.id}_e${idx + 1}`;
      const isRevelation = !isRuleLine && REVELATION_RE.test(clause);
      const importance = classifyImportance(clause, isRuleLine);

      return {
        id: eventId,
        segmentId: line.id,
        eventIndex: idx,
        orderIndex: context.runningOrderIndex + idx,
        start: evStart,
        end: evEnd,
        text: clause,
        summary: clause.length > 90 ? `${clause.slice(0, 87)}...` : clause,
        characters,
        actions,
        props,
        environments,
        emotionalState: emotion,
        narrativeImportance: importance,
        isRevelation,
        requiredVisualEvidence: buildVisualEvidence(
          eventId,
          clause,
          characters,
          actions,
          props,
          environments,
          emotion,
          isRuleLine,
        ),
        evidenceModes,
        ...(dramaticAlternatives ? { dramaticAlternatives } : {}),
      };
    });

    // Deterministic rule-based confidence (honestly lower than a verified VLM/LLM semantic review)
    const hasEntities = events.some(
      (e) => e.actions.length > 0 || e.props.length > 0 || e.characters.length > 0,
    );
    const confidence = isRuleLine ? 0.92 : hasEntities ? 0.78 : 0.62;

    return {
      segmentId: line.id,
      speaker: line.character,
      start: segStart,
      end: segEnd,
      rawText: line.text,
      contentHash,
      events,
      confidence,
      analyzerId: this.id,
      cached: false,
    };
  }
}
