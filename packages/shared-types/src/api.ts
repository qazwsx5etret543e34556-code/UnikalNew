/**
 * IPC API Types for Renderer-Main Communication
 */

import { Preset } from './preset';
import { QueueItem, QueueStats, QueueProgress, EncoderMode } from './queue';
import { LicenseStatus, LicenseToken } from './license';
import { EffectConfig } from './effects';

// Settings
export interface AppSettings {
  language: 'en' | 'ru';
  theme: 'light' | 'dark' | 'system';
  outputDirectory: string;
  tempDirectory: string;
  maxConcurrentEncodes: number;
  encoderMode: EncoderMode;
  defaultPresetId?: string;
  autoStartQueue: boolean;
  minimizeToTray: boolean;
  closeToTray: boolean;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  ffmpegPath?: string;
  ffprobePath?: string;
}

// File operations
export interface FileInfo {
  path: string;
  name: string;
  size: number;
  duration?: number;
  width?: number;
  height?: number;
  codec?: string;
  fps?: number;
  hasAudio?: boolean;
}

export interface VideoInfo extends FileInfo {
  duration: number;
  width: number;
  height: number;
  codec: string;
  fps: number;
  hasAudio: boolean;
  audioCodec?: string;
  bitrate?: number;
}

// IPC Request/Response Types
export interface IpcRequest<T = unknown> {
  channel: string;
  payload?: T;
}

export interface IpcResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// IPC Channels
export const IPC_CHANNELS = {
  // Queue
  QUEUE_GET_ALL: 'queue:get-all',
  QUEUE_ADD: 'queue:add',
  QUEUE_REMOVE: 'queue:remove',
  QUEUE_START: 'queue:start',
  QUEUE_PAUSE: 'queue:pause',
  QUEUE_CANCEL: 'queue:cancel',
  QUEUE_RETRY: 'queue:retry',
  QUEUE_CLEAR_COMPLETED: 'queue:clear-completed',
  QUEUE_GET_STATS: 'queue:get-stats',
  QUEUE_PROGRESS: 'queue:progress',
  
  // Presets
  PRESETS_GET_ALL: 'presets:get-all',
  PRESETS_GET: 'presets:get',
  PRESETS_CREATE: 'presets:create',
  PRESETS_UPDATE: 'presets:update',
  PRESETS_DELETE: 'presets:delete',
  PRESETS_IMPORT: 'presets:import',
  PRESETS_EXPORT: 'presets:export',
  
  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_RESET: 'settings:reset',
  
  // Files
  FILES_SELECT: 'files:select',
  FILES_SELECT_FOLDER: 'files:select-folder',
  FILES_ANALYZE: 'files:analyze',
  FILES_EXISTS: 'files:exists',
  FILES_DELETE: 'files:delete',
  FILES_GET_FREE_SPACE: 'files:get-free-space',
  
  // License
  LICENSE_GET_STATUS: 'license:get-status',
  LICENSE_ACTIVATE: 'license:activate',
  LICENSE_DEACTIVATE: 'license:deactivate',
  LICENSE_VALIDATE_TOKEN: 'license:validate-token',
  
  // System
  SYSTEM_GET_VERSION: 'system:get-version',
  SYSTEM_GET_PLATFORM: 'system:get-platform',
  SYSTEM_OPEN_PATH: 'system:open-path',
  SYSTEM_SHOW_ITEM_IN_FOLDER: 'system:show-item-in-folder',
  
  // Logs
  LOGS_GET: 'logs:get',
  LOGS_CLEAR: 'logs:clear',
  LOGS_EXPORT: 'logs:export',
} as const;

// Type-safe IPC handlers
export type IpcHandlers = {
  [IPC_CHANNELS.QUEUE_GET_ALL]: () => QueueItem[];
  [IPC_CHANNELS.QUEUE_ADD]: (item: Omit<QueueItem, 'id' | 'status' | 'progress' | 'createdAt'>) => QueueItem;
  [IPC_CHANNELS.QUEUE_REMOVE]: (id: string) => boolean;
  [IPC_CHANNELS.QUEUE_START]: (id: string) => boolean;
  [IPC_CHANNELS.QUEUE_PAUSE]: (id: string) => boolean;
  [IPC_CHANNELS.QUEUE_CANCEL]: (id: string) => boolean;
  [IPC_CHANNELS.QUEUE_RETRY]: (id: string) => boolean;
  [IPC_CHANNELS.QUEUE_CLEAR_COMPLETED]: () => number;
  [IPC_CHANNELS.QUEUE_GET_STATS]: () => QueueStats;
  
  [IPC_CHANNELS.PRESETS_GET_ALL]: () => Preset[];
  [IPC_CHANNELS.PRESETS_GET]: (id: string) => Preset | undefined;
  [IPC_CHANNELS.PRESETS_CREATE]: (preset: Omit<Preset, 'id' | 'createdAt' | 'updatedAt'>) => Preset;
  [IPC_CHANNELS.PRESETS_UPDATE]: (id: string, preset: Partial<Preset>) => Preset | undefined;
  [IPC_CHANNELS.PRESETS_DELETE]: (id: string) => boolean;
  
  [IPC_CHANNELS.SETTINGS_GET]: () => AppSettings;
  [IPC_CHANNELS.SETTINGS_UPDATE]: (settings: Partial<AppSettings>) => AppSettings;
  [IPC_CHANNELS.SETTINGS_RESET]: () => AppSettings;
  
  [IPC_CHANNELS.FILES_SELECT]: (options?: { multiple?: boolean; filters?: string[] }) => string[] | null;
  [IPC_CHANNELS.FILES_SELECT_FOLDER]: () => string | null;
  [IPC_CHANNELS.FILES_ANALYZE]: (path: string) => VideoInfo | null;
  [IPC_CHANNELS.FILES_EXISTS]: (path: string) => boolean;
  [IPC_CHANNELS.FILES_DELETE]: (path: string) => boolean;
  [IPC_CHANNELS.FILES_GET_FREE_SPACE]: (path: string) => number;
  
  [IPC_CHANNELS.LICENSE_GET_STATUS]: () => LicenseStatus;
  [IPC_CHANNELS.LICENSE_ACTIVATE]: (token: string) => { success: boolean; error?: string };
  [IPC_CHANNELS.LICENSE_DEACTIVATE]: () => boolean;
  [IPC_CHANNELS.LICENSE_VALIDATE_TOKEN]: (token: string) => { valid: boolean; error?: string };
  
  [IPC_CHANNELS.SYSTEM_GET_VERSION]: () => string;
  [IPC_CHANNELS.SYSTEM_GET_PLATFORM]: () => NodeJS.Platform;
  [IPC_CHANNELS.SYSTEM_OPEN_PATH]: (path: string) => boolean;
  [IPC_CHANNELS.SYSTEM_SHOW_ITEM_IN_FOLDER]: (path: string) => boolean;
  
  [IPC_CHANNELS.LOGS_GET]: (limit?: number) => string[];
  [IPC_CHANNELS.LOGS_CLEAR]: () => boolean;
  [IPC_CHANNELS.LOGS_EXPORT]: (path: string) => boolean;
};
