import { ipcMain, dialog } from 'electron';
import fs from 'fs/promises';
import path from 'path';
import { logger } from '../logger.js';
import { ffprobeAnalyzer } from '../services/ffprobe-analyzer.js';

export function registerFilesIPC(): void {
  ipcMain.handle('files:select', async (_event, options) => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openFile', 'multiSelections'],
        filters: [
          { name: 'Video Files', extensions: ['mp4', 'avi', 'mov', 'mkv', 'webm', 'flv'] },
          { name: 'All Files', extensions: ['*'] },
        ],
        ...options,
      });

      return result;
    } catch (error) {
      logger.error('IPC files:select error:', error);
      return { canceled: true, filePaths: [] };
    }
  });

  ipcMain.handle('files:select-folder', async (_event, options) => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
        ...options,
      });

      return result;
    } catch (error) {
      logger.error('IPC files:select-folder error:', error);
      return { canceled: true, filePaths: [] };
    }
  });

  ipcMain.handle('files:analyze', async (_event, filePath: string) => {
    try {
      const info = await ffprobeAnalyzer.analyze(filePath);
      return info;
    } catch (error) {
      logger.error('IPC files:analyze error:', error);
      return null;
    }
  });

  ipcMain.handle('files:exists', async (_event, filePath: string) => {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  });

  ipcMain.handle('files:get-size', async (_event, filePath: string) => {
    try {
      const stats = await fs.stat(filePath);
      return stats.size;
    } catch (error) {
      logger.error('IPC files:get-size error:', error);
      return 0;
    }
  });

  ipcMain.handle('files:delete', async (_event, filePath: string) => {
    try {
      await fs.unlink(filePath);
      return { success: true };
    } catch (error) {
      logger.error('IPC files:delete error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Delete failed' };
    }
  });

  ipcMain.handle('files:copy', async (_event, source: string, dest: string) => {
    try {
      await fs.copyFile(source, dest);
      return { success: true };
    } catch (error) {
      logger.error('IPC files:copy error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Copy failed' };
    }
  });

  ipcMain.handle('files:ensure-dir', async (_event, dirPath: string) => {
    try {
      await fs.mkdir(dirPath, { recursive: true });
      return { success: true };
    } catch (error) {
      logger.error('IPC files:ensure-dir error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'mkdir failed' };
    }
  });

  ipcMain.handle('files:get-basename', async (_event, filePath: string) => {
    return path.basename(filePath, path.extname(filePath));
  });

  ipcMain.handle('files:get-dirname', async (_event, filePath: string) => {
    return path.dirname(filePath);
  });

  ipcMain.handle('files:join-path', async (_event, ...paths: string[]) => {
    return path.join(...paths);
  });
}
