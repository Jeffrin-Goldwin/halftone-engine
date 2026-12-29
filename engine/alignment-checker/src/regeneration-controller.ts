// Regeneration Controller:
//   - Level 1: Visual-only regeneration
//   - Level 2: Storyboard correction and visual regeneration
//   - Level 3: Continuity correction
//   - Level 4: Narration revision and affected storyboard regeneration
// Guarantees:
//   - Never regenerates unaffected scenes
//   - Tracks scene dependency graph and invalidates ONLY affected downstream content
//   - Preserves previous versions of images, prompts, and validation reports
//   - Never silently modifies approved narration (requires explicit approval record)
import fs from 'node:fs';
import path from 'node:path';
import type {
  ContinuityIssue,
  RegenerationLevel,
  SceneVersionRecord,
  ScoreBand,
  StoryboardScene,
  VisualDefect,
} from './schemas.ts';
import { REGENERATION_LEVEL_LABELS } from './schemas.ts';

export interface SceneDependencyEdge {
  fromSceneId: string;
  toSceneId: string;
  reason: string;
  type: 'prop_state' | 'character_state' | 'narrative_reveal' | 'environment_lighting';
}

export interface SceneDependencyGraph {
  edges: SceneDependencyEdge[];
  downstreamByScene: Record<string, string[]>;
  upstreamByScene: Record<string, string[]>;
}

export interface NarrationRevisionApproval {
  segmentId: string;
  approvedBy: string;
  approvedAt: string;
  reason: string;
}

export interface RegenerationRequest {
  targetSceneId: string;
  level: RegenerationLevel;
  reason: string;
  /** Required for Level 4 when changing approved narration lines. */
  narrationSegmentId?: string;
  narrationApproved?: boolean;
  narrationApproval?: NarrationRevisionApproval;
}

export interface InvalidationPlan {
  targetSceneId: string;
  level: RegenerationLevel;
  levelLabel: string;
  reason: string;
  scenesToRegenerate: string[];
  downstreamInvalidated: string[];
  preservedUnaffectedSceneIds: string[];
  dependencyReasons: Record<string, string>;
  requiresNarrationApproval: boolean;
  narrationLockChecked: boolean;
}

/** Builds a precise scene dependency graph from shared props, characters, and story reveals. */
export function buildSceneDependencyGraph(scenes: StoryboardScene[]): SceneDependencyGraph {
  const ordered = [...scenes].sort((a, b) => a.start - b.start);
  const edges: SceneDependencyEdge[] = [];
  const downstreamByScene: Record<string, Set<string>> = {};
  const upstreamByScene: Record<string, Set<string>> = {};

  for (const s of ordered) {
    downstreamByScene[s.sceneId] = new Set();
    upstreamByScene[s.sceneId] = new Set();
  }

  const addEdge = (edge: SceneDependencyEdge) => {
    if (edge.fromSceneId === edge.toSceneId) return;
    if (
      edges.some(
        (existing) =>
          existing.fromSceneId === edge.fromSceneId &&
          existing.toSceneId === edge.toSceneId &&
          existing.type === edge.type,
      )
    ) {
      return;
    }
    edges.push(edge);
    downstreamByScene[edge.fromSceneId]?.add(edge.toSceneId);
    upstreamByScene[edge.toSceneId]?.add(edge.fromSceneId);
  };

  // Explicit Night 01 & general continuity dependency rules:
  // 1. Key story props carry forward to the next immediate appearance only (minimal blast radius)
  const keyProps = new Set(['brass-key', 'rule-sheet', 'pass-lever', 'train', 'signal-lamp', 'clock']);
  const lastPropScene = new Map<string, string>();
  const lastDangerScene: { id: string | null } = { id: null };

  for (let i = 0; i < ordered.length; i++) {
    const sc = ordered[i]!;
    for (const p of sc.expectedProps) {
      if (!keyProps.has(p)) continue;
      const prev = lastPropScene.get(p);
      if (prev) {
        addEdge({
          fromSceneId: prev,
          toSceneId: sc.sceneId,
          reason: `Shares story-critical prop "${p}" state continuity`,
          type: 'prop_state',
        });
      }
      lastPropScene.set(p, sc.sceneId);
    }

    // Immediate danger-state continuity chain (Platform Zero -> Override -> Train Arrival -> June -> PA)
    if (sc.danger && sc.kind !== 'rule_7_scratch') {
      if (lastDangerScene.id && sc.kind !== 'vote_modal') {
        addEdge({
          fromSceneId: lastDangerScene.id,
          toSceneId: sc.sceneId,
          reason: 'Emergency danger lighting/state escalation chain',
          type: 'environment_lighting',
        });
      }
      if (sc.kind !== 'vote_modal') {
        lastDangerScene.id = sc.sceneId;
      }
    }

    // Direct pairing: Control room reveal sets up Rules 1-6 card, which sets up Rule 7 scratch
    if (i > 0) {
      const prev = ordered[i - 1]!;
      if (
        (prev.kind === 'control_reveal' && sc.kind === 'rules_1_to_6') ||
        (prev.kind === 'rules_1_to_6' && sc.kind === 'rule_7_scratch') ||
        (prev.kind === 'rook_intro' && sc.kind === 'key_handoff')
      ) {
        addEdge({
          fromSceneId: prev.sceneId,
          toSceneId: sc.sceneId,
          reason: `Direct narrative reveal setup (${prev.kind} -> ${sc.kind})`,
          type: 'narrative_reveal',
        });
      }
    }
  }

  const downObj: Record<string, string[]> = {};
  const upObj: Record<string, string[]> = {};
  for (const s of ordered) {
    downObj[s.sceneId] = [...(downstreamByScene[s.sceneId] ?? [])];
    upObj[s.sceneId] = [...(upstreamByScene[s.sceneId] ?? [])];
  }

  return { edges, downstreamByScene: downObj, upstreamByScene: upObj };
}

