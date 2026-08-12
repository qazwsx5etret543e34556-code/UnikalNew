import { runQuery, executeQuery } from '../db/index.js';
import type { Preset, CreatePresetRequest, UpdatePresetRequest, EffectsConfig } from '@video-uniqueizer/shared-types';
import { join } from 'path';
import { app } from 'electron';
import { existsSync, readFileSync, writeFileSync } from 'fs';

const DEFAULT_PRESETS_PATH = join(app.getAppPath(), 'resources', 'default-presets');

export class PresetsStore {
  private static instance: PresetsStore;

  private constructor() {}

  static getInstance(): PresetsStore {
    if (!PresetsStore.instance) {
      PresetsStore.instance = new PresetsStore();
    }
    return PresetsStore.instance;
  }

  getAll(): Preset[] {
    return runQuery<Preset>('SELECT * FROM presets ORDER BY created_at DESC');
  }

  getById(id: number): Preset | null {
    const results = runQuery<Preset>('SELECT * FROM presets WHERE id = ?', [id]);
    return results.length > 0 ? results[0] : null;
  }

  getByName(name: string): Preset | null {
    const results = runQuery<Preset>('SELECT * FROM presets WHERE name = ?', [name]);
    return results.length > 0 ? results[0] : null;
  }

  create(request: CreatePresetRequest): Preset {
    executeQuery(
      `INSERT INTO presets (name, description, effects_config, encoder_mode)
       VALUES (?, ?, ?, ?)`,
      [request.name, request.description || '', JSON.stringify(request.effectsConfig), request.encoderMode || 'cpu']
    );

    const results = runQuery<Preset>('SELECT * FROM presets WHERE name = ?', [request.name]);
    return results[0];
  }

