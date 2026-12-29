// Scene Alignment Engine: three-way validation (narration <-> storyboard <-> generated visual).
// Uses SHA-256 hashing over narration, storyboard metadata, ACTUAL image bytes, and reference bytes
// so cached inspections automatically invalidate whenever any frame, prompt, or line changes.
import { createMemoryCacheStore, hashContent, hashFileIfExists } from './hash-cache.ts';
import type { CacheStore } from './hash-cache.ts';
import { withRetry } from './providers/interfaces.ts';
import type { RetryPolicy, VisionLanguageProvider } from './providers/interfaces.ts';
import type {
  NarrationAnalysisResult,
  StoryboardScene,
  VisualInspectionResult,
} from './schemas.ts';
import { validateVisualInspectionResult } from './schemas.ts';

export interface VisualAlignmentOptions {
  provider: VisionLanguageProvider;
  cache?: CacheStore;
  useCache?: boolean;
  retryPolicy?: RetryPolicy;
  canonSummary?: string;
}

export interface VisualAlignmentRunResult {
  providerId: string;
  inspectionsByScene: Record<string, VisualInspectionResult>;
  cacheHits: number;
  cacheMisses: number;
  uninspectedSceneIds: string[];
}

export async function runVisualAlignment(
  episodeId: string,
  narration: NarrationAnalysisResult,
  scenes: StoryboardScene[],
  sceneEventMap: Record<string, string[]>,
  options: VisualAlignmentOptions,
): Promise<VisualAlignmentRunResult> {
  const cache = options.cache ?? createMemoryCacheStore();
  const useCache = options.useCache ?? true;
  const canonSummary =
    options.canonSummary ??
    'Platform Zero 1998 incident (7 missing); Noah 31yo (navy jacket, left-brow scar); Mr. Rook 61yo (charcoal coat, burgundy vest, grey moustache); June 8yo (mustard cardigan, off-white dress, yellow star clip right side, paper star); brass key stamped 0; 7 rules; old steel train w/ pitch-black windows; clock stops at 12:16.';

  const eventById = new Map(narration.events.map((e) => [e.id, e]));
  const inspectionsByScene: Record<string, VisualInspectionResult> = {};
  const uninspectedSceneIds: string[] = [];
  let cacheHits = 0;
  let cacheMisses = 0;

  for (const scene of scenes) {
    if (scene.generatedFrames.length === 0) {
      uninspectedSceneIds.push(scene.sceneId);
      continue;
    }

    const linkedIds = sceneEventMap[scene.sceneId] ?? [];
    const expectedEvents = linkedIds
      .map((id) => eventById.get(id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
    const narrationText = expectedEvents.map((e) => e.text).join(' ');

    // Hash actual image bytes (never assume identical filename means identical pixels!)
    const frameHashes = scene.generatedFrames.map((fp) => ({
      path: fp,
      sha256: hashFileIfExists(fp),
    }));
    const refHashes = scene.referenceAssets.map((rp) => ({
      path: rp,
      sha256: hashFileIfExists(rp),
    }));

    const contentHash = hashContent({
      providerId: options.provider.id,
      episodeId,
      sceneId: scene.sceneId,
      visualSummary: scene.visualSummary,
      expectedCharacters: scene.expectedCharacters,
      expectedActions: scene.expectedActions,
      expectedProps: scene.expectedProps,
      environment: scene.environment,
      expectedEmotion: scene.expectedEmotion,
      narrationText,
      frameHashes,
      refHashes,
    });
    const cacheKey = `${episodeId}__${scene.sceneId}`;

    let result: VisualInspectionResult | null = null;
    if (useCache) {
      const cached = cache.get<VisualInspectionResult>('visual-alignment', cacheKey, contentHash);
      if (cached) {
        const recheck = validateVisualInspectionResult({ ...cached, cached: true });
        if (recheck.ok) {
          result = recheck.value;
          cacheHits++;
        }
      }
    }

    if (!result) {
      cacheMisses++;
      const produced = await withRetry(
        `VisualAlignment(${scene.sceneId})`,
        async () => {
          const out = await options.provider.inspectScene({
            episodeId,
            scene,
            expectedEvents,
            narrationText,
            framePaths: scene.generatedFrames,
            referenceAssetPaths: scene.referenceAssets,
            canonSummary,
          });
          const check = validateVisualInspectionResult(out);
          if (!check.ok) {
            throw new Error(`Invalid visual inspection output: ${check.errors.join('; ')}`);
          }
          return check.value;
        },
        options.retryPolicy,
      );
      result = { ...produced, cached: false };
      if (useCache) {
        cache.set('visual-alignment', cacheKey, contentHash, result);
      }
    }

    inspectionsByScene[scene.sceneId] = result;
  }

  return {
    providerId: options.provider.id,
    inspectionsByScene,
    cacheHits,
    cacheMisses,
    uninspectedSceneIds,
  };
}
