import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '@shared/api';
import { SettingsStore } from '../store/settings.store.js';
import { info } from '../logger.js';

export function handleSettingsIpc(): void {
  const store = SettingsStore.getInstance();
  
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, async () => {
    try {
      return store.getSettings();
    } catch (e) {
      console.error('Failed to get settings', e);
      return store.getDefaultSettings();
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE, async (_event, settings) => {
    try {
      info('Settings updated', { keys: Object.keys(settings) });
      return store.updateSettings(settings);
    } catch (e) {
      console.error('Failed to update settings', e);
      return store.getSettings();
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.SETTINGS_RESET, async () => {
    try {
      info('Settings reset to defaults');
      return store.resetSettings();
    } catch (e) {
      console.error('Failed to reset settings', e);
      return store.getDefaultSettings();
    }
  });
}
