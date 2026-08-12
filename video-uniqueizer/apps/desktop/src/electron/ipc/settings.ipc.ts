import { ipcMain } from 'electron';
import { settingsStore } from '../store/settings.store.js';
import type { AppSettings } from '@video-uniqueizer/shared-types';
import { logger } from '../logger.js';

export function registerSettingsIPC(): void {
  ipcMain.handle('settings:load', async () => {
    try {
      return await settingsStore.loadSettings();
    } catch (error) {
      logger.error('IPC settings:load error:', error);
      throw error;
    }
  });

  ipcMain.handle('settings:get', async () => {
    try {
      return settingsStore.getSettings();
    } catch (error) {
      logger.error('IPC settings:get error:', error);
      throw error;
    }
  });

  ipcMain.handle('settings:save', async (_event, settings: Partial<AppSettings>) => {
    try {
      return await settingsStore.saveSettings(settings);
    } catch (error) {
      logger.error('IPC settings:save error:', error);
      throw error;
    }
  });

  ipcMain.handle('settings:reset', async () => {
    try {
      return await settingsStore.resetSettings();
    } catch (error) {
      logger.error('IPC settings:reset error:', error);
      throw error;
    }
  });
}
