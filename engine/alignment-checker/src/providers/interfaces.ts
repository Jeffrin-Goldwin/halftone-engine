// Provider interfaces & deterministic retry helper.
import type {
  DialogueLine,
  NarrationSegmentAnalysis,
  StoryboardScene,
  StoryEvent,
  VisualInspectionResult,
} from '../schemas.ts';

export interface AnalyzerContext {
  episodeId: string;
  segmentIndex: number;
  runningOrderIndex: number;
  previousSpeaker: string | null;
}

/** Abstraction for narration analysis (deterministic local rules, Gemini, etc.). */
export interface NarrationAnalyzerProvider {
  readonly id: string;
  analyzeSegment(
    line: DialogueLine,
    context: AnalyzerContext,
    contentHash: string,
  ): Promise<NarrationSegmentAnalysis>;
}

export interface VisualInspectionRequest {
  episodeId: string;
  scene: StoryboardScene;
  expectedEvents: StoryEvent[];
  narrationText: string;
  framePaths: string[];
  referenceAssetPaths: string[];
  canonSummary: string;
}

/** Abstraction for Phase 2 vision-language model inspection. */
export interface VisionLanguageProvider {
  readonly id: string;
  inspectScene(request: VisualInspectionRequest): Promise<VisualInspectionResult>;
}

export interface RetryPolicy {
  maxAttempts: number;
  initialDelayMs: number;
  backoffFactor: number;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 3,
  initialDelayMs: 50,
  backoffFactor: 2,
};

export async function withRetry<T>(
  operationName: string,
  fn: (attempt: number) => Promise<T>,
  policy: RetryPolicy = DEFAULT_RETRY_POLICY,
): Promise<T> {
  let lastError: unknown;
  let delayMs = policy.initialDelayMs;

  for (let attempt = 1; attempt <= policy.maxAttempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      const canRetry =
        attempt < policy.maxAttempts &&
        (policy.shouldRetry ? policy.shouldRetry(error, attempt) : true);
      if (!canRetry) break;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      delayMs *= policy.backoffFactor;
    }
  }

  const msg = lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`${operationName} failed after ${policy.maxAttempts} attempt(s): ${msg}`);
}
