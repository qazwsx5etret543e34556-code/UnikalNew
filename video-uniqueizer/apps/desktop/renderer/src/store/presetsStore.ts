import { create } from 'zustand';
import type { Preset, EffectsConfig, EncoderMode } from '@video-uniqueizer/shared-types';

interface PresetsStore {
  presets: Preset[];
  selectedPreset: Preset | null;
  isLoading: boolean;
  
  // Actions
  setPresets: (presets: Preset[]) => void;
  setSelectedPreset: (preset: Preset | null) => void;
  addPreset: (preset: Preset) => void;
  updatePreset: (id: number, updates: Partial<Preset>) => void;
  removePreset: (id: number) => void;
  setLoading: (loading: boolean) => void;
  
  // IPC calls
  loadPresets: () => Promise<void>;
  createPreset: (name: string, description: string, effectsConfig: EffectsConfig, encoderMode: EncoderMode) => Promise<void>;
  deletePreset: (id: number) => Promise<void>;
}

export const usePresetsStore = create<PresetsStore>((set) => ({
  presets: [],
  selectedPreset: null,
  isLoading: false,
  
  setPresets: (presets) => set({ presets }),
  setSelectedPreset: (preset) => set({ selectedPreset: preset }),
  addPreset: (preset) => set((state) => ({ presets: [...state.presets, preset] })),
  updatePreset: (id, updates) => set((state) => ({
    presets: state.presets.map(preset => 
      preset.id === id ? { ...preset, ...updates } : preset
    )
  })),
  removePreset: (id) => set((state) => ({
    presets: state.presets.filter(preset => preset.id !== id)
  })),
  setLoading: (loading) => set({ isLoading: loading }),
  
  loadPresets: async () => {
    set({ isLoading: true });
    try {
      const presets = await window.electronAPI.presets.getAll();
      set({ presets, isLoading: false });
    } catch (error) {
      console.error('Failed to load presets:', error);
      set({ isLoading: false });
    }
  },
  
  createPreset: async (name, description, effectsConfig, encoderMode) => {
    const preset = await window.electronAPI.presets.create({
      name,
      description,
      effectsConfig,
      encoderMode
    });
    set((state) => ({ presets: [...state.presets, preset] }));
  },
  
  deletePreset: async (id) => {
    await window.electronAPI.presets.delete(id);
    set((state) => ({
      presets: state.presets.filter(preset => preset.id !== id)
    }));
  }
}));
