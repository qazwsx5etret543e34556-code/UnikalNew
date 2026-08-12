import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '@shared/api';
import { PresetsStore } from '../store/presets.store.js';
import { info, error } from '../logger.js';

export function handlePresetsIpc(): void {
  const store = PresetsStore.getInstance();
  
  ipcMain.handle(IPC_CHANNELS.PRESETS_GET_ALL, async () => {
    try {
      return store.getAllPresets();
    } catch (e) {
      error('Failed to get presets', e);
      return [];
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.PRESETS_GET, async (_event, id: string) => {
    try {
      return store.getPreset(id);
    } catch (e) {
      error('Failed to get preset', e);
      return undefined;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.PRESETS_CREATE, async (_event, preset) => {
    try {
      info('Creating new preset', { name: preset.name });
      return store.createPreset(preset);
    } catch (e) {
      error('Failed to create preset', e);
      throw e;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.PRESETS_UPDATE, async (_event, id: string, updates) => {
    try {
      info('Updating preset', { id });
      return store.updatePreset(id, updates);
    } catch (e) {
      error('Failed to update preset', e);
      return undefined;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.PRESETS_DELETE, async (_event, id: string) => {
    try {
      info('Deleting preset', { id });
      return store.deletePreset(id);
    } catch (e) {
      error('Failed to delete preset', e);
      return false;
    }
  });
}
