import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { queueManager } from '../queue/queue-manager.js';
import type { QueueItem, QueueStatus, AddQueueItemRequest } from '@video-uniqueizer/shared-types';

export function registerQueueHandlers(): void {
  // Get queue status
  ipcMain.handle('queue:get-status', async (): Promise<QueueStatus> => {
    return queueManager.getStatus();
  });

  // Get all queue items
  ipcMain.handle('queue:get-items', async (): Promise<QueueItem[]> => {
    return queueManager.getItems();
  });

  // Add item to queue
  ipcMain.handle(
    'queue:add-item',
    async (_event: IpcMainInvokeEvent, request: AddQueueItemRequest): Promise<QueueItem> => {
      return queueManager.addItem(request);
    }
  );

  // Remove item from queue
  ipcMain.handle('queue:remove-item', async (_event: IpcMainInvokeEvent, id: number): Promise<void> => {
    queueManager.removeItem(id);
  });

  // Clear completed items
  ipcMain.handle('queue:clear-completed', async (): Promise<void> => {
    queueManager.clearCompleted();
  });

  // Start processing queue
  ipcMain.handle('queue:start', async (): Promise<void> => {
    queueManager.start();
  });

  // Pause processing queue
  ipcMain.handle('queue:pause', async (): Promise<void> => {
    queueManager.pause();
  });

  // Stop processing queue
  ipcMain.handle('queue:stop', async (): Promise<void> => {
    queueManager.stop();
  });

  // Retry failed item
  ipcMain.handle('queue:retry-item', async (_event: IpcMainInvokeEvent, id: number): Promise<void> => {
    queueManager.retryItem(id);
  });

  // Move item up in queue
  ipcMain.handle('queue:move-up', async (_event: IpcMainInvokeEvent, id: number): Promise<void> => {
    queueManager.moveItem(id, -1);
  });

  // Move item down in queue
  ipcMain.handle('queue:move-down', async (_event: IpcMainInvokeEvent, id: number): Promise<void> => {
    queueManager.moveItem(id, 1);
  });
}
