import { ipcMain, dialog } from 'electron';
import { IPC_CHANNELS } from '@shared/api';
import * as fs from 'fs';
import * as os from 'os';
import { info, error } from '../logger.js';

export function handleFilesIpc(): void {
  // Select files
  ipcMain.handle(IPC_CHANNELS.FILES_SELECT, async (_event, options) => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openFile', options?.multiple ? 'multiSelections' : undefined].filter(Boolean) as any,
        filters: options?.filters ? [{ name: 'Videos', extensions: options.filters }] : [
          { name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv', 'wmv'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      });
      
      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      
      return result.filePaths;
    } catch (e) {
      error('Failed to select files', e);
      return null;
    }
  });
  
  // Select folder
  ipcMain.handle(IPC_CHANNELS.FILES_SELECT_FOLDER, async () => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
      });
      
      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      
      return result.filePaths[0];
    } catch (e) {
      error('Failed to select folder', e);
      return null;
    }
  });
  
  // Analyze video file
  ipcMain.handle(IPC_CHANNELS.FILES_ANALYZE, async (_event, path: string) => {
    try {
      if (!fs.existsSync(path)) {
        return null;
      }
      
      const stats = fs.statSync(path);
      
      // Basic file info - ffprobe would provide more details
      // In production, this would call ffprobe-analyzer
      return {
        path,
        name: path.split(/[\\/]/).pop() || '',
        size: stats.size,
        duration: 0, // Would be filled by ffprobe
        width: 0,
        height: 0,
        codec: '',
        fps: 0,
        hasAudio: false,
      };
    } catch (e) {
      error('Failed to analyze file', e);
      return null;
    }
  });
  
  // Check if file exists
  ipcMain.handle(IPC_CHANNELS.FILES_EXISTS, async (_event, path: string) => {
    return fs.existsSync(path);
  });
  
  // Delete file
  ipcMain.handle(IPC_CHANNELS.FILES_DELETE, async (_event, path: string) => {
    try {
      if (fs.existsSync(path)) {
        fs.unlinkSync(path);
        info('File deleted', { path });
        return true;
      }
      return false;
    } catch (e) {
      error('Failed to delete file', e);
      return false;
    }
  });
  
  // Get free disk space
  ipcMain.handle(IPC_CHANNELS.FILES_GET_FREE_SPACE, async (_event, path: string) => {
    try {
      // Get the root drive/partition
      const platform = process.platform;
      
      if (platform === 'win32') {
        // Windows: use GetDiskFreeSpaceEx via node bindings or estimate
        // For now, return a reasonable estimate
        return 50 * 1024 * 1024 * 1024; // 50GB estimate
      } else {
        // Unix-like: use statvfs
        const df = require('df');
        const stat = await df(path);
        return stat.available * 1024; // Convert KB to bytes
      }
    } catch (e) {
      error('Failed to get free space', e);
      // Return safe minimum
      return 1024 * 1024 * 1024; // 1GB
    }
  });
}
