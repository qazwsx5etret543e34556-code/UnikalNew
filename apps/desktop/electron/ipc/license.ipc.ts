import { ipcMain } from 'electron';
import { IPC_CHANNELS, STUB_LICENSE_STATUS } from '@shared/api';
import { LicenseValidator } from '../license/license-validator.js';
import { LicenseCache } from '../license/license-cache.js';
import { info } from '../logger.js';

export function handleLicenseIpc(): void {
  const validator = LicenseValidator.getInstance();
  
  // STUB MODE: Always return activated status
  ipcMain.handle(IPC_CHANNELS.LICENSE_GET_STATUS, async () => {
    info('License status requested (STUB MODE - always activated)');
    return STUB_LICENSE_STATUS;
  });
  
  // STUB MODE: Always succeed activation
  ipcMain.handle(IPC_CHANNELS.LICENSE_ACTIVATE, async (_event, token: string) => {
    info('License activation requested (STUB MODE)', { tokenLength: token?.length });
    
    // In stub mode, just cache a dummy token
    LicenseCache.saveToken({
      userId: 'stub-user',
      deviceId: 'stub-device',
      hwid: 'stub-hwid',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 31536000000, // 1 year
      signature: 'stub-signature',
      plan: 'pro',
    });
    
    return { success: true };
  });
  
  // STUB MODE: Deactivation is just clearing cache
  ipcMain.handle(IPC_CHANNELS.LICENSE_DEACTIVATE, async () => {
    info('License deactivation requested (STUB MODE)');
    LicenseCache.clearToken();
    return true;
  });
  
  // STUB MODE: All tokens are valid
  ipcMain.handle(IPC_CHANNELS.LICENSE_VALIDATE_TOKEN, async (_event, token: string) => {
    info('Token validation requested (STUB MODE)', { tokenLength: token?.length });
    return { valid: true };
  });
}
