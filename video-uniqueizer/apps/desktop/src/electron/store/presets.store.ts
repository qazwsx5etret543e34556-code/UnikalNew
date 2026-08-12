import { app } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import type { Preset } from '@video-uniqueizer/shared-types';
import { logger } from './logger.js';

const PRESETS_FILE = path.join(app.getPath('userData'), 'presets.json');

export class PresetsStore {
  private presets: Map<string, Preset> = new Map();

  async loadPresets(): Promise<Map<string, Preset>> {
    try {
      const data = await fs.readFile(PRESETS_FILE, 'utf-8');
      const presetsArray: Preset[] = JSON.parse(data);
      this.presets = new Map(presetsArray.map((p) => [p.id, p]));
    } catch (error) {
      logger.warn('Could not load presets, starting empty:', error);
      this.presets = new Map();
    }
    return this.presets;
  }

  getAllPresets(): Preset[] {
    return Array.from(this.presets.values());
  }

  getPreset(id: string): Preset | undefined {
    return this.presets.get(id);
  }

  async savePreset(preset: Preset): Promise<void> {
    this.presets.set(preset.id, preset);
    await this.persistPresets();
    logger.info(`Preset saved: ${preset.name}`);
  }

  async deletePreset(id: string): Promise<boolean> {
    const deleted = this.presets.delete(id);
    if (deleted) {
      await this.persistPresets();
      logger.info(`Preset deleted: ${id}`);
    }
    return deleted;
  }

  async updatePreset(id: string, updates: Partial<Preset>): Promise<Preset | null> {
    const preset = this.presets.get(id);
    if (!preset) {
      return null;
    }

    const updated = { ...preset, ...updates };
    this.presets.set(id, updated);
    await this.persistPresets();
    
    logger.info(`Preset updated: ${id}`);
    return updated;
  }

  private async persistPresets(): Promise<void> {
    try {
      const presetsArray = Array.from(this.presets.values());
      await fs.writeFile(PRESETS_FILE, JSON.stringify(presetsArray, null, 2));
    } catch (error) {
      logger.error('Failed to persist presets:', error);
    }
  }
}

export const presetsStore = new PresetsStore();
