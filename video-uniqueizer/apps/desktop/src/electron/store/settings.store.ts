import { app } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import type { AppSettings } from '@video-uniqueizer/shared-types';
import { logger } from './logger.js';

const SETTINGS_FILE = path.join(app.getPath('userData'), 'settings.json');

const defaultSettings: AppSettings = {
  language: 'en',
  theme: 'dark',
  outputDir: app.getPath('videos'),
  encoderMode: 'quality',
  maxConcurrentTasks: 1,
  enableGPU: true,
  keepSourceFiles: false,
  notificationsEnabled: true,
};

export class SettingsStore {
  private settings: AppSettings | null = null;

  async loadSettings(): Promise<AppSettings> {
    try {
      const data = await fs.readFile(SETTINGS_FILE, 'utf-8');
      this.settings = { ...defaultSettings, ...JSON.parse(data) };
    } catch (error) {
      logger.warn('Could not load settings, using defaults:', error);
      this.settings = defaultSettings;
    }
    return this.settings;
  }

  getSettings(): AppSettings {
    if (!this.settings) {
      return defaultSettings;
    }
    return this.settings;
  }

  async saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    this.settings = { ...this.getSettings(), ...settings };
    
    try {
      await fs.writeFile(SETTINGS_FILE, JSON.stringify(this.settings, null, 2));
      logger.info('Settings saved');
    } catch (error) {
      logger.error('Failed to save settings:', error);
    }
    
    return this.settings;
  }

  async resetSettings(): Promise<AppSettings> {
    this.settings = defaultSettings;
    
    try {
      await fs.writeFile(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2));
      logger.info('Settings reset to defaults');
    } catch (error) {
      logger.error('Failed to reset settings:', error);
    }
    
    return defaultSettings;
  }
}

export const settingsStore = new SettingsStore();
