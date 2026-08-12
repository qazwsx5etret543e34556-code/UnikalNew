/**
 * Effect configuration with min/max ranges for randomization
 */
export interface EffectConfig {
  enabled: boolean;
  min: number;
  max: number;
}

/**
 * All 24 video uniqueization effects
 */
export interface EffectsConfig {
  // Video color/quality effects
  brightness: EffectConfig;
  contrast: EffectConfig;
  sharpness: EffectConfig;
  saturation: EffectConfig;
  hue: EffectConfig;
  colorBalance: EffectConfig;
  
  // Transform effects
  speed: EffectConfig;
  resolution: EffectConfig;
  zoom: EffectConfig;
  rotate: EffectConfig;
  flipHorizontal: EffectConfig;
  flipVertical: EffectConfig;
  
  // Distortion effects
  noise: EffectConfig;
  blur: EffectConfig;
  
  // Overlay effects
  sticker: EffectConfig;
  backgroundAudio: EffectConfig;
  startImage: EffectConfig;
  baitVideo: EffectConfig;
  transparentSquare: EffectConfig;
  backgroundReplace: EffectConfig;
  
  // Other effects
  multiplier: EffectConfig;
  metadataClean: EffectConfig;
  
  // Audio effects
  audioPitchShift: EffectConfig;
  audioVolume: EffectConfig;
}

/**
 * Default effects configuration
 */
export const defaultEffectsConfig: EffectsConfig = {
  brightness: { enabled: false, min: -20, max: 20 },
  contrast: { enabled: false, min: -20, max: 20 },
  sharpness: { enabled: false, min: 0, max: 10 },
  saturation: { enabled: false, min: -30, max: 30 },
  hue: { enabled: false, min: -30, max: 30 },
  colorBalance: { enabled: false, min: -20, max: 20 },
  speed: { enabled: false, min: 0.9, max: 1.1 },
  resolution: { enabled: false, min: 0.8, max: 1.0 },
  zoom: { enabled: false, min: 1.0, max: 1.2 },
  rotate: { enabled: false, min: 0, max: 360 },
  flipHorizontal: { enabled: false, min: 0, max: 1 },
  flipVertical: { enabled: false, min: 0, max: 1 },
  noise: { enabled: false, min: 0, max: 50 },
  blur: { enabled: false, min: 0, max: 5 },
  sticker: { enabled: false, min: 0, max: 100 },
  backgroundAudio: { enabled: false, min: 0, max: 100 },
  startImage: { enabled: false, min: 0, max: 10 },
  baitVideo: { enabled: false, min: 0, max: 5 },
  transparentSquare: { enabled: false, min: 0, max: 100 },
  backgroundReplace: { enabled: false, min: 0, max: 100 },
  multiplier: { enabled: false, min: 1, max: 3 },
  metadataClean: { enabled: false, min: 0, max: 1 },
  audioPitchShift: { enabled: false, min: -12, max: 12 },
  audioVolume: { enabled: false, min: 0.5, max: 1.5 },
};

export type EffectKey = keyof EffectsConfig;
