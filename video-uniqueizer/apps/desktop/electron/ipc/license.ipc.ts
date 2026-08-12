import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { licenseValidator } from '../license/license-validator.js';
import type { LicenseStatus } from '@video-uniqueizer/shared-types';

export function registerLicenseHandlers(): void {
  // Get license status
  ipcMain.handle('license:get-status', async (): Promise<LicenseStatus> => {
    return await licenseValidator.getStatus();
  });

  // Check if activated
  ipcMain.handle('license:is-activated', async (): Promise<boolean> => {
    return await licenseValidator.isActivated();
  });

  // Activate with token
  ipcMain.handle(
    'license:activate',
    async (_event: IpcMainInvokeEvent, token: string): Promise<{ success: boolean; message: string }> => {
      return await licenseValidator.activate(token);
    }
  );

  // Deactivate
  ipcMain.handle('license:deactivate', async (): Promise<{ success: boolean; message: string }> => {
    return await licenseValidator.deactivate();
  });

  // Get HWID
  ipcMain.handle('license:get-hwid', async (): Promise<string> => {
    return await licenseValidator.getHWID();
  });

  // Generate offline request
  ipcMain.handle('license:generate-offline-request', async (): Promise<string> => {
    return await licenseValidator.generateOfflineRequest();
  });

  // Apply offline response
  ipcMain.handle(
    'license:apply-offline-response',
    async (_event: IpcMainInvokeEvent, responseCode: string): Promise<{ success: boolean; message: string }> => {
      return await licenseValidator.applyOfflineResponse(responseCode);
    }
  );
}
