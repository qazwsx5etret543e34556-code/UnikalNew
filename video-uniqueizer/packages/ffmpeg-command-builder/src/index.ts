import type { EffectConfig, EffectsConfig } from '@video-uniqueizer/shared-types';

export function randomValue(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function buildVideoFilters(effects: EffectsConfig): string[] {
  const filters: string[] = [];
  
  // Brightness
  if (effects.brightness.enabled) {
    const value = randomValue(effects.brightness.min, effects.brightness.max);
    filters.push(`brightness=${value.toFixed(2)}`);
  }
  
  // Contrast
  if (effects.contrast.enabled) {
    const value = randomValue(effects.contrast.min, effects.contrast.max);
    filters.push(`contrast=${value.toFixed(2)}`);
  }
  
  // Saturation
  if (effects.saturation.enabled) {
    const value = randomValue(effects.saturation.min, effects.saturation.max);
    filters.push(`saturation=${value.toFixed(2)}`);
  }
  
  // Hue
  if (effects.hue.enabled) {
    const value = randomValue(effects.hue.min, effects.hue.max);
    filters.push(`hue=${value.toFixed(2)}`);
  }
  
  // Sharpness
  if (effects.sharpness.enabled) {
    const value = randomValue(effects.sharpness.min, effects.sharpness.max);
    filters.push(`unsharp=5:5:${value.toFixed(2)}:5:5:${value.toFixed(2)}`);
  }
  
  // Color Balance
  if (effects.colorBalance.enabled) {
    const r = randomValue(effects.colorBalance.min, effects.colorBalance.max);
    const g = randomValue(effects.colorBalance.min, effects.colorBalance.max);
    const b = randomValue(effects.colorBalance.min, effects.colorBalance.max);
    filters.push(`colorbalance=rs=${r.toFixed(2)}:gs=${g.toFixed(2)}:bs=${b.toFixed(2)}`);
  }
  
  // Speed
  if (effects.speed.enabled) {
    const value = randomValue(effects.speed.min, effects.speed.max);
    filters.push(`setpts=${(1 / value).toFixed(2)}*PTS`);
  }
  
  // Zoom
  if (effects.zoom.enabled) {
    const value = randomValue(effects.zoom.min, effects.zoom.max);
    filters.push(`zoompan=z=${value.toFixed(2)}:d=1:x=iw/2:y=ih/2`);
  }
  
  // Rotate
  if (effects.rotate.enabled) {
    const value = randomValue(effects.rotate.min, effects.rotate.max);
    filters.push(`rotate=${(value * Math.PI / 180).toFixed(4)}`);
  }
  
  // Flip Horizontal
  if (effects.flipHorizontal.enabled) {
    filters.push('hflip');
  }
  
  // Flip Vertical
  if (effects.flipVertical.enabled) {
    filters.push('vflip');
  }
  
  // Noise
  if (effects.noise.enabled) {
    const value = Math.round(randomValue(effects.noise.min, effects.noise.max));
    filters.push(`noise=alls=${value}:allf=t+u`);
  }
  
  // Blur
  if (effects.blur.enabled) {
    const value = Math.round(randomValue(effects.blur.min, effects.blur.max));
    filters.push(`boxblur=${value}:1`);
  }
  
  // Resolution
  if (effects.resolution.enabled) {
    const value = Math.round(randomValue(effects.resolution.min, effects.resolution.max));
    filters.push(`scale=w=${value}:h=-1`);
  }
  
  return filters;
}

export function buildAudioFilters(effects: EffectsConfig): string[] {
  const filters: string[] = [];
  
  // Audio Volume
  if (effects.audioVolume.enabled) {
    const value = randomValue(effects.audioVolume.min, effects.audioVolume.max);
    filters.push(`volume=${value.toFixed(2)}`);
  }
  
  // Audio Pitch Shift
  if (effects.audioPitchShift.enabled) {
    const value = randomValue(effects.audioPitchShift.min, effects.audioPitchShift.max);
    filters.push(`asetrate=44100*${value.toFixed(2)},atempo=${1/value.toFixed(2)}`);
  }
  
  return filters;
}

export function buildOverlayFilters(effects: EffectsConfig, resourcesPath: string): string[] {
  const filters: string[] = [];
  
  // Sticker
  if (effects.sticker.enabled && effects.sticker.stickerPath) {
    const x = Math.round(randomValue(effects.sticker.minX || 0, effects.sticker.maxX || 100));
    const y = Math.round(randomValue(effects.sticker.minY || 0, effects.sticker.maxY || 100));
    const size = randomValue(effects.sticker.minSize || 0.1, effects.sticker.maxSize || 0.3);
    filters.push(`movie=${effects.sticker.stickerPath}[st];[in][st]overlay=x=${x}:y=${y}:enable='between(t,0,9999)'[out]`);
  }
  
  // Start Image
  if (effects.startImage.enabled && effects.startImage.imagePath) {
    const duration = randomValue(effects.startImage.minDuration || 1, effects.startImage.maxDuration || 5);
    filters.push(`movie=${effects.startImage.imagePath},scale=1280:720,fade=t=in:st=0:d=1[out];[out][in]concat=n=2:v=1:a=0`);
  }
  
  // Transparent Square
  if (effects.transparentSquare.enabled) {
    const size = Math.round(randomValue(effects.transparentSquare.minSize || 50, effects.transparentSquare.maxSize || 200));
    const x = Math.round(randomValue(effects.transparentSquare.minX || 0, effects.transparentSquare.maxX || 100));
    const y = Math.round(randomValue(effects.transparentSquare.minY || 0, effects.transparentSquare.maxY || 100));
    filters.push(`drawbox=x=${x}:y=${y}:w=${size}:h=${size}:color=white@0.5:t=fill`);
  }
  
  return filters;
}

export function buildEncoderArgs(encoderMode: 'cpu' | 'gpu_nv' | 'gpu_amd'): string[] {
  const args: string[] = [];
  
  switch (encoderMode) {
    case 'gpu_nv':
      args.push('-c:v', 'h264_nvenc', '-preset', 'p5', '-tune', 'hq', '-rc', 'vbr_hq', '-cq', '19');
      break;
    case 'gpu_amd':
      args.push('-c:v', 'h264_amf', '-quality', 'quality', '-usage', 'ultra_quality');
      break;
    case 'cpu':
    default:
      args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p');
      break;
  }
  
  return args;
}

export function buildCommand(
  inputPath: string,
  outputPath: string,
  effects: EffectsConfig,
  encoderMode: 'cpu' | 'gpu_nv' | 'gpu_amd' = 'cpu',
  resourcesPath: string = ''
): string[] {
  const args: string[] = ['-y'];
  
  // Input
  args.push('-i', inputPath);
  
  // Build filter chains
  const videoFilters = buildVideoFilters(effects);
  const audioFilters = buildAudioFilters(effects);
  const overlayFilters = buildOverlayFilters(effects, resourcesPath);
  
  // Combine filters
  if (videoFilters.length > 0) {
    args.push('-vf', videoFilters.join(','));
  }
  
  if (audioFilters.length > 0) {
    args.push('-af', audioFilters.join(','));
  }
  
  // Encoder settings
  args.push(...buildEncoderArgs(encoderMode));
  
  // Audio codec
  args.push('-c:a', 'aac', '-b:a', '192k');
  
  // Output
  args.push(outputPath);
  
  return args;
}

export default {
  randomValue,
  buildVideoFilters,
  buildAudioFilters,
  buildOverlayFilters,
  buildEncoderArgs,
  buildCommand
};
