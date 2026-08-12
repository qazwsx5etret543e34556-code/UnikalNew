import { create } from 'zustand';
import type { AppSettings } from '@video-uniqueizer/shared-types';

interface SettingsStore {
  settings: AppSettings | null;
  isLoading: boolean;
  
  // Actions
  setSettings: (settings: AppSettings) => void;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  setLoading: (loading: boolean) => void;
  
  // IPC calls
  loadSettings: () => Promise<void>;
  saveSettings: (settings: Partial<AppSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;
}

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

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: null,
  isLoading: false,
  
  setSettings: (settings) => set({ settings }),
  updateSetting: (key, value) => set((state) => ({
    settings: state.settings ? { ...state.settings, [key]: value } : null
  })),
  setLoading: (loading) => set({ isLoading: loading }),
  
  loadSettings: async () => {
    set({ isLoading: true });
    try {
      const settings = await window.electronAPI.settings.getAll();
      set({ settings, isLoading: false });
    } catch (error) {
      console.error('Failed to load settings:', error);
      set({ settings: DEFAULT_SETTINGS, isLoading: false });
    }
  },
  
  saveSettings: async (updates) => {
    await window.electronAPI.settings.update(updates);
    set((state) => ({
      settings: state.settings ? { ...state.settings, ...updates } : null
    }));
  },
  
  resetSettings: async () => {
    const settings = await window.electronAPI.settings.reset();
    set({ settings });
  }
}));
