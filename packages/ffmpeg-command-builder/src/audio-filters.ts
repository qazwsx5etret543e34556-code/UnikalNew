/**
 * Audio Filters Builder
 * Generates FFmpeg audio filter chains for uniqueization
 */

import type { EffectConfig, AudioSettings } from '@video-uniqueizer/shared-types';
import { randomInRange, roundTo } from './index.js';

export function buildAudioFilters(effects: EffectConfig, audioSettings: AudioSettings): string {
  const filters: string[] = [];
  
  // 1. Audio Volume
  if (effects.audioVolume.enabled) {
    const volume = roundTo(randomInRange(effects.audioVolume.min, effects.audioVolume.max), 2);
    if (volume !== 1.0) {
      filters.push(`volume=${volume}`);
    }
  }
  
  // 2. Audio Pitch Shift (asetrate + atempo trick)
  if (effects.audioPitchShift.enabled) {
    const semitones = Math.round(randomInRange(effects.audioPitchShift.min, effects.audioPitchShift.max));
    if (semitones !== 0) {
      // Calculate pitch factor: 2^(semitones/12)
      const pitchFactor = Math.pow(2, semitones / 12);
      const roundedFactor = roundTo(pitchFactor, 4);
      
      // Use rubberband or bs2b for pitch shift, fallback to asetrate+atempo
      filters.push(`rubberband=pitch=${roundedFactor}`);
    }
  }
  
  // Combine all filters
  return filters.join(',');
}

/**
 * Build audio encoder arguments
 */
export function buildAudioEncoderArgs(settings: AudioSettings): string[] {
  const args: string[] = [];
  
  // Audio codec
  args.push('-c:a', settings.codec);
  
  // Bitrate
  args.push('-b:a', `${settings.bitrate}k`);
  
  // Sample rate
  if (settings.sampleRate > 0) {
    args.push('-ar', settings.sampleRate.toString());
  }
  
  // Channels
  if (settings.channels > 0) {
    args.push('-ac', settings.channels.toString());
  }
  
  return args;
}
