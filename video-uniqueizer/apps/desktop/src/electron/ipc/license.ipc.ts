import { ipcMain } from 'electron';
import { licenseClient } from '../license/license-client.js';
import { logger } from '../logger.js';

export function registerLicenseIPC(): void {
  ipcMain.handle('license:check-status', async () => {
    try {
      return await licenseClient.checkStatus();
    } catch (error) {
      logger.error('IPC license:check-status error:', error);
      return { activated: false, isStub: true, error: 'Status check failed' };
    }
  });

  ipcMain.handle('license:activate', async (_event, token: string) => {
    try {
      return await licenseClient.activate(token);
    } catch (error) {
      logger.error('IPC license:activate error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Activation failed' 
      };
    }
  });

  ipcMain.handle('license:deactivate', async () => {
    try {
      await licenseClient.deactivate();
      return { success: true };
    } catch (error) {
      logger.error('IPC license:deactivate error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Deactivation failed' };
    }
  });

  ipcMain.handle('license:get-device-id', async () => {
    try {
      return await licenseClient.getDeviceId();
    } catch (error) {
      logger.error('IPC license:get-device-id error:', error);
      return 'unknown';
    }
  });

  ipcMain.handle('license:generate-offline-request', async () => {
    try {
      return await licenseClient.generateOfflineRequest();
    } catch (error) {
      logger.error('IPC license:generate-offline-request error:', error);
      return '';
    }
  });

  ipcMain.handle('license:apply-offline-response', async (_event, response: string) => {
    try {
      return await licenseClient.applyOfflineResponse(response);
    } catch (error) {
      logger.error('IPC license:apply-offline-response error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Offline activation failed' 
      };
    }
  });
}
