// Zero-dependency Gemini Vision-Language Provider using the Interactions REST API.
// Endpoint: POST https://generativelanguage.googleapis.com/v1beta/interactions
// Api-Revision: 2026-05-20
// Requires GEMINI_API_KEY in environment (never logs or stores the key).
import fs from 'node:fs';
import path from 'node:path';
import type { VisualInspectionResult } from '../schemas.ts';
import {
  EMOTIONAL_STATE_VALUES,
  SEVERITY_VALUES,
  validateVisualInspectionResult,
  VISUAL_DEFECT_TYPES,
} from '../schemas.ts';
import type { VisionLanguageProvider, VisualInspectionRequest } from './interfaces.ts';

function mimeTypeForFile(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

const VISUAL_INSPECTION_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'sceneId',
    'framePaths',
    'providerId',
    'modelConfidence',
    'threeWay',
    'defects',
    'observedCharacters',
    'observedActions',
    'observedProps',
    'observedEnvironment',
    'observedEmotion',
    'cached',
  ],
  properties: {
    sceneId: { type: 'string' },
    framePaths: { type: 'array', items: { type: 'string' } },
    providerId: { type: 'string' },
    modelConfidence: { type: 'number', minimum: 0, maximum: 1 },
    threeWay: {
      type: 'object',
      additionalProperties: false,
      required: ['narrationVsStoryboard', 'storyboardVsVisual', 'narrationVsVisual'],
      properties: {
        narrationVsStoryboard: {
          type: 'object',
          additionalProperties: false,
          required: ['aligned', 'score', 'notes'],
          properties: {
            aligned: { type: 'boolean' },
            score: { type: 'number', minimum: 0, maximum: 100 },
            notes: { type: 'string' },
          },
        },
        storyboardVsVisual: {
          type: 'object',
          additionalProperties: false,
          required: ['aligned', 'score', 'notes'],
          properties: {
            aligned: { type: 'boolean' },
            score: { type: 'number', minimum: 0, maximum: 100 },
            notes: { type: 'string' },
          },
        },
        narrationVsVisual: {
          type: 'object',
          additionalProperties: false,
          required: ['aligned', 'score', 'notes'],
          properties: {
            aligned: { type: 'boolean' },
            score: { type: 'number', minimum: 0, maximum: 100 },
            notes: { type: 'string' },
          },
        },
      },
    },
    defects: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'type', 'severity', 'comparison', 'evidence', 'why', 'whatToChange', 'resolved'],
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: [...VISUAL_DEFECT_TYPES] },
          severity: { type: 'string', enum: [...SEVERITY_VALUES] },
          comparison: {
            type: 'string',
            enum: ['narration_vs_storyboard', 'storyboard_vs_visual', 'narration_vs_visual'],
          },
          evidence: { type: 'string' },
          why: { type: 'string' },
          whatToChange: { type: 'string' },
          resolved: { type: 'boolean' },
        },
      },
    },
    observedCharacters: { type: 'array', items: { type: 'string' } },
    observedActions: { type: 'array', items: { type: 'string' } },
    observedProps: { type: 'array', items: { type: 'string' } },
    observedEnvironment: { type: 'string' },
    observedEmotion: { type: 'string', enum: [...EMOTIONAL_STATE_VALUES] },
    cached: { type: 'boolean' },
  },
};

export interface GeminiVisionProviderOptions {
  apiKey?: string;
  model?: string;
  endpoint?: string;
  fetchImpl?: typeof fetch;
}