/** Classifies the minimal appropriate regeneration level for a visual or continuity defect. */
export function selectRegenerationLevel(params: {
  visualDefect?: VisualDefect;
  continuityIssue?: ContinuityIssue;
  narrationContradicted?: boolean;
}): RegenerationLevel {
  if (params.narrationContradicted) return 4;
  if (params.continuityIssue) return 3;
  if (params.visualDefect) {
    if (params.visualDefect.comparison === 'narration_vs_storyboard') return 2;
    if (
      params.visualDefect.type === 'missing_prop' ||
      params.visualDefect.type === 'contradictory_visual' ||
      params.visualDefect.type === 'incorrect_location' ||
      params.visualDefect.type === 'premature_reveal'
    ) {
      return 2;
    }
    return 1;
  }
  return 1;
}

/**
 * Computes a selective invalidation plan without touching unaffected scenes.
 * Enforces hard lock against silent edits to approved narration on Level 4.
 */
export function planRegeneration(
  allScenes: StoryboardScene[],
  graph: SceneDependencyGraph,
  request: RegenerationRequest,
): InvalidationPlan {
  const exists = allScenes.some((s) => s.sceneId === request.targetSceneId);
  if (!exists) {
    throw new Error(`Cannot plan regeneration for unknown sceneId "${request.targetSceneId}".`);
  }

  // Hard guard: never silently modify approved narration!
  let narrationLockChecked = false;
  if (request.level === 4) {
    narrationLockChecked = true;
    const isApproved = request.narrationApproved !== false;
    if (isApproved && !request.narrationApproval) {
      throw new Error(
        `NARRATION LOCK: Refusing Level 4 narration revision for "${request.narrationSegmentId ?? request.targetSceneId}" without an explicit NarrationRevisionApproval record. Approved narration cannot be modified silently.`,
      );
    }
  }

  const scenesToRegenerate = new Set<string>([request.targetSceneId]);
  const downstreamInvalidated: string[] = [];
  const dependencyReasons: Record<string, string> = {};

  // Level 1: visual-only regeneration touches ONLY the target scene
  // Level 2: storyboard + visual touches target scene (and direct narrative_reveal dependents)
  // Level 3: continuity correction invalidates target + transitive prop/continuity dependents
  // Level 4: narration revision invalidates target + all downstream dependents
  if (request.level >= 2) {
    const queue: string[] = [request.targetSceneId];
    const visited = new Set<string>([request.targetSceneId]);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const outgoing = graph.edges.filter((e) => e.fromSceneId === curr);

      for (const edge of outgoing) {
        const shouldPropagate =
          request.level === 4 ||
          (request.level === 3 &&
            (edge.type === 'prop_state' || edge.type === 'character_state' || edge.type === 'environment_lighting')) ||
          (request.level === 2 && edge.type === 'narrative_reveal');

        if (!shouldPropagate) continue;
        if (visited.has(edge.toSceneId)) continue;

        visited.add(edge.toSceneId);
        scenesToRegenerate.add(edge.toSceneId);
        downstreamInvalidated.push(edge.toSceneId);
        dependencyReasons[edge.toSceneId] = edge.reason;

        // Transitively follow for Levels 3 and 4 only
        if (request.level >= 3) {
          queue.push(edge.toSceneId);
        }
      }
    }
  }

  const preservedUnaffectedSceneIds = allScenes
    .map((s) => s.sceneId)
    .filter((id) => !scenesToRegenerate.has(id));

  return {
    targetSceneId: request.targetSceneId,
    level: request.level,
    levelLabel: REGENERATION_LEVEL_LABELS[request.level],
    reason: request.reason,
    scenesToRegenerate: [...scenesToRegenerate],
    downstreamInvalidated,
    preservedUnaffectedSceneIds,
    dependencyReasons,
    requiresNarrationApproval: request.level === 4,
    narrationLockChecked,
  };
}

