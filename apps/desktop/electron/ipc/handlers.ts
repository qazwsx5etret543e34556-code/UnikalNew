import { ipcMain, dialog, shell } from 'electron';
import { IPC_CHANNELS } from '@shared/api';
import { handleQueueIpc } from './queue.ipc.js';
import { handleLicenseIpc } from './license.ipc.js';
import { handleSettingsIpc } from './settings.ipc.js';
import { handleFilesIpc } from './files.ipc.js';
import { handlePresetsIpc } from './presets.ipc.js';
import { getRecentLogs, clearLogs, exportLogs } from './logger.js';
import { info } from './logger.js';

export function setupIpcHandlers(): void {
  info('Setting up IPC handlers');
  
  // Setup module-specific handlers
  handleQueueIpc();
  handleLicenseIpc();
  handleSettingsIpc();
  handleFilesIpc();
  handlePresetsIpc();
  
  // System handlers
  ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_VERSION, () => {
    return app.getVersion();
  });
  
  ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_PLATFORM, () => {
    return process.platform;
  });
  
  ipcMain.handle(IPC_CHANNELS.SYSTEM_OPEN_PATH, async (_event, path: string) => {
    try {
      await shell.openPath(path);
      return true;
    } catch {
      return false;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.SYSTEM_SHOW_ITEM_IN_FOLDER, async (_event, path: string) => {
    try {
      shell.showItemInFolder(path);
      return true;
    } catch {
      return false;
    }
  });
  
  // Logs handlers
  ipcMain.handle(IPC_CHANNELS.LOGS_GET, async (_event, limit?: number) => {
    const entries = getRecentLogs(limit);
    return entries.map(e => `[${e.timestamp}] [${e.level.toUpperCase()}] ${e.message}`);
  });
  
  ipcMain.handle(IPC_CHANNELS.LOGS_CLEAR, async () => {
    return clearLogs();
  });
  
  ipcMain.handle(IPC_CHANNELS.LOGS_EXPORT, async (_event, path: string) => {
    return exportLogs(path);
  });
}

// Import app for version access
import { app } from 'electron';
