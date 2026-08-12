import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { presetsStore } from '../store/presets.store.js';
import type { Preset, CreatePresetRequest, UpdatePresetRequest } from '@video-uniqueizer/shared-types';

export function registerPresetsHandlers(): void {
  // Get all presets
  ipcMain.handle('presets:get-all', async (): Promise<Preset[]> => {
    return presetsStore.getAll();
  });

  // Get preset by ID
  ipcMain.handle('presets:get-by-id', async (_event: IpcMainInvokeEvent, id: number): Promise<Preset | null> => {
    return presetsStore.getById(id);
  });

  // Get preset by name
  ipcMain.handle('presets:get-by-name', async (_event: IpcMainInvokeEvent, name: string): Promise<Preset | null> => {
    return presetsStore.getByName(name);
  });

  // Create preset
  ipcMain.handle(
    'presets:create',
    async (_event: IpcMainInvokeEvent, request: CreatePresetRequest): Promise<Preset> => {
      return presetsStore.create(request);
    }
  );

  // Update preset
  ipcMain.handle(
    'presets:update',
    async (_event: IpcMainInvokeEvent, id: number, request: UpdatePresetRequest): Promise<Preset> => {
      return presetsStore.update(id, request);
    }
  );

  // Delete preset
  ipcMain.handle('presets:delete', async (_event: IpcMainInvokeEvent, id: number): Promise<void> => {
    presetsStore.delete(id);
  });

  // Export preset to file
  ipcMain.handle(
    'presets:export',
    async (_event: IpcMainInvokeEvent, id: number): Promise<string | null> => {
      return presetsStore.exportToFile(id);
    }
  );

  // Import preset from file
  ipcMain.handle(
    'presets:import',
    async (_event: IpcMainInvokeEvent, filePath: string): Promise<Preset> => {
      return presetsStore.importFromFile(filePath);
    }
  );

  // Get default presets
  ipcMain.handle('presets:get-defaults', async (): Promise<Preset[]> => {
    return presetsStore.getDefaultPresets();
  });

  // Reset to default presets
  ipcMain.handle('presets:reset-defaults', async (): Promise<void> => {
    presetsStore.resetToDefaults();
  });
}
