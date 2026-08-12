import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { settingsStore } from '../store/settings.store.js';
import type { AppSettings } from '@video-uniqueizer/shared-types';

export function registerSettingsHandlers(): void {
  // Get all settings
  ipcMain.handle('settings:get-all', async (): Promise<AppSettings> => {
    return settingsStore.getAll();
  });

  // Get specific setting
  ipcMain.handle('settings:get', async (_event: IpcMainInvokeEvent, key: string): Promise<any> => {
    return settingsStore.get(key);
  });

  // Update setting
  ipcMain.handle(
    'settings:set',
    async (_event: IpcMainInvokeEvent, key: string, value: any): Promise<void> => {
      settingsStore.set(key, value);
    }
  );

  // Update multiple settings
  ipcMain.handle(
    'settings:update',
    async (_event: IpcMainInvokeEvent, updates: Partial<AppSettings>): Promise<void> => {
      settingsStore.update(updates);
    }
  );

  // Reset to defaults
  ipcMain.handle('settings:reset', async (): Promise<AppSettings> => {
    return settingsStore.reset();
  });

  // Get language
  ipcMain.handle('settings:get-language', async (): Promise<string> => {
    return settingsStore.get('language');
  });

  // Set language
  ipcMain.handle('settings:set-language', async (_event: IpcMainInvokeEvent, lang: string): Promise<void> => {
    settingsStore.set('language', lang);
  });

  // Get encoder mode
  ipcMain.handle('settings:get-encoder-mode', async (): Promise<string> => {
    return settingsStore.get('encoderMode');
  });

  // Set encoder mode
  ipcMain.handle('settings:set-encoder-mode', async (_event: IpcMainInvokeEvent, mode: string): Promise<void> => {
    settingsStore.set('encoderMode', mode);
  });

  // Get output folder
  ipcMain.handle('settings:get-output-folder', async (): Promise<string> => {
    return settingsStore.get('outputFolder');
  });

  // Set output folder
  ipcMain.handle('settings:set-output-folder', async (_event: IpcMainInvokeEvent, folder: string): Promise<void> => {
    settingsStore.set('outputFolder', folder);
  });
}
