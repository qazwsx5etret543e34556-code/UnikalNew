import { ipcMain } from 'electron';
import { presetsStore } from '../store/presets.store.js';
import type { Preset } from '@video-uniqueizer/shared-types';
import { logger } from '../logger.js';

export function registerPresetsIPC(): void {
  ipcMain.handle('presets:load', async () => {
    try {
      await presetsStore.loadPresets();
      return presetsStore.getAllPresets();
    } catch (error) {
      logger.error('IPC presets:load error:', error);
      return [];
    }
  });

  ipcMain.handle('presets:get-all', async () => {
    try {
      return presetsStore.getAllPresets();
    } catch (error) {
      logger.error('IPC presets:get-all error:', error);
      return [];
    }
  });

  ipcMain.handle('presets:get', async (_event, id: string) => {
    try {
      const preset = presetsStore.getPreset(id);
      return preset || null;
    } catch (error) {
      logger.error('IPC presets:get error:', error);
      return null;
    }
  });

  ipcMain.handle('presets:save', async (_event, preset: Preset) => {
    try {
      await presetsStore.savePreset(preset);
      return { success: true };
    } catch (error) {
      logger.error('IPC presets:save error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Save failed' };
    }
  });

  ipcMain.handle('presets:update', async (_event, id: string, updates: Partial<Preset>) => {
    try {
      const updated = await presetsStore.updatePreset(id, updates);
      return { success: !!updated, preset: updated };
    } catch (error) {
      logger.error('IPC presets:update error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Update failed' };
    }
  });

  ipcMain.handle('presets:delete', async (_event, id: string) => {
    try {
      const deleted = await presetsStore.deletePreset(id);
      return { success: deleted };
    } catch (error) {
      logger.error('IPC presets:delete error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Delete failed' };
    }
  });

  ipcMain.handle('presets:duplicate', async (_event, id: string) => {
    try {
      const preset = presetsStore.getPreset(id);
      if (!preset) {
        return { success: false, error: 'Preset not found' };
      }

      const newPreset: Preset = {
        ...preset,
        id: `preset-${Date.now()}`,
        name: `${preset.name} (Copy)`,
      };

      await presetsStore.savePreset(newPreset);
      return { success: true, preset: newPreset };
    } catch (error) {
      logger.error('IPC presets:duplicate error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Duplicate failed' };
    }
  });
}
