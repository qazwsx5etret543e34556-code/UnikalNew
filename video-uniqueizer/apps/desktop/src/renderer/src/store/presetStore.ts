import { create } from 'zustand';
import { Preset, EffectConfig } from '@video-uniqueizer/shared-types';

interface PresetState {
  presets: Preset[];
  currentPreset: Preset | null;
  setPresets: (presets: Preset[]) => void;
  addPreset: (preset: Preset) => void;
  updatePreset: (id: string, preset: Partial<Preset>) => void;
  deletePreset: (id: string) => void;
  setCurrentPreset: (preset: Preset | null) => void;
}

export const usePresetStore = create<PresetState>((set) => ({
  presets: [],
  currentPreset: null,
  setPresets: (presets) => set({ presets }),
  addPreset: (preset) =>
    set((state) => ({ presets: [...state.presets, preset] })),
  updatePreset: (id, updates) =>
    set((state) => ({
      presets: state.presets.map((preset) =>
        preset.id === id ? { ...preset, ...updates } : preset
      ),
    })),
  deletePreset: (id) =>
    set((state) => ({
      presets: state.presets.filter((preset) => preset.id !== id),
    })),
  setCurrentPreset: (preset) => set({ currentPreset: preset }),
}));

interface EffectsState {
  effects: EffectConfig;
  setEffect: <K extends keyof EffectConfig>(
    key: K,
    value: EffectConfig[K]
  ) => void;
  resetEffects: () => void;
}

const defaultEffects: EffectConfig = {
  brightness: { enabled: false, min: -20, max: 20 },
  contrast: { enabled: false, min: -20, max: 20 },
  sharpness: { enabled: false, min: 0, max: 5 },
  saturation: { enabled: false, min: -50, max: 50 },
  hue: { enabled: false, min: -180, max: 180 },
  colorBalance: { enabled: false, min: -100, max: 100 },
  speed: { enabled: false, min: 0.5, max: 2.0 },
  resolution: { enabled: false, min: 0.5, max: 1.0 },
  zoom: { enabled: false, min: 1.0, max: 1.5 },
  rotate: { enabled: false, min: 0, max: 360 },
  flipHorizontal: { enabled: false, min: 0, max: 1 },
  flipVertical: { enabled: false, min: 0, max: 1 },
  noise: { enabled: false, min: 0, max: 100 },
  blur: { enabled: false, min: 0, max: 10 },
  sticker: { enabled: false, min: 0, max: 1 },
  backgroundAudio: { enabled: false, min: 0, max: 1 },
  startImage: { enabled: false, min: 0, max: 1 },
  baitVideo: { enabled: false, min: 0, max: 1 },
  transparentSquare: { enabled: false, min: 0, max: 1 },
  backgroundReplace: { enabled: false, min: 0, max: 1 },
  multiplier: { enabled: false, min: 1, max: 5 },
  metadataClean: { enabled: false, min: 0, max: 1 },
  audioPitchShift: { enabled: false, min: -12, max: 12 },
  audioVolume: { enabled: false, min: 0.5, max: 2.0 },
};

export const useEffectsStore = create<EffectsState>((set) => ({
  effects: defaultEffects,
  setEffect: (key, value) =>
    set((state) => ({
      effects: { ...state.effects, [key]: value },
    })),
  resetEffects: () => set({ effects: defaultEffects }),
}));
