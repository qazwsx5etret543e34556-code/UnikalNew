import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '@shared/api';
import { QueueManager } from '../queue/queue-manager.js';
import { info, error } from '../logger.js';

export function handleQueueIpc(): void {
  const queueManager = QueueManager.getInstance();
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_GET_ALL, async () => {
    try {
      return queueManager.getAllItems();
    } catch (e) {
      error('Failed to get queue items', e);
      return [];
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_ADD, async (_event, item) => {
    try {
      const added = queueManager.addItem(item);
      info('Queue item added', { id: added.id });
      return added;
    } catch (e) {
      error('Failed to add queue item', e);
      throw e;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_REMOVE, async (_event, id: string) => {
    try {
      return queueManager.removeItem(id);
    } catch (e) {
      error('Failed to remove queue item', e);
      return false;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_START, async (_event, id: string) => {
    try {
      return queueManager.startItem(id);
    } catch (e) {
      error('Failed to start queue item', e);
      return false;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_PAUSE, async (_event, id: string) => {
    try {
      return queueManager.pauseItem(id);
    } catch (e) {
      error('Failed to pause queue item', e);
      return false;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_CANCEL, async (_event, id: string) => {
    try {
      return queueManager.cancelItem(id);
    } catch (e) {
      error('Failed to cancel queue item', e);
      return false;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_RETRY, async (_event, id: string) => {
    try {
      return queueManager.retryItem(id);
    } catch (e) {
      error('Failed to retry queue item', e);
      return false;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_CLEAR_COMPLETED, async () => {
    try {
      return queueManager.clearCompleted();
    } catch (e) {
      error('Failed to clear completed items', e);
      return 0;
    }
  });
  
  ipcMain.handle(IPC_CHANNELS.QUEUE_GET_STATS, async () => {
    try {
      return queueManager.getStats();
    } catch (e) {
      error('Failed to get queue stats', e);
      return { total: 0, pending: 0, processing: 0, completed: 0, failed: 0, cancelled: 0 };
    }
  });
}
