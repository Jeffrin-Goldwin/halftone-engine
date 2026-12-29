// Recorded Visual Inspection Provider.
// Reads a structured JSON fixture of real visual reviews (clearly labeled as recorded
// rather than live VLM output) so Phase 2 runs deterministically offline when no API key is set.
import fs from 'node:fs';
import type { VisualInspectionResult } from '../schemas.ts';
import { validateVisualInspectionResult } from '../schemas.ts';
import type { VisionLanguageProvider, VisualInspectionRequest } from './interfaces.ts';

export interface RecordedInspectionFixture {
  providerId: string;
  reviewedSource: string;
  reviewedAt: string;
  scenes: Record<string, VisualInspectionResult>;
}

export class RecordedInspectionProvider implements VisionLanguageProvider {
  readonly id: string;
  private readonly fixture: RecordedInspectionFixture;

  constructor(fixturePath: string) {
    const raw = fs.readFileSync(fixturePath, 'utf8');
    this.fixture = JSON.parse(raw) as RecordedInspectionFixture;
    this.id = this.fixture.providerId || 'recorded-visual-qc-review-v1';
  }

  async inspectScene(request: VisualInspectionRequest): Promise<VisualInspectionResult> {
    const entry = this.fixture.scenes[request.scene.sceneId];
    if (!entry) {
      throw new Error(
        `No recorded visual inspection found for scene "${request.scene.sceneId}" in fixture (providerId=${this.id}).`,
      );
    }

    const hydrated: VisualInspectionResult = {
      ...entry,
      sceneId: request.scene.sceneId,
      framePaths: request.framePaths,
      providerId: this.id,
      cached: false,
    };

    const check = validateVisualInspectionResult(hydrated);
    if (!check.ok) {
      throw new Error(`Invalid recorded fixture for ${request.scene.sceneId}: ${check.errors.join('; ')}`);
    }
    return check.value;
  }
}
