import { QueueItem } from '@video-uniqueizer/shared-types';
import { FfmpegRunner } from '../services/ffmpeg-runner';
import { logger } from '../logger';

interface WorkerTask {
  item: QueueItem;
  onProgress: (progress: number) => void;
}

export class WorkerPool {
  private maxWorkers: number;
  private activeWorkers = 0;
  private queue: WorkerTask[] = [];
  private ffmpegRunner: FfmpegRunner;

  constructor(maxWorkers: number = 2) {
    this.maxWorkers = maxWorkers;
    this.ffmpegRunner = new FfmpegRunner();
  }

  async enqueue(item: QueueItem, onProgress: (progress: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      const task: WorkerTask = { item, onProgress };
      
      if (this.activeWorkers < this.maxWorkers) {
        this.processTask(task).then(resolve).catch(reject);
      } else {
        this.queue.push(task);
        resolve();
      }
    });
  }

  private async processTask(task: WorkerTask): Promise<void> {
    this.activeWorkers++;
    
    try {
      await this.ffmpegRunner.encode(task.item, task.onProgress);
    } finally {
      this.activeWorkers--;
      
      if (this.queue.length > 0) {
        const nextTask = this.queue.shift();
        if (nextTask) {
          this.processTask(nextTask);
        }
      }
    }
  }

  killAll(): void {
    this.ffmpegRunner.kill();
    this.queue = [];
    this.activeWorkers = 0;
    logger.info('All workers killed');
  }
}