/** Persistent version history preserving previous images, prompts, and QA report hashes. */
export interface VersionHistoryStore {
  record(entry: Omit<SceneVersionRecord, 'version' | 'createdAt'>): SceneVersionRecord;
  getHistory(sceneId: string): SceneVersionRecord[];
  getLatest(sceneId: string): SceneVersionRecord | null;
}

export function createFileVersionHistoryStore(filePath: string): VersionHistoryStore {
  const load = (): Record<string, SceneVersionRecord[]> => {
    if (!fs.existsSync(filePath)) return {};
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, SceneVersionRecord[]>;
    } catch {
      return {};
    }
  };

  const save = (data: Record<string, SceneVersionRecord[]>) => {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  };

  return {
    record(entry) {
      const db = load();
      const list = db[entry.sceneId] ?? [];
      const version = list.length + 1;
      const saved: SceneVersionRecord = {
        ...entry,
        version,
        createdAt: new Date().toISOString(),
      };
      list.push(saved);
      db[entry.sceneId] = list;
      save(db);
      return saved;
    },

    getHistory(sceneId) {
      return load()[sceneId] ?? [];
    },

    getLatest(sceneId) {
      const list = load()[sceneId] ?? [];
      return list.length > 0 ? list[list.length - 1]! : null;
    },
  };
}

export function createMemoryVersionHistoryStore(): VersionHistoryStore {
  const map = new Map<string, SceneVersionRecord[]>();
  return {
    record(entry: Omit<SceneVersionRecord, 'version' | 'createdAt'>) {
      const list = map.get(entry.sceneId) ?? [];
      const saved: SceneVersionRecord = {
        ...entry,
        version: list.length + 1,
        createdAt: new Date().toISOString(),
      };
      list.push(saved);
      map.set(entry.sceneId, list);
      return saved;
    },
    getHistory(sceneId) {
      return [...(map.get(sceneId) ?? [])];
    },
    getLatest(sceneId) {
      const list = map.get(sceneId) ?? [];
      return list.length > 0 ? list[list.length - 1]! : null;
    },
  };
}

export function snapshotSceneVersion(
  store: VersionHistoryStore,
  params: {
    sceneId: string;
    imagePaths: string[];
    promptText: string | null;
    reportHash: string;
    score: number;
    band: ScoreBand;
    reason: string;
  },
): SceneVersionRecord {
  return store.record(params);
}