  update(id: number, request: UpdatePresetRequest): Preset {
    const existing = this.getById(id);
    if (!existing) {
      throw new Error(`Preset with ID ${id} not found`);
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (request.name !== undefined) {
      updates.push('name = ?');
      params.push(request.name);
    }
    if (request.description !== undefined) {
      updates.push('description = ?');
      params.push(request.description);
    }
    if (request.effectsConfig !== undefined) {
      updates.push('effects_config = ?');
      params.push(JSON.stringify(request.effectsConfig));
    }
    if (request.encoderMode !== undefined) {
      updates.push('encoder_mode = ?');
      params.push(request.encoderMode);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    executeQuery(
      `UPDATE presets SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getById(id)!;
  }

  delete(id: number): void {
    executeQuery('DELETE FROM presets WHERE id = ?', [id]);
  }

  exportToFile(id: number): string | null {
    const preset = this.getById(id);
    if (!preset) return null;

    const exportData = {
      version: 1,
      preset: {
        name: preset.name,
        description: preset.description,
        effectsConfig: JSON.parse(preset.effects_config) as EffectsConfig,
        encoderMode: preset.encoder_mode
      }
    };

    // In a real implementation, this would show a save dialog
    // For now, we'll just return the JSON string
    return JSON.stringify(exportData, null, 2);
  }

  importFromFile(filePath: string): Preset {
    if (!existsSync(filePath)) {
      throw new Error('File not found');
    }

    const content = readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);

    if (!data.preset || !data.preset.name) {
      throw new Error('Invalid preset file format');
    }

    // Check if preset with same name exists
    const existing = this.getByName(data.preset.name);
    if (existing) {
      throw new Error(`Preset "${data.preset.name}" already exists`);
    }

    return this.create({
      name: data.preset.name,
      description: data.preset.description || '',
      effectsConfig: data.preset.effectsConfig,
      encoderMode: data.preset.encoderMode || 'cpu'
    });
  }

  getDefaultPresets(): Preset[] {
    const defaultPresets: Array<{ name: string; description: string; effectsConfig: EffectsConfig; encoderMode: string }> = [
      {
        name: 'Basic Unique',
        description: 'Basic uniqueization with brightness and contrast',
        effectsConfig: this.getBasicEffectsConfig(),
        encoderMode: 'cpu'
      },
      {
        name: 'Advanced Unique',
        description: 'Advanced uniqueization with multiple effects',
        effectsConfig: this.getAdvancedEffectsConfig(),
        encoderMode: 'cpu'
      },
      {
        name: 'GPU Fast',
        description: 'Fast encoding with GPU (NVIDIA)',
        effectsConfig: this.getBasicEffectsConfig(),
        encoderMode: 'gpu_nv'
      }
    ];

    return defaultPresets.map((p, index) => ({
      id: index + 1,
      name: p.name,
      description: p.description,
      effects_config: JSON.stringify(p.effectsConfig),
      encoder_mode: p.encoderMode,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  }

  resetToDefaults(): void {
    // Clear existing presets
    executeQuery('DELETE FROM presets');

    // Insert defaults
    const defaults = this.getDefaultPresets();
    for (const preset of defaults) {
      executeQuery(
        `INSERT INTO presets (name, description, effects_config, encoder_mode, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [preset.name, preset.description, preset.effects_config, preset.encoder_mode, preset.created_at, preset.updated_at]
      );
    }
  }

  private getBasicEffectsConfig(): EffectsConfig {
    return {
      brightness: { enabled: true, min: -0.1, max: 0.1 },
      contrast: { enabled: true, min: 0.9, max: 1.1 },
      saturation: { enabled: false, min: 0.9, max: 1.1 },
      hue: { enabled: false, min: -5, max: 5 },
      sharpness: { enabled: false, min: 0.1, max: 0.5 },
      colorBalance: { enabled: false, min: -0.1, max: 0.1 },
      speed: { enabled: false, min: 0.95, max: 1.05 },
      resolution: { enabled: false, min: 1280, max: 1920 },
      zoom: { enabled: false, min: 1.0, max: 1.1 },
      rotate: { enabled: false, min: -1, max: 1 },
      flipHorizontal: { enabled: false },
      flipVertical: { enabled: false },
      noise: { enabled: false, min: 1, max: 5 },
      blur: { enabled: false, min: 0.5, max: 1 },
      sticker: { enabled: false },
      backgroundAudio: { enabled: false },
      startImage: { enabled: false },
      baitVideo: { enabled: false },
      transparentSquare: { enabled: false },
      backgroundReplace: { enabled: false },
      multiplier: { enabled: false, min: 1, max: 1 },
      metadataClean: { enabled: true },
      audioPitchShift: { enabled: false, min: 0.95, max: 1.05 },
      audioVolume: { enabled: false, min: 0.9, max: 1.1 }
    };
  }

  private getAdvancedEffectsConfig(): EffectsConfig {
    return {
      brightness: { enabled: true, min: -0.15, max: 0.15 },
      contrast: { enabled: true, min: 0.85, max: 1.15 },
      saturation: { enabled: true, min: 0.9, max: 1.1 },
      hue: { enabled: true, min: -10, max: 10 },
      sharpness: { enabled: true, min: 0.2, max: 0.8 },
      colorBalance: { enabled: true, min: -0.15, max: 0.15 },
      speed: { enabled: true, min: 0.9, max: 1.1 },
      resolution: { enabled: false, min: 1280, max: 1920 },
      zoom: { enabled: true, min: 1.0, max: 1.15 },
      rotate: { enabled: true, min: -2, max: 2 },
      flipHorizontal: { enabled: true },
      flipVertical: { enabled: false },
      noise: { enabled: true, min: 2, max: 8 },
      blur: { enabled: false, min: 0.5, max: 1 },
      sticker: { enabled: false },
      backgroundAudio: { enabled: false },
      startImage: { enabled: false },
      baitVideo: { enabled: false },
      transparentSquare: { enabled: false },
      backgroundReplace: { enabled: false },
      multiplier: { enabled: false, min: 1, max: 1 },
      metadataClean: { enabled: true },
      audioPitchShift: { enabled: true, min: 0.9, max: 1.1 },
      audioVolume: { enabled: true, min: 0.85, max: 1.15 }
    };
  }
}

export const presetsStore = PresetsStore.getInstance();
