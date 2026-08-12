/**
 * Encoder Arguments Builder
 * Generates FFmpeg encoder settings based on preset configuration
 */

import type { VideoSettings, AudioSettings } from '@video-uniqueizer/shared-types';

export function buildEncoderArgs(
  videoSettings: VideoSettings,
  audioSettings: AudioSettings,
  safeMode: boolean = false
): string[] {
  const args: string[] = [];
  
  if (safeMode) {
    // Safe mode: use most compatible settings
    args.push(
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '23',
      '-profile:v', 'main',
      '-level', '4.0',
      '-pix_fmt', 'yuv420p'
    );
  } else {
    // Video codec
    args.push('-c:v', videoSettings.codec);
    
    // CRF (quality)
    if (videoSettings.codec.includes('nvenc') || videoSettings.codec.includes('amf') || videoSettings.codec.includes('qsv')) {
      // Hardware encoders use CQP instead of CRF
      const cqp = Math.round(mapCrfToCqp(videoSettings.crf));
      args.push('-cq', cqp.toString());
    } else {
      // Software encoders use CRF
      args.push('-crf', videoSettings.crf.toString());
    }
    
    // Preset
    args.push('-preset', videoSettings.preset);
    
    // Profile
    args.push('-profile:v', videoSettings.profile);
    
    // Level
    args.push('-level', videoSettings.level);
    
    // Pixel format for compatibility
    args.push('-pix_fmt', 'yuv420p');
    
    // Threads (0 = auto)
    if (videoSettings.threads > 0) {
      args.push('-threads', videoSettings.threads.toString());
    }
    
    // Rate control settings
    if (videoSettings.maxBitrate) {
      args.push('-maxrate', `${videoSettings.maxBitrate}k`);
    }
    if (videoSettings.bufferSize) {
      args.push('-bufsize', `${videoSettings.bufferSize}k`);
    }
    
    // GOP size (keyframe interval)
    if (videoSettings.gopSize) {
      args.push('-g', videoSettings.gopSize.toString());
    }
    
    // B-frames
    if (videoSettings.bFrames !== undefined) {
      args.push('-bf', videoSettings.bFrames.toString());
    }
    
    // Reference frames
    if (videoSettings.refFrames) {
      args.push('-refs', videoSettings.refFrames.toString());
    }
  }
  
  // Audio settings
  args.push('-c:a', audioSettings.codec);
  args.push('-b:a', `${audioSettings.bitrate}k`);
  
  if (audioSettings.sampleRate > 0) {
    args.push('-ar', audioSettings.sampleRate.toString());
  }
  
  if (audioSettings.channels > 0) {
    args.push('-ac', audioSettings.channels.toString());
  }
  
  // Fast start for web playback
  args.push('-movflags', '+faststart');
  
  // Overwrite output without asking
  args.push('-y');
  
  return args;
}

/**
 * Map CRF values to CQP for hardware encoders
 * CRF 18-28 maps roughly to CQP 15-28
 */
function mapCrfToCqp(crf: number): number {
  // Linear mapping with some adjustment
  return Math.round(crf + 3);
}

/**
 * Get recommended CRF range for a codec
 */
export function getRecommendedCrfRange(codec: string): { min: number; max: number; default: number } {
  if (codec.includes('nvenc') || codec.includes('amf') || codec.includes('qsv')) {
    // Hardware encoders
    return { min: 15, max: 35, default: 23 };
  } else if (codec === 'libx265') {
    // HEVC can use lower CRF for same quality
    return { min: 20, max: 32, default: 28 };
  } else {
    // Standard H.264
    return { min: 18, max: 28, default: 23 };
  }
}

/**
 * Get encoding speed presets in order
 */
export const ENCODING_SPEED_PRESETS = [
  'ultrafast',
  'superfast',
  'veryfast',
  'faster',
  'fast',
  'medium',
  'slow',
  'slower',
  'veryslow',
] as const;

/**
 * Get preset index (lower = faster, higher = slower/better quality)
 */
export function getPresetIndex(preset: string): number {
  return ENCODING_SPEED_PRESETS.indexOf(preset as typeof ENCODING_SPEED_PRESETS[number]);
}
