import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@shared/api';

// Types for exposed API
export interface ElectronAPI {
  // Queue
  queueGetAll: () => Promise<any[]>;
  queueAdd: (item: any) => Promise<any>;
  queueRemove: (id: string) => Promise<boolean>;
  queueStart: (id: string) => Promise<boolean>;
  queuePause: (id: string) => Promise<boolean>;
  queueCancel: (id: string) => Promise<boolean>;
  queueRetry: (id: string) => Promise<boolean>;
  queueClearCompleted: () => Promise<number>;
  queueGetStats: () => Promise<any>;
  
  // Presets
  presetsGetAll: () => Promise<any[]>;
  presetsGet: (id: string) => Promise<any>;
  presetsCreate: (preset: any) => Promise<any>;
  presetsUpdate: (id: string, preset: any) => Promise<any>;
  presetsDelete: (id: string) => Promise<boolean>;
  
  // Settings
  settingsGet: () => Promise<any>;
  settingsUpdate: (settings: any) => Promise<any>;
  settingsReset: () => Promise<any>;
  
  // Files
  filesSelect: (options?: { multiple?: boolean; filters?: string[] }) => Promise<string[] | null>;
  filesSelectFolder: () => Promise<string | null>;
  filesAnalyze: (path: string) => Promise<any>;
  filesExists: (path: string) => Promise<boolean>;
  filesDelete: (path: string) => Promise<boolean>;
  filesGetFreeSpace: (path: string) => Promise<number>;
  
  // License
  licenseGetStatus: () => Promise<any>;
  licenseActivate: (token: string) => Promise<{ success: boolean; error?: string }>;
  licenseDeactivate: () => Promise<boolean>;
  licenseValidateToken: (token: string) => Promise<{ valid: boolean; error?: string }>;
  
  // System
  systemGetVersion: () => Promise<string>;
  systemGetPlatform: () => Promise<string>;
  systemOpenPath: (path: string) => Promise<boolean>;
  systemShowItemInFolder: (path: string) => Promise<boolean>;
  
  // Logs
  logsGet: (limit?: number) => Promise<string[]>;
  logsClear: () => Promise<boolean>;
  logsExport: (path: string) => Promise<boolean>;
  
  // Event listeners
  onQueueProgress: (callback: (data: any) => void) => () => void;
  onQueueStatusChanged: (callback: (data: any) => void) => () => void;
}

const electronAPI: ElectronAPI = {
  // Queue
  queueGetAll: () => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_GET_ALL),
  queueAdd: (item) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_ADD, item),
  queueRemove: (id) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_REMOVE, id),
  queueStart: (id) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_START, id),
  queuePause: (id) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_PAUSE, id),
  queueCancel: (id) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_CANCEL, id),
  queueRetry: (id) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_RETRY, id),
  queueClearCompleted: () => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_CLEAR_COMPLETED),
  queueGetStats: () => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_GET_STATS),
  
  // Presets
  presetsGetAll: () => ipcRenderer.invoke(IPC_CHANNELS.PRESETS_GET_ALL),
  presetsGet: (id) => ipcRenderer.invoke(IPC_CHANNELS.PRESETS_GET, id),
  presetsCreate: (preset) => ipcRenderer.invoke(IPC_CHANNELS.PRESETS_CREATE, preset),
  presetsUpdate: (id, preset) => ipcRenderer.invoke(IPC_CHANNELS.PRESETS_UPDATE, id, preset),
  presetsDelete: (id) => ipcRenderer.invoke(IPC_CHANNELS.PRESETS_DELETE, id),
  
  // Settings
  settingsGet: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
  settingsUpdate: (settings) => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE, settings),
  settingsReset: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_RESET),
  
  // Files
  filesSelect: (options) => ipcRenderer.invoke(IPC_CHANNELS.FILES_SELECT, options),
  filesSelectFolder: () => ipcRenderer.invoke(IPC_CHANNELS.FILES_SELECT_FOLDER),
  filesAnalyze: (path) => ipcRenderer.invoke(IPC_CHANNELS.FILES_ANALYZE, path),
  filesExists: (path) => ipcRenderer.invoke(IPC_CHANNELS.FILES_EXISTS, path),
  filesDelete: (path) => ipcRenderer.invoke(IPC_CHANNELS.FILES_DELETE, path),
  filesGetFreeSpace: (path) => ipcRenderer.invoke(IPC_CHANNELS.FILES_GET_FREE_SPACE, path),
  
  // License
  licenseGetStatus: () => ipcRenderer.invoke(IPC_CHANNELS.LICENSE_GET_STATUS),
  licenseActivate: (token) => ipcRenderer.invoke(IPC_CHANNELS.LICENSE_ACTIVATE, token),
  licenseDeactivate: () => ipcRenderer.invoke(IPC_CHANNELS.LICENSE_DEACTIVATE),
  licenseValidateToken: (token) => ipcRenderer.invoke(IPC_CHANNELS.LICENSE_VALIDATE_TOKEN, token),
  
  // System
  systemGetVersion: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_VERSION),
  systemGetPlatform: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_PLATFORM),
  systemOpenPath: (path) => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_OPEN_PATH, path),
  systemShowItemInFolder: (path) => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_SHOW_ITEM_IN_FOLDER, path),
  
  // Logs
  logsGet: (limit) => ipcRenderer.invoke(IPC_CHANNELS.LOGS_GET, limit),
  logsClear: () => ipcRenderer.invoke(IPC_CHANNELS.LOGS_CLEAR),
  logsExport: (path) => ipcRenderer.invoke(IPC_CHANNELS.LOGS_EXPORT, path),
  
  // Event listeners
  onQueueProgress: (callback) => {
    const listener = (_event: any, data: any) => callback(data);
    ipcRenderer.on('queue-progress', listener);
    return () => ipcRenderer.removeListener('queue-progress', listener);
  },
  onQueueStatusChanged: (callback) => {
    const listener = (_event: any, data: any) => callback(data);
    ipcRenderer.on('queue-status-changed', listener);
    return () => ipcRenderer.removeListener('queue-status-changed', listener);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
