import { runQuery, executeQuery } from '../db/index.js';
import type { AppSettings } from '@video-uniqueizer/shared-types';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'ru',
  encoderMode: 'cpu',
  outputFolder: '',
  maxConcurrentJobs: 2,
  deleteOriginal: false,
  safeMode: true,
  theme: 'system',
  notifications: true,
  checkUpdates: true,
  logLevel: 'info'
};

export class SettingsStore {
  private static instance: SettingsStore;
  private cache: Partial<AppSettings> | null = null;

  private constructor() {}

  static getInstance(): SettingsStore {
    if (!SettingsStore.instance) {
      SettingsStore.instance = new SettingsStore();
    }
    return SettingsStore.instance;
  }

  getAll(): AppSettings {
    if (this.cache) {
      return { ...DEFAULT_SETTINGS, ...this.cache };
    }

    try {
      const results = runQuery<{ key: string; value: string }>('SELECT * FROM settings');
      const settings: Partial<AppSettings> = {};

      for (const row of results) {
        try {
          settings[row.key as keyof AppSettings] = JSON.parse(row.value);
        } catch {
          settings[row.key as keyof AppSettings] = row.value as any;
        }
      }

      this.cache = settings;
      return { ...DEFAULT_SETTINGS, ...settings };
    } catch (error) {
      console.error('Failed to load settings:', error);
      return DEFAULT_SETTINGS;
    }
  }

  get<T extends keyof AppSettings>(key: T): AppSettings[T] {
    const all = this.getAll();
    return all[key];
  }

  set<T extends keyof AppSettings>(key: T, value: AppSettings[T]): void {
    executeQuery(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
      [key, JSON.stringify(value)]
    );

    if (this.cache) {
      this.cache[key] = value;
    }
  }

  update(updates: Partial<AppSettings>): void {
    for (const [key, value] of Object.entries(updates)) {
      this.set(key as keyof AppSettings, value as any);
    }
  }

  reset(): AppSettings {
    // Reset all settings to defaults
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      executeQuery(
        `INSERT INTO settings (key, value, updated_at)
         VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
        [key, JSON.stringify(value)]
      );
    }

    this.cache = {};
    return DEFAULT_SETTINGS;
  }

  clearCache(): void {
    this.cache = null;
  }
}

export const settingsStore = SettingsStore.getInstance();
