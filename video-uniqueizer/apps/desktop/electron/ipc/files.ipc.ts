import { ipcMain, IpcMainInvokeEvent, dialog } from 'electron';
import { existsSync, statSync } from 'fs';

export function registerFilesHandlers(): void {
  // Check if file exists
  ipcMain.handle(
    'files:exists',
    async (_event: IpcMainInvokeEvent, filePath: string): Promise<boolean> => {
      return existsSync(filePath);
    }
  );

  // Get file info
  ipcMain.handle(
    'files:get-info',
    async (_event: IpcMainInvokeEvent, filePath: string): Promise<{ exists: boolean; size?: number; error?: string }> => {
      try {
        if (!existsSync(filePath)) {
          return { exists: false };
        }
        const stats = statSync(filePath);
        return {
          exists: true,
          size: stats.size
        };
      } catch (error: any) {
        return {
          exists: false,
          error: error.message
        };
      }
    }
  );

  // Get free disk space
  ipcMain.handle(
    'files:get-free-space',
    async (_event: IpcMainInvokeEvent, path: string): Promise<number> => {
      // This would require a native module for accurate disk space
      // For now, return a placeholder
      return 1024 * 1024 * 1024 * 50; // 50GB placeholder
    }
  );

  // Show open file dialog
  ipcMain.handle(
    'files:show-open-dialog',
    async (_event: IpcMainInvokeEvent, options: Electron.OpenDialogOptions): Promise<Electron.OpenDialogReturnValue> => {
      const window = BrowserWindow.getFocusedWindow();
      return await dialog.showOpenDialog(window || undefined, options);
    }
  );

  // Show save file dialog
  ipcMain.handle(
    'files:show-save-dialog',
    async (_event: IpcMainInvokeEvent, options: Electron.SaveDialogOptions): Promise<Electron.SaveDialogReturnValue> => {
      const window = BrowserWindow.getFocusedWindow();
      return await dialog.showSaveDialog(window || undefined, options);
    }
  );

  // Select folder
  ipcMain.handle(
    'files:select-folder',
    async (_event: IpcMainInvokeEvent, defaultPath?: string): Promise<string | null> => {
      const window = BrowserWindow.getFocusedWindow();
      const result = await dialog.showOpenDialog(window || undefined, {
        properties: ['openDirectory'],
        defaultPath
      });
      
      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      
      return result.filePaths[0];
    }
  );
}

// Import BrowserWindow lazily to avoid circular dependencies
let BrowserWindow: typeof import('electron').BrowserWindow;
ipcMain.once('ipc:init', () => {
  BrowserWindow = require('electron').BrowserWindow;
});
