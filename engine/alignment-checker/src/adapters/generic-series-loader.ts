// Generic multi-series episode loader for Halftone Engine Alignment Checker.
// Works on ANY series following the standard repo layout:
//   - script.lock.json (canonical beats, rules, sets, characters, endingChoice)
//   - audio/manifests/<ep>.json (real measured WAV start/end/raw_s/play_s)
//   - episodes/<ep>/src/story-config.js (shots[], captions[], duration)
//   - episodes/<ep>/qc/qa_shots/sXX_{start,mid,end}.jpg (multi-frame probe captures)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { hashContent } from '../hash-cache.ts';
import type {
  EmotionalState,
  NarrationManifest,
  PZStoryConfig,
  StoryboardExemption,
  StoryboardScene,
} from '../schemas.ts';

export interface GenericEpisodeInput {
  episodeId: string;
  lockPath: string;
  manifestPath: string;
  episodeDir: string;
}

interface LockBeat {
  id: string;
  shotKind: string;
  speaker: string;
  text: string;
  ttsText?: string;
  emotion?: string;
  pauseAfterSec?: number;
  silenceDurationSec?: number;
  hud?: { nightLabel?: string; clock?: string; danger?: boolean };
  mustSeeVisual?: string;
  handPropAgency?: boolean | string;
  forbiddenReveals?: string[];
  captionHtml?: string;
}

interface LockDoc {
  slug: string;
  series: string;
  episode: string;
  genre: string;
  sets: string[];
  rules?: Array<{ num: number; text: string }>;
  characters?: Array<{ id: string; name: string }>;
  beats: LockBeat[];
}

interface GenericManifestLine {
  id: string;
  speaker?: string;
  character?: string;
  raw_s?: number;
  play_s?: number;
  start?: number;
  end?: number;
  fx?: string;
  file?: string;
  text?: string;
}

interface GenericManifest {
  episode: string;
  dialogue: GenericManifestLine[];
}

interface GenericStoryShot {
  id: number;
  beatId?: string;
  kind: string;
  start: number;
  end: number;
  clock?: string;
  danger?: boolean;
  b1?: string;
  b2?: string;
}

interface GenericStoryConfig {
  slug?: string;
  duration: number;
  fps?: number;
  shots: GenericStoryShot[];
  captions?: Array<{ s: number; e: number; sp?: string | null; html: string }>;
}

const EMOTION_MAP: Record<string, EmotionalState> = {
  dry_atmospheric: 'ominous',
  casual_tired_warm_radio: 'calm',
  warm_wry_radio: 'calm',
  measured: 'serious',
  steady_ominous: 'ominous',
  calm_observant: 'calm',
  calm_crisp: 'calm',
  warm_quiet_radio: 'calm',
  tense_drop: 'tense',
  ice_cold: 'dread',
  quiet_dread: 'quiet_dread',
  urgent_scared_human_close: 'urgent',
  close_calm_urgent_unfiltered: 'urgent',
  cold_final: 'dread',
};

function mapEmotion(raw?: string): EmotionalState {
  if (!raw) return 'neutral';
  if (EMOTION_MAP[raw]) return EMOTION_MAP[raw]!;
  if (raw.includes('urgent') || raw.includes('panic')) return 'urgent';
  if (raw.includes('dread')) return 'dread';
  if (raw.includes('tense')) return 'tense';
  if (raw.includes('calm') || raw.includes('warm')) return 'calm';
  return 'ominous';
}

function stripHtml(html: string): string {
  return String(html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function evalStoryConfig(filePath: string): GenericStoryConfig {
  const source = fs.readFileSync(filePath, 'utf8');
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: path.basename(filePath), timeout: 1000 });
  const candidate = Object.values(sandbox.window)[0] as GenericStoryConfig | undefined;
  if (!candidate || !Array.isArray(candidate.shots) || !candidate.duration) {
    throw new Error(`Invalid story-config.js in ${filePath}`);
  }
  return candidate;
}

