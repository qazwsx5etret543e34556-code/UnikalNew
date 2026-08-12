/**
 * FFmpeg Command Builder - Main Export
 * Builds complete FFmpeg commands for video uniqueization
 */

import type { Preset, VideoInfo } from '@video-uniqueizer/shared-types';
import { buildVideoFilters } from './video-filters.js';
import { buildAudioFilters } from './audio-filters.js';
import { buildOverlayFilters } from './overlay-filters.js';
import { buildEncoderArgs } from './encoders.js';

export interface BuildCommandOptions {
  inputPath: string;
  outputPath: string;
  preset: Preset;
  videoInfo?: VideoInfo;
  safeMode?: boolean;
}

export interface BuildCommandResult {
  args: string[];
  command: string;
  estimatedTime?: number;
  filters: string;
}

/**
 * Generate random value within range (CRITICAL: uses min/max, NOT .value)
 */
export function randomInRange(min: number, max: number): number {
  if (min === max) return min;
  return min + Math.random() * (max - min);
}

/**
 * Round to specific decimal places
 */
export function roundTo(num: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

/**
 * Escape path for FFmpeg (handle spaces and special chars)
 */
export function escapePath(path: string): string {
  // FFmpeg handles paths with spaces when properly quoted in spawn args
  return path.replace(/'/g, "'\\''");
}

/**
 * Build complete FFmpeg command for video uniqueization
 */
export function buildUniqueizeCommand(options: BuildCommandOptions): BuildCommandResult {
  const { inputPath, outputPath, preset, videoInfo, safeMode = false } = options;
  
  const args: string[] = [];
  
  // Input file
  args.push('-i', inputPath);
  
  // Build filter chain
  const filterParts: string[] = [];
  
  if (!safeMode) {
    // Video filters (brightness, contrast, zoom, flip, etc.)
    const videoFilters = buildVideoFilters(preset.effects, videoInfo);
    if (videoFilters) {
      filterParts.push(videoFilters);
    }
    
    // Overlay filters (stickers, transparent squares, etc.)
    const overlayFilters = buildOverlayFilters(preset.overlays, videoInfo);
    if (overlayFilters) {
      filterParts.push(overlayFilters);
    }
    
    // Audio filters (pitch shift, volume, etc.)
    const audioFilters = buildAudioFilters(preset.effects, preset.audioSettings);
    if (audioFilters) {
      filterParts.push(audioFilters);
    }
  }
  
  // Combine filters
  const filters = filterParts.length > 0 ? filterParts.join(';') : '';
  
  if (filters) {
    args.push('-vf', filters);
  }
  
  // Encoder settings
  const encoderArgs = buildEncoderArgs(
    preset.videoSettings,
    preset.audioSettings,
    safeMode
  );
  args.push(...encoderArgs);
  
  // Output file
  args.push(outputPath);
  
  // Build command string for logging
  const command = `ffmpeg ${args.map(a => a.includes(' ') ? `"${a}"` : a).join(' ')}`;
  
  return {
    args,
    command,
    filters,
  };
}

/**
 * Build safe profile command (fallback when main encode fails)
 * Uses only libx264 with basic filters
 */
export function buildSafeProfileCommand(inputPath: string, outputPath: string): BuildCommandResult {
  const args = [
    '-i', inputPath,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '23',
    '-profile:v', 'main',
    '-level', '4.0',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    outputPath,
  ];
  
  return {
    args,
    command: `ffmpeg ${args.join(' ')}`,
    filters: '',
  };
}

/**
 * Build metadata stripping command
 */
export function buildMetadataStripCommand(inputPath: string, outputPath: string): BuildCommandResult {
  const args = [
    '-i', inputPath,
    '-map_metadata', '-1',
    '-c:v', 'copy',
    '-c:a', 'copy',
    outputPath,
  ];
  
  return {
    args,
    command: `ffmpeg ${args.join(' ')}`,
    filters: '',
  };
}

export { buildVideoFilters } from './video-filters.js';
export { buildAudioFilters } from './audio-filters.js';
export { buildOverlayFilters } from './overlay-filters.js';
export { buildEncoderArgs } from './encoders.js';
