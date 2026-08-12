import { QueueItem, QueueStatus } from '@video-uniqueizer/shared-types';
import { WorkerPool } from './worker-pool';
import { logger } from '../logger';
import { db } from '../db';

export class QueueManager {
  private queue: QueueItem[] = [];
  private workerPool: WorkerPool;
  private isProcessing = false;
  private isPaused = false;

  constructor(maxWorkers: number = 2) {
    this.workerPool = new WorkerPool(maxWorkers);
  }

  async addItem(item: QueueItem): Promise<void> {
    this.queue.push(item);
    await this.saveToDb(item);
    logger.info(`Item added to queue: ${item.inputPath}`);
  }

  async addItems(items: QueueItem[]): Promise<void> {
    for (const item of items) {
      await this.addItem(item);
    }
  }

  async removeItem(id: string): Promise<void> {
    this.queue = this.queue.filter((item) => item.id !== id);
    await db.run('DELETE FROM queue_items WHERE id = ?', [id]);
  }

  async clearQueue(): Promise<void> {
    this.queue = [];
    await db.run('DELETE FROM queue_items');
  }

  getQueue(): QueueItem[] {
    return this.queue;
  }

  async start(): Promise<void> {
    if (this.isProcessing) return;
    
    this.isProcessing = true;
    this.isPaused = false;
    logger.info('Queue processing started');

    while (this.isProcessing && !this.isPaused) {
      const pendingItem = this.queue.find(
        (item) => item.status === 'pending'
      );

      if (!pendingItem) {
        break;
      }

      await this.processItem(pendingItem);
    }

    this.isProcessing = false;
    logger.info('Queue processing completed');
  }

  pause(): void {
    this.isPaused = true;
    logger.info('Queue processing paused');
  }

  resume(): void {
    this.isPaused = false;
    logger.info('Queue processing resumed');
  }

  stop(): void {
    this.isProcessing = false;
    this.workerPool.killAll();
    logger.info('Queue processing stopped');
  }

  private async processItem(item: QueueItem): Promise<void> {
    item.status = 'processing';
    await this.updateItemInDb(item);

    try {
      await this.workerPool.enqueue(item, (progress) => {
        item.progress = progress;
        this.updateItemInDb(item);
      });

      item.status = 'completed';
      item.progress = 100;
      logger.info(`Item completed: ${item.inputPath}`);
    } catch (error) {
      item.status = 'failed';
      item.error = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Item failed: ${item.inputPath}`, error);
    }

    await this.updateItemInDb(item);
  }

  private async saveToDb(item: QueueItem): Promise<void> {
    await db.run(
      `INSERT OR REPLACE INTO queue_items 
       (id, inputPath, outputPath, status, progress, presetId, createdAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.inputPath,
        item.outputPath,
        item.status,
        item.progress || 0,
        item.presetId,
        item.createdAt,
      ]
    );
  }

  private async updateItemInDb(item: QueueItem): Promise<void> {
    await db.run(
      `UPDATE queue_items SET status = ?, progress = ?, error = ? WHERE id = ?`,
      [item.status, item.progress, item.error, item.id]
    );
  }
}