export class GeminiVisionProvider implements VisionLanguageProvider {
  readonly id: string;
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private readonly endpoint: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: GeminiVisionProviderOptions = {}) {
    this.apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;
    this.model = options.model ?? 'gemini-4-hydrogen';
    this.endpoint = options.endpoint ?? 'https://generativelanguage.googleapis.com/v1beta/interactions';
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.id = `gemini-interactions:${this.model}`;
  }

  buildRequestBody(request: VisualInspectionRequest): Record<string, unknown> {
    const prompt = [
      'You are the Platform Zero Narration-Visual Alignment Checker.',
      'Perform strict THREE-WAY validation — never assume the prompt or storyboard guarantees the generated image is accurate:',
      '1. narrationVsStoryboard: Does the storyboard accurately cover the narration?',
      '2. storyboardVsVisual: Do the attached generated frame images actually show what the storyboard specifies?',
      '3. narrationVsVisual: Do the generated frames clearly communicate the narration to a viewer (even with sound off)?',
      '',
      `Scene ID: ${request.scene.sceneId}`,
      `Shot Kind: ${request.scene.kind} (${request.scene.start}s - ${request.scene.end}s)`,
      `Narration: ${request.narrationText || '(no narration / intentional silence or CTA)'}`,
      `Storyboard Summary: ${request.scene.visualSummary}`,
      `Expected Characters: ${request.scene.expectedCharacters.join(', ') || 'none'}`,
      `Expected Actions: ${request.scene.expectedActions.join(', ') || 'none'}`,
      `Expected Props: ${request.scene.expectedProps.join(', ') || 'none'}`,
      `Expected Environment: ${request.scene.environment}`,
      `Expected Emotion: ${request.scene.expectedEmotion}`,
      `Canon Locks: ${request.canonSummary}`,
      '',
      'Flag defects strictly from visual evidence (irrelevant_imagery, incorrect_action, missing_character, missing_prop, incorrect_location, contradictory_visual, emotional_mismatch).',
      'For every defect explain WHY it fails and WHAT needs to change. Track modelConfidence separately from quality scores.',
      'Return valid JSON matching the schema.',
    ].join('\n');

    const input: Array<Record<string, unknown>> = [{ type: 'text', text: prompt }];

    for (const fp of request.framePaths) {
      if (!fs.existsSync(fp)) continue;
      input.push({ type: 'text', text: `Generated frame: ${path.basename(fp)}` });
      input.push({
        type: 'image',
        data: fs.readFileSync(fp).toString('base64'),
        mime_type: mimeTypeForFile(fp),
      });
    }

    // Attach up to 2 reference sheets to stay well under the 20MB inline request cap
    for (const rp of request.referenceAssetPaths.slice(0, 2)) {
      if (!fs.existsSync(rp)) continue;
      input.push({ type: 'text', text: `Reference sheet: ${path.basename(rp)}` });
      input.push({
        type: 'image',
        data: fs.readFileSync(rp).toString('base64'),
        mime_type: mimeTypeForFile(rp),
      });
    }

    return {
      model: this.model,
      input,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: VISUAL_INSPECTION_JSON_SCHEMA,
      },
    };
  }

  async inspectScene(request: VisualInspectionRequest): Promise<VisualInspectionResult> {
    if (!this.apiKey) {
      throw new Error(
        'GEMINI_API_KEY is not set. Set GEMINI_API_KEY to run live Gemini visual inspection, or use --provider recorded for recorded QC fixture inspection.',
      );
    }

    const body = this.buildRequestBody(request);
    const res = await this.fetchImpl(this.endpoint, {
      method: 'POST',
      headers: {
        'x-goog-api-key': this.apiKey,
        'Content-Type': 'application/json',
        'Api-Revision': '2026-05-20',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 400)}`);
    }

    const payload = (await res.json()) as {
      output_text?: string;
      outputs?: Array<{ type?: string; text?: string }>;
    };
    const rawJsonText =
      payload.output_text ??
      payload.outputs?.find((o) => typeof o.text === 'string')?.text ??
      '';

    if (!rawJsonText.trim()) {
      throw new Error('Gemini API returned empty output_text for visual inspection.');
    }

    const parsed = JSON.parse(rawJsonText) as Record<string, unknown>;
    const normalized: Record<string, unknown> = {
      ...parsed,
      sceneId: request.scene.sceneId,
      framePaths: request.framePaths,
      providerId: this.id,
      cached: false,
    };

    const validated = validateVisualInspectionResult(normalized);
    if (!validated.ok) {
      throw new Error(`Gemini visual inspection failed schema validation: ${validated.errors.join('; ')}`);
    }
    return validated.value;
  }
}
