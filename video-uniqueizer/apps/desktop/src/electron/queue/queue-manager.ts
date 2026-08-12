import { EventEmitter } from 'events';
import type { QueueItem, QueueStatus, EncoderMode } from '@video-uniqueizer/shared-types';
import { WorkerPool } from './worker-pool.js';
import { logger } from '../logger.js';
import { settingsStore } from '../store/settings.store.js';

interface QueueState {
  items: Map<string, QueueItem>;
  status: 'idle' | 'running' | 'paused' | 'stopped';
  currentItemId: string | null;
  completedCount: number;
  failedCount: number;
}

export class QueueManager extends EventEmitter {
  private state: QueueState;
  private workerPool: WorkerPool;
  private processingPromise: Promise<void> | null = null;
  private abortController: AbortController | null = null;

  constructor() {
    super();
    this.state = {
      items: new Map(),
      status: 'idle',
      currentItemId: null,
      completedCount: 0,
      failedCount: 0,
    };
    this.workerPool = new WorkerPool(1);
  }

  addItem(item: QueueItem): void {
    this.state.items.set(item.id, item);
    logger.info(`Queue: Added item ${item.id}`);
    this.emit('queue-updated', this.getQueueState());
    
    if (this.state.status === 'idle') {
      this.startProcessing();
    }
  }

  removeItem(itemId: string): void {
    if (this.state.currentItemId === itemId) {
      this.stopProcessing();
    }
    this.state.items.delete(itemId);
    logger.info(`Queue: Removed item ${itemId}`);
    this.emit('queue-updated', this.getQueueState());
  }

  clearQueue(): void {
    if (this.state.status === 'running') {
      this.stopProcessing();
    }
    this.state.items.clear();
    this.state.completedCount = 0;
    this.state.failedCount = 0;
    logger.info('Queue: Cleared');
    this.emit('queue-updated', this.getQueueState());
  }

  getQueueState(): { items: QueueItem[]; status: QueueStatus; stats: { completed: number; failed: number } } {
    return {
      items: Array.from(this.state.items.values()),
      status: this.state.status as QueueStatus,
      stats: {
        completed: this.state.completedCount,
        failed: this.state.failedCount,
      },
    };
  }

  async startProcessing(): Promise<void> {
    if (this.state.status === 'running' || this.processingPromise) {
      return;
    }

    this.state.status = 'running';
    this.abortController = new AbortController();
    this.emit('queue-updated', this.getQueueState());

    this.processingPromise = this.processQueue();
    await this.processingPromise;
  }

  async stopProcessing(): Promise<void> {
    this.state.status = 'stopped';
    if (this.abortController) {
      this.abortController.abort();
    }
    await this.workerPool.killAll();
    this.state.currentItemId = null;
    this.processingPromise = null;
    this.emit('queue-updated', this.getQueueState());
    logger.info('Queue: Stopped');
  }

  async pauseProcessing(): Promise<void> {
    if (this.state.status !== 'running') {
      return;
    }
    this.state.status = 'paused';
    this.emit('queue-updated', this.getQueueState());
    logger.info('Queue: Paused');
  }

  async resumeProcessing(): Promise<void> {
    if (this.state.status !== 'paused') {
      return;
    }
    this.state.status = 'running';
    this.emit('queue-updated', this.getQueueState());
    logger.info('Queue: Resumed');
    
    if (!this.processingPromise) {
      this.processingPromise = this.processQueue();
      await this.processingPromise;
    }
  }

  private async processQueue(): Promise<void> {
    while (this.state.status === 'running' && this.state.items.size > 0) {
      if (this.abortController?.signal.aborted) {
        break;
      }

      const nextItem = this.getNextPendingItem();
      if (!nextItem) {
        break;
      }

      this.state.currentItemId = nextItem.id;
      this.emit('queue-updated', this.getQueueState());

      try {
        await this.processItem(nextItem);
        this.state.completedCount++;
        this.state.items.delete(nextItem.id);
        logger.info(`Queue: Completed item ${nextItem.id}`);
      } catch (error) {
        this.state.failedCount++;
        nextItem.status = 'failed';
        nextItem.error = error instanceof Error ? error.message : 'Unknown error';
        this.state.items.set(nextItem.id, nextItem);
        logger.error(`Queue: Failed item ${nextItem.id}:`, error);
      }

      this.state.currentItemId = null;
      this.emit('queue-updated', this.getQueueState());
    }

    if (this.state.items.size === 0) {
      this.state.status = 'idle';
      this.emit('queue-updated', this.getQueueState());
    }
    
    this.processingPromise = null;
  }

  private getNextPendingItem(): QueueItem | null {
    for (const item of this.state.items.values()) {
      if (item.status === 'pending') {
        return item;
      }
    }
    return null;
  }

  private async processItem(item: QueueItem): Promise<void> {
    item.status = 'processing';
    this.emit('queue-updated', this.getQueueState());

    const settings = settingsStore.getSettings();
    const encoderMode: EncoderMode = settings.encoderMode || 'quality';

    try {
      const result = await this.workerPool.process(item, encoderMode, this.abortController?.signal);
      
      item.status = 'completed';
      item.outputPath = result.outputPath;
      item.progress = 100;
      
      this.emit('item-progress', { itemId: item.id, progress: 100 });
    } catch (error) {
      item.status = 'failed';
      item.error = error instanceof Error ? error.message : 'Processing failed';
      throw error;
    }
  }

  updateItemProgress(itemId: string, progress: number): void {
    const item = this.state.items.get(itemId);
    if (item) {
      item.progress = progress;
      this.emit('item-progress', { itemId, progress });
      this.emit('queue-updated', this.getQueueState());
    }
  }
}

export const queueManager = new QueueManager();
