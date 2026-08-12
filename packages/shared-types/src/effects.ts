/**
 * Video Effects Types - 24 Effects for Video Uniqueization
 */

export type EffectType =
  // Color & Image Adjustments
  | 'brightness'
  | 'contrast'
  | 'sharpness'
  | 'saturation'
  | 'hue'
  | 'colorBalance'
  // Transform & Geometry
  | 'speed'
  | 'resolution'
  | 'zoom'
  | 'rotate'
  | 'flipHorizontal'
  | 'flipVertical'
  // Distortion & Noise
  | 'noise'
  | 'blur'
  // Overlays & Composition
  | 'sticker'
  | 'backgroundAudio'
  | 'startImage'
  | 'baitVideo'
  | 'transparentSquare'
  | 'backgroundReplace'
  // Advanced
  | 'multiplier'
  | 'metadataClean'
  | 'audioPitchShift'
  | 'audioVolume';

export interface EffectParameter {
  enabled: boolean;
  min: number;
  max: number;
}

export interface EffectConfig {
  brightness: EffectParameter;
  contrast: EffectParameter;
  sharpness: EffectParameter;
  saturation: EffectParameter;
  hue: EffectParameter;
  colorBalance: EffectParameter;
  speed: EffectParameter;
  resolution: EffectParameter;
  zoom: EffectParameter;
  rotate: EffectParameter;
  flipHorizontal: EffectParameter;
  flipVertical: EffectParameter;
  noise: EffectParameter;
  blur: EffectParameter;
  sticker: EffectParameter;
  backgroundAudio: EffectParameter;
  startImage: EffectParameter;
  baitVideo: EffectParameter;
  transparentSquare: EffectParameter;
  backgroundReplace: EffectParameter;
  multiplier: EffectParameter;
  metadataClean: EffectParameter;
  audioPitchShift: EffectParameter;
  audioVolume: EffectParameter;
}

export interface OverlayConfig {
  stickerPath?: string;
  stickerPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  stickerSize?: number;
  stickerOpacity?: number;
  backgroundAudioPath?: string;
  backgroundAudioVolume?: number;
  startImagePath?: string;
  startImageDuration?: number;
  baitVideoPath?: string;
  baitVideoStart?: number;
  baitVideoEnd?: number;
  transparentSquareSize?: number;
  transparentSquarePosition?: string;
  backgroundReplaceColor?: string;
  backgroundReplaceImage?: string;
}

export const DEFAULT_EFFECT_CONFIG: EffectConfig = {
  brightness: { enabled: true, min: -20, max: 20 },
  contrast: { enabled: true, min: -20, max: 20 },
  sharpness: { enabled: true, min: 0, max: 5 },
  saturation: { enabled: true, min: -30, max: 30 },
  hue: { enabled: false, min: -180, max: 180 },
  colorBalance: { enabled: true, min: -10, max: 10 },
  speed: { enabled: false, min: 0.9, max: 1.1 },
  resolution: { enabled: false, min: 0.7, max: 1.0 },
  zoom: { enabled: true, min: 1.0, max: 1.15 },
  rotate: { enabled: false, min: 0, max: 360 },
  flipHorizontal: { enabled: true, min: 0, max: 1 },
  flipVertical: { enabled: false, min: 0, max: 1 },
  noise: { enabled: false, min: 0, max: 50 },
  blur: { enabled: false, min: 0, max: 5 },
  sticker: { enabled: false, min: 0, max: 1 },
  backgroundAudio: { enabled: false, min: 0, max: 1 },
  startImage: { enabled: false, min: 0, max: 1 },
  baitVideo: { enabled: false, min: 0, max: 1 },
  transparentSquare: { enabled: false, min: 0, max: 1 },
  backgroundReplace: { enabled: false, min: 0, max: 1 },
  multiplier: { enabled: false, min: 1, max: 1 },
  metadataClean: { enabled: true, min: 1, max: 1 },
  audioPitchShift: { enabled: false, min: -12, max: 12 },
  audioVolume: { enabled: true, min: 0.8, max: 1.2 },
};

export const EFFECT_LABELS: Record<EffectType, string> = {
  brightness: 'Brightness',
  contrast: 'Contrast',
  sharpness: 'Sharpness',
  saturation: 'Saturation',
  hue: 'Hue',
  colorBalance: 'Color Balance',
  speed: 'Speed',
  resolution: 'Resolution',
  zoom: 'Zoom',
  rotate: 'Rotate',
  flipHorizontal: 'Flip Horizontal',
  flipVertical: 'Flip Vertical',
  noise: 'Noise',
  blur: 'Blur',
  sticker: 'Sticker',
  backgroundAudio: 'Background Audio',
  startImage: 'Start Image',
  baitVideo: 'Bait Video',
  transparentSquare: 'Transparent Square',
  backgroundReplace: 'Background Replace',
  multiplier: 'Multiplier',
  metadataClean: 'Metadata Clean',
  audioPitchShift: 'Audio Pitch Shift',
  audioVolume: 'Audio Volume',
};

export const EFFECT_DESCRIPTIONS: Record<EffectType, string> = {
  brightness: 'Adjust video brightness randomly within range',
  contrast: 'Adjust video contrast randomly within range',
  sharpness: 'Apply sharpening filter with random intensity',
  saturation: 'Modify color saturation randomly',
  hue: 'Shift color hue randomly',
  colorBalance: 'Adjust RGB color balance randomly',
  speed: 'Change playback speed randomly',
  resolution: 'Scale video resolution randomly',
  zoom: 'Apply digital zoom randomly',
  rotate: 'Rotate video by random angle',
  flipHorizontal: 'Randomly flip horizontally',
  flipVertical: 'Randomly flip vertically',
  noise: 'Add film grain/noise randomly',
  blur: 'Apply slight blur randomly',
  sticker: 'Overlay sticker/image randomly',
  backgroundAudio: 'Mix in background audio track',
  startImage: 'Prepend intro image',
  baitVideo: 'Insert bait segment',
  transparentSquare: 'Overlay transparent square pattern',
  backgroundReplace: 'Replace green/blue screen background',
  multiplier: 'Duplicate video segments',
  metadataClean: 'Strip metadata from output',
  audioPitchShift: 'Shift audio pitch randomly',
  audioVolume: 'Adjust audio volume randomly',
};
