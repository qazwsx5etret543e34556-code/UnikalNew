/**
 * Preset System Types
 */

import { EffectConfig, OverlayConfig } from './effects';
import { EncoderMode } from './queue';

export interface Preset {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  isDefault: boolean;
  videoSettings: VideoSettings;
  audioSettings: AudioSettings;
  effects: EffectConfig;
  overlays?: OverlayConfig;
}

export interface VideoSettings {
  codec: VideoCodec;
  crf: number;
  preset: EncodingPreset;
  profile: CodecProfile;
  level: string;
  maxBitrate?: number;
  minBitrate?: number;
  bufferSize?: number;
  gopSize?: number;
  bFrames?: number;
  refFrames?: number;
  threads: number; // 0 = auto
}

export interface AudioSettings {
  codec: AudioCodec;
  bitrate: number;
  sampleRate: number;
  channels: number; // 0 = same as source
  volume: number; // 1.0 = 100%
}

export type VideoCodec = 'libx264' | 'libx265' | 'h264_nvenc' | 'hevc_nvenc' | 'h264_amf' | 'hevc_amf' | 'h264_qsv' | 'hevc_qsv';
export type AudioCodec = 'aac' | 'mp3' | 'opus' | 'vorbis' | 'flac';
export type EncodingPreset = 'ultrafast' | 'superfast' | 'veryfast' | 'faster' | 'fast' | 'medium' | 'slow' | 'slower' | 'veryslow';
export type CodecProfile = 'baseline' | 'main' | 'high' | 'high10' | 'high422' | 'high444';

export const VIDEO_CODECS: VideoCodec[] = ['libx264', 'libx265', 'h264_nvenc', 'hevc_nvenc', 'h264_amf', 'hevc_amf', 'h264_qsv', 'hevc_qsv'];
export const AUDIO_CODECS: AudioCodec[] = ['aac', 'mp3', 'opus', 'vorbis', 'flac'];
export const ENCODING_PRESETS: EncodingPreset[] = ['ultrafast', 'superfast', 'veryfast', 'faster', 'fast', 'medium', 'slow', 'slower', 'veryslow'];
export const CODEC_PROFILES: CodecProfile[] = ['baseline', 'main', 'high', 'high10', 'high422', 'high444'];

export const DEFAULT_VIDEO_SETTINGS: VideoSettings = {
  codec: 'libx264',
  crf: 23,
  preset: 'medium',
  profile: 'high',
  level: '4.0',
  threads: 0,
};

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  codec: 'aac',
  bitrate: 192,
  sampleRate: 48000,
  channels: 0,
  volume: 1.0,
};

export const createDefaultPreset = (name: string = 'Default'): Preset => ({
  id: crypto.randomUUID(),
  name,
  description: 'Default preset with balanced settings',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  isDefault: name === 'Default',
  videoSettings: { ...DEFAULT_VIDEO_SETTINGS },
  audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
  effects: {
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
  },
});

export const PRESET_TEMPLATES: Omit<Preset, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Social Media',
    description: 'Optimized for Instagram, TikTok, YouTube Shorts',
    isDefault: false,
    videoSettings: {
      codec: 'libx264',
      crf: 20,
      preset: 'medium',
      profile: 'high',
      level: '4.0',
      threads: 0,
    },
    audioSettings: {
      codec: 'aac',
      bitrate: 256,
      sampleRate: 48000,
      channels: 2,
      volume: 1.0,
    },
    effects: {
      brightness: { enabled: true, min: -15, max: 15 },
      contrast: { enabled: true, min: -10, max: 10 },
      sharpness: { enabled: true, min: 1, max: 3 },
      saturation: { enabled: true, min: 10, max: 25 },
      hue: { enabled: false, min: -180, max: 180 },
      colorBalance: { enabled: true, min: -5, max: 5 },
      speed: { enabled: false, min: 0.9, max: 1.1 },
      resolution: { enabled: true, min: 0.75, max: 1.0 },
      zoom: { enabled: true, min: 1.05, max: 1.2 },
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
      audioVolume: { enabled: true, min: 1.0, max: 1.3 },
    },
  },
  {
    name: 'Maximum Uniqueness',
    description: 'Aggressive uniqueization for copyright bypass',
    isDefault: false,
    videoSettings: {
      codec: 'libx264',
      crf: 22,
      preset: 'slow',
      profile: 'high',
      level: '4.1',
      threads: 0,
    },
    audioSettings: {
      codec: 'aac',
      bitrate: 192,
      sampleRate: 44100,
      channels: 0,
      volume: 1.0,
    },
    effects: {
      brightness: { enabled: true, min: -30, max: 30 },
      contrast: { enabled: true, min: -25, max: 25 },
      sharpness: { enabled: true, min: 2, max: 5 },
      saturation: { enabled: true, min: -40, max: 40 },
      hue: { enabled: true, min: -30, max: 30 },
      colorBalance: { enabled: true, min: -15, max: 15 },
      speed: { enabled: true, min: 0.95, max: 1.05 },
      resolution: { enabled: true, min: 0.7, max: 0.95 },
      zoom: { enabled: true, min: 1.1, max: 1.25 },
      rotate: { enabled: true, min: 0, max: 2 },
      flipHorizontal: { enabled: true, min: 0, max: 1 },
      flipVertical: { enabled: true, min: 0, max: 1 },
      noise: { enabled: true, min: 5, max: 20 },
      blur: { enabled: true, min: 0.5, max: 2 },
      sticker: { enabled: false, min: 0, max: 1 },
      backgroundAudio: { enabled: false, min: 0, max: 1 },
      startImage: { enabled: false, min: 0, max: 1 },
      baitVideo: { enabled: false, min: 0, max: 1 },
      transparentSquare: { enabled: true, min: 0, max: 1 },
      backgroundReplace: { enabled: false, min: 0, max: 1 },
      multiplier: { enabled: false, min: 1, max: 1 },
      metadataClean: { enabled: true, min: 1, max: 1 },
      audioPitchShift: { enabled: true, min: -6, max: 6 },
      audioVolume: { enabled: true, min: 0.9, max: 1.1 },
    },
  },
  {
    name: 'Quality Preserve',
    description: 'Minimal quality loss while still uniqueizing',
    isDefault: false,
    videoSettings: {
      codec: 'libx264',
      crf: 18,
      preset: 'slow',
      profile: 'high',
      level: '4.2',
      threads: 0,
    },
    audioSettings: {
      codec: 'aac',
      bitrate: 320,
      sampleRate: 48000,
      channels: 0,
      volume: 1.0,
    },
    effects: {
      brightness: { enabled: true, min: -10, max: 10 },
      contrast: { enabled: true, min: -10, max: 10 },
      sharpness: { enabled: true, min: 0, max: 2 },
      saturation: { enabled: true, min: -15, max: 15 },
      hue: { enabled: false, min: -180, max: 180 },
      colorBalance: { enabled: true, min: -5, max: 5 },
      speed: { enabled: false, min: 0.9, max: 1.1 },
      resolution: { enabled: false, min: 0.7, max: 1.0 },
      zoom: { enabled: true, min: 1.0, max: 1.08 },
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
      audioVolume: { enabled: true, min: 0.95, max: 1.05 },
    },
  },
];
