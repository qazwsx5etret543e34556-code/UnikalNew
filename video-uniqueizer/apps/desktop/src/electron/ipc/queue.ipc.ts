import { ipcMain } from 'electron';
import { queueManager } from '../queue/queue-manager.js';
import type { QueueItem } from '@video-uniqueizer/shared-types';
import { logger } from '../logger.js';

export function registerQueueIPC(): void {
  ipcMain.handle('queue:get-state', async () => {
    try {
      return queueManager.getQueueState();
    } catch (error) {
      logger.error('IPC queue:get-state error:', error);
      throw error;
    }
  });

  ipcMain.handle('queue:add-item', async (_event, item: QueueItem) => {
    try {
      queueManager.addItem(item);
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:add-item error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('queue:remove-item', async (_event, itemId: string) => {
    try {
      queueManager.removeItem(itemId);
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:remove-item error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('queue:clear', async () => {
    try {
      queueManager.clearQueue();
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:clear error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('queue:start', async () => {
    try {
      await queueManager.startProcessing();
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:start error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('queue:stop', async () => {
    try {
      await queueManager.stopProcessing();
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:stop error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('queue:pause', async () => {
    try {
      await queueManager.pauseProcessing();
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:pause error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('queue:resume', async () => {
    try {
      await queueManager.resumeProcessing();
      return { success: true };
    } catch (error) {
      logger.error('IPC queue:resume error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });
}
