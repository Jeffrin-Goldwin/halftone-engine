// Narration Analyzer orchestrator: content hashing, caching, retries, schema validation.
import { createMemoryCacheStore, hashContent } from './hash-cache.ts';
import type { CacheStore } from './hash-cache.ts';
import { DeterministicNarrationProvider } from './providers/deterministic-narration-provider.ts';
import { withRetry } from './providers/interfaces.ts';
import type { NarrationAnalyzerProvider, RetryPolicy } from './providers/interfaces.ts';
import type {
  NarrationAnalysisResult,
  NarrationManifest,
  NarrationSegmentAnalysis,
  StoryEvent,
} from './schemas.ts';
import { validateNarrationManifest, validateNarrationSegmentAnalysis } from './schemas.ts';

export interface NarrationAnalyzerOptions {
  provider?: NarrationAnalyzerProvider;
  cache?: CacheStore;
  useCache?: boolean;
  retryPolicy?: RetryPolicy;
}

export async function analyzeNarrationManifest(
  manifest: NarrationManifest,
  options: NarrationAnalyzerOptions = {},
): Promise<NarrationAnalysisResult> {
  const manifestCheck = validateNarrationManifest(manifest);
  if (!manifestCheck.ok) {
    throw new Error(`Invalid narration manifest: ${manifestCheck.errors.join('; ')}`);
  }

  const provider = options.provider ?? new DeterministicNarrationProvider();
  const cache = options.cache ?? createMemoryCacheStore();
  const useCache = options.useCache ?? true;
  const manifestHash = hashContent({ episode: manifest.episode, dialogue: manifest.dialogue, provider: provider.id });

  const segments: NarrationSegmentAnalysis[] = [];
  const allEvents: StoryEvent[] = [];
  let cacheHits = 0;
  let cacheMisses = 0;
  let runningOrderIndex = 0;
  let previousSpeaker: string | null = null;

  for (let i = 0; i < manifest.dialogue.length; i++) {
    const line = manifest.dialogue[i]!;
    const segmentHash = hashContent({
      providerId: provider.id,
      episode: manifest.episode,
      line,
    });
    const cacheKey = `${manifest.episode}__${line.id}`;

    let analyzed: NarrationSegmentAnalysis | null = null;
    if (useCache) {
      const cached = cache.get<NarrationSegmentAnalysis>('narration-analysis', cacheKey, segmentHash);
      if (cached) {
        const recheck = validateNarrationSegmentAnalysis({ ...cached, cached: true });
        if (recheck.ok) {
          analyzed = recheck.value;
          cacheHits++;
        }
      }
    }

    if (!analyzed) {
      cacheMisses++;
      const produced = await withRetry(
        `NarrationAnalyzer(${line.id})`,
        async () => {
          const result = await provider.analyzeSegment(
            line,
            {
              episodeId: manifest.episode,
              segmentIndex: i,
              runningOrderIndex,
              previousSpeaker,
            },
            segmentHash,
          );
          const check = validateNarrationSegmentAnalysis(result);
          if (!check.ok) {
            throw new Error(`Provider returned invalid schema: ${check.errors.join('; ')}`);
          }
          return check.value;
        },
        options.retryPolicy,
      );

      analyzed = { ...produced, cached: false };
      if (useCache) {
        cache.set('narration-analysis', cacheKey, segmentHash, analyzed);
      }
    }

    // Re-index global orderIndex deterministically even when loaded from cache
    const normalizedEvents = analyzed.events.map((ev, localIdx) => ({
      ...ev,
      eventIndex: localIdx,
      orderIndex: runningOrderIndex + localIdx,
    }));
    const normalizedSegment: NarrationSegmentAnalysis = {
      ...analyzed,
      events: normalizedEvents,
    };

    runningOrderIndex += normalizedEvents.length;
    previousSpeaker = line.character;
    segments.push(normalizedSegment);
    allEvents.push(...normalizedEvents);
  }

  return {
    episodeId: manifest.episode,
    manifestHash,
    totalSegments: segments.length,
    totalEvents: allEvents.length,
    cacheHits,
    cacheMisses,
    segments,
    events: allEvents,
  };
}
