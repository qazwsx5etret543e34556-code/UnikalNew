import type { EffectsConfig } from './effects';
import type { EncoderMode } from './queue';

/**
 * Preset configuration
 */
export interface Preset {
  id: string;
  name: string;
  description?: string;
  effects: EffectsConfig;
  encoderMode: EncoderMode;
  videoCodec: string;
  audioCodec: string;
  crf: number;
  preset: string; // ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow
  maxConcurrency: number;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

/**
 * Create preset request
 */
export interface CreatePresetRequest {
  name: string;
  description?: string;
  effects: EffectsConfig;
  encoderMode: EncoderMode;
  videoCodec?: string;
  audioCodec?: string;
  crf?: number;
  preset?: string;
  maxConcurrency?: number;
}

/**
 * Update preset request
 */
export interface UpdatePresetRequest extends Partial<CreatePresetRequest> {
  id: string;
}

/**
 * Default preset values
 */
export const defaultPresetValues = {
  encoderMode: 'cpu' as EncoderMode,
  videoCodec: 'libx264',
  audioCodec: 'aac',
  crf: 23,
  preset: 'medium',
  maxConcurrency: 2,
};