export function loadGenericSeriesEpisode(input: GenericEpisodeInput) {
  const lock = JSON.parse(fs.readFileSync(path.resolve(input.lockPath), 'utf8')) as LockDoc;
  const rawMan = JSON.parse(fs.readFileSync(path.resolve(input.manifestPath), 'utf8')) as GenericManifest;
  const storyConfigPath = path.resolve(input.episodeDir, 'src', 'story-config.js');
  const rawStory = evalStoryConfig(storyConfigPath);
  const qaShotsDir = path.resolve(input.episodeDir, 'qc', 'qa_shots');

  const beatById = new Map(lock.beats.map((b) => [b.id, b]));

  // Normalize manifest into Alignment Checker NarrationManifest
  const narrationManifest: NarrationManifest = {
    episode: input.episodeId,
    title: `${lock.series} — ${lock.episode}`,
    duration_seconds: Number(rawStory.duration),
    video_input: '',
    video_output: '',
    dialogue: rawMan.dialogue.map((l) => {
      const b = beatById.get(l.id);
      const start = Number(l.start ?? 0);
      const dur = Number(l.play_s ?? l.raw_s ?? Math.max(0.5, Number(l.end ?? start + 1) - start));
      return {
        id: l.id,
        character: String(l.speaker ?? l.character ?? b?.speaker ?? 'narrator'),
        start,
        max_duration: Math.max(0.1, Number(dur.toFixed(3))),
        emotion: String(b?.emotion ?? 'neutral'),
        delivery: String(l.fx ?? 'natural'),
        fx: String(l.fx ?? 'none'),
        text: String(b?.text ?? l.text ?? ''),
        output: String(l.file ?? ''),
      };
    }),
  };

  // Normalize story config into PZStoryConfig
  const storyConfig: PZStoryConfig = {
    duration: Number(rawStory.duration),
    fps: Number(rawStory.fps ?? 24),
    shots: rawStory.shots.map((s) => ({
      id: s.id,
      kind: s.kind,
      start: s.start,
      end: s.end,
      clock: String(s.clock ?? ''),
      danger: Boolean(s.danger),
      b1: String(s.b1 ?? ''),
      b2: String(s.b2 ?? ''),
    })),
    rules: (lock.rules ?? []).map((r) => ({ num: String(r.num), text: r.text, at: 0 })),
    captions: (rawStory.captions ?? []).map((c) => ({
      s: c.s,
      e: c.e,
      sp: c.sp ?? null,
      html: c.html,
    })),
  };

  // Map probe frames + lock metadata into StoryboardScene[]
  const epPrefix = input.episodeId.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const storyboardScenes: StoryboardScene[] = rawStory.shots.map((shot) => {
    const beat = shot.beatId ? beatById.get(shot.beatId) : lock.beats[shot.id - 1];
    const pad = String(shot.id).padStart(2, '0');
    const frames: string[] = [];
    for (const suf of ['start', 'mid', 'end']) {
      const fp = path.join(qaShotsDir, `s${pad}_${suf}.jpg`);
      if (fs.existsSync(fp)) frames.push(fp);
    }

    const exemptions: StoryboardExemption[] = [];
    if (beat?.speaker === 'silence') {
      exemptions.push({ type: 'intentional_silence', reason: 'Deliberate dead-air drop before impact transient.' });
    } else if (beat?.speaker === 'ui') {
      exemptions.push({ type: 'audience_cta', reason: 'Interactive serialized choice modal.' });
    }

    const captions = (rawStory.captions ?? [])
      .filter((c) => c.e > shot.start && c.s < shot.end)
      .map((c) => stripHtml(c.html));

    return {
      sceneId: `${epPrefix}_S${pad}_${shot.kind.toUpperCase()}`,
      shotNumber: shot.id,
      kind: shot.kind,
      start: shot.start,
      end: shot.end,
      duration: Number((shot.end - shot.start).toFixed(3)),
      clock: String(shot.clock ?? beat?.hud?.clock ?? ''),
      danger: Boolean(shot.danger),
      hudBadges: [],
      environment: lock.sets[0] ?? 'lookout',
      expectedCharacters: beat && beat.speaker !== 'silence' && beat.speaker !== 'ui' ? [beat.speaker] : [],
      expectedActions: [shot.kind],
      expectedProps: [],
      expectedEmotion: mapEmotion(beat?.emotion),
      framing: beat?.speaker === 'ui' ? 'ui_modal' : 'medium',
      visualSummary: beat?.mustSeeVisual ?? shot.kind,
      isRequired: true,
      isRevelationShot: shot.kind.includes('split') || shot.kind.includes('cut') || shot.kind.includes('twist'),
      exemptions,
      captionTexts: captions,
      referenceAssets: [],
      generatedFrames: frames,
      evidenceMode: beat?.speaker === 'silence' ? 'atmospheric' : 'literal',
    };
  });

  return {
    episodeId: input.episodeId,
    storyConfigPath,
    narrationManifestPath: path.resolve(input.manifestPath),
    storyConfigHash: hashContent(storyConfig),
    narrationManifestHash: hashContent(narrationManifest),
    storyConfig,
    narrationManifest,
    storyboardScenes,
  };
}
