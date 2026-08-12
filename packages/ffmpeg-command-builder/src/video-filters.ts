/**
 * Video Filters Builder
 * Generates FFmpeg video filter chains for uniqueization
 */

import type { EffectConfig, VideoInfo } from '@video-uniqueizer/shared-types';
import { randomInRange, roundTo } from './index.js';

export function buildVideoFilters(effects: EffectConfig, videoInfo?: VideoInfo): string {
  const filters: string[] = [];
  
  // 1. Brightness (eq filter)
  if (effects.brightness.enabled) {
    const value = roundTo(randomInRange(effects.brightness.min, effects.brightness.max), 2);
    filters.push(`eq=brightness=${value / 100}`);
  }
  
  // 2. Contrast (eq filter - combine with brightness)
  if (effects.contrast.enabled) {
    const value = roundTo(randomInRange(effects.contrast.min, effects.contrast.max), 2);
    if (filters.length > 0 && filters[filters.length - 1].startsWith('eq=')) {
      filters[filters.length - 1] += `:contrast=${value / 100 + 1}`;
    } else {
      filters.push(`eq=contrast=${value / 100 + 1}`);
    }
  }
  
  // 3. Saturation (eq filter - combine)
  if (effects.saturation.enabled) {
    const value = roundTo(randomInRange(effects.saturation.min, effects.saturation.max), 2);
    if (filters.length > 0 && filters[filters.length - 1].startsWith('eq=')) {
      filters[filters.length - 1] += `:saturation=${value / 100 + 1}`;
    } else {
      filters.push(`eq=saturation=${value / 100 + 1}`);
    }
  }
  
  // 4. Hue (eq filter - combine)
  if (effects.hue.enabled) {
    const value = roundTo(randomInRange(effects.hue.min, effects.hue.max), 0);
    if (filters.length > 0 && filters[filters.length - 1].startsWith('eq=')) {
      filters[filters.length - 1] += `:hue=${value}`;
    } else {
      filters.push(`eq=hue=${value}`);
    }
  }
  
  // 5. Color Balance (colorbalance or eq with gamma)
  if (effects.colorBalance.enabled) {
    const value = roundTo(randomInRange(effects.colorBalance.min, effects.colorBalance.max), 2);
    filters.push(`colorbalance=rs=${value / 100}:gs=${value / 100}:bs=${value / 100}`);
  }
  
  // 6. Sharpness (unsharp filter)
  if (effects.sharpness.enabled) {
    const value = roundTo(randomInRange(effects.sharpness.min, effects.sharpness.max), 1);
    if (value > 0) {
      filters.push(`unsharp=luma_msize_x=3:luma_msize_y=3:luma_amount=${value}`);
    }
  }
  
  // 7. Zoom (scale + crop)
  if (effects.zoom.enabled && videoInfo) {
    const zoomFactor = roundTo(randomInRange(effects.zoom.min, effects.zoom.max), 3);
    if (zoomFactor > 1.0) {
      const newWidth = Math.round(videoInfo.width * zoomFactor);
      const newHeight = Math.round(videoInfo.height * zoomFactor);
      const offsetX = Math.round((newWidth - videoInfo.width) / 2);
      const offsetY = Math.round((newHeight - videoInfo.height) / 2);
      filters.push(`scale=${newWidth}:${newHeight},crop=${videoInfo.width}:${videoInfo.height}:${offsetX}:${offsetY}`);
    }
  }
  
  // 8. Flip Horizontal
  if (effects.flipHorizontal.enabled) {
    const shouldFlip = Math.random() > 0.5;
    if (shouldFlip) {
      filters.push('hflip');
    }
  }
  
  // 9. Flip Vertical
  if (effects.flipVertical.enabled) {
    const shouldFlip = Math.random() > 0.5;
    if (shouldFlip) {
      filters.push('vflip');
    }
  }
  
  // 10. Rotate
  if (effects.rotate.enabled) {
    const angle = Math.round(randomInRange(effects.rotate.min, effects.rotate.max));
    if (angle !== 0) {
      const radians = (angle * Math.PI) / 180;
      filters.push(`rotate=${radians}:ow=hypot(iw,ih):oh=ow:crop=0`);
    }
  }
  
  // 11. Noise
  if (effects.noise.enabled) {
    const intensity = Math.round(randomInRange(effects.noise.min, effects.noise.max));
    if (intensity > 0) {
      filters.push(`noise=alls=${intensity}:allf=t+u`);
    }
  }
  
  // 12. Blur
  if (effects.blur.enabled) {
    const amount = roundTo(randomInRange(effects.blur.min, effects.blur.max), 1);
    if (amount > 0) {
      filters.push(`boxblur=${amount}:1`);
    }
  }
  
  // 13. Speed (setpts filter)
  if (effects.speed.enabled) {
    const speed = roundTo(randomInRange(effects.speed.min, effects.speed.max), 3);
    if (speed !== 1.0) {
      filters.push(`setpts=${1 / speed}*PTS`);
    }
  }
  
  // 14. Resolution scaling
  if (effects.resolution.enabled && videoInfo) {
    const scale = roundTo(randomInRange(effects.resolution.min, effects.resolution.max), 2);
    if (scale < 1.0) {
      const newWidth = Math.round(videoInfo.width * scale);
      const newHeight = Math.round(videoInfo.height * scale);
      // Ensure even dimensions for better codec compatibility
      filters.push(`scale=${newWidth - (newWidth % 2)}:${newHeight - (newHeight % 2)}`);
    }
  }
  
  // Combine all filters
  return filters.join(',');
}
