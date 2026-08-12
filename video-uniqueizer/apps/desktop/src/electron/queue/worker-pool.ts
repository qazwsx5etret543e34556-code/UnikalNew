import { spawn } from 'child_process';
import type { QueueItem, EncoderMode } from '@video-uniqueizer/shared-types';
import { logger } from '../logger.js';
import { buildFFmpegCommand } from '@video-uniqueizer/ffmpeg-command-builder';
import { safeProfileEncode } from '../services/safe-profile.js';
import { parseFFmpegProgress } from '../services/progress-parser.js';

export interface WorkerProcess {
  id: string;
  process: ReturnType<typeof spawn> | null;
  busy: boolean;
}

export class WorkerPool {
  private workers: WorkerProcess[];
  private ffmpegPath: string;

  constructor(poolSize: number = 1) {
    this.workers = [];
    this.ffmpegPath = process.platform === 'win32' 
      ? 'ffmpeg.exe' 
      : 'ffmpeg';

    for (let i = 0; i < poolSize; i++) {
      this.workers.push({
        id: `worker-${i}`,
        process: null,
        busy: false,
      });
    }
  }

  async process(
    item: QueueItem,
    encoderMode: EncoderMode,
    signal?: AbortSignal
  ): Promise<{ outputPath: string }> {
    const worker = this.workers.find((w) => !w.busy);
    if (!worker) {
      throw new Error('No available workers');
    }

    worker.busy = true;
    logger.info(`Worker ${worker.id} starting task ${item.id}`);

    try {
      const commandArgs = buildFFmpegCommand(item, encoderMode);
      
      return await this.executeFFmpeg(worker, commandArgs, item.outputPath!, signal);
    } catch (error) {
      // Try safe profile fallback
      logger.warn(`Worker ${worker.id} attempting safe profile for ${item.id}`);
      return await safeProfileEncode(item, signal);
    } finally {
      worker.busy = false;
      worker.process = null;
    }
  }

  private executeFFmpeg(
    worker: WorkerProcess,
    args: string[],
    outputPath: string,
    signal?: AbortSignal
  ): Promise<{ outputPath: string }> {
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn(this.ffmpegPath, args, {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      worker.process = ffmpeg;

      let stderrData = '';

      ffmpeg.stderr?.on('data', (data: Buffer) => {
        const text = data.toString();
        stderrData += text;

        const progress = parseFFmpegProgress(text);
        if (progress !== null) {
          // Emit progress event via custom mechanism
          logger.debug(`Progress: ${progress}%`);
        }
      });

      ffmpeg.on('error', (error) => {
        logger.error(`FFmpeg error:`, error);
        reject(new Error(`FFmpeg failed: ${error.message}`));
      });

      ffmpeg.on('close', (code) => {
        if (code === 0 || code === null) {
          resolve({ outputPath });
        } else {
          reject(new Error(`FFmpeg exited with code ${code}: ${stderrData}`));
        }
      });

      signal?.addEventListener('abort', () => {
        logger.info(`Aborting worker ${worker.id}`);
        ffmpeg.kill('SIGTERM');
        reject(new Error('Processing aborted'));
      });

      setTimeout(() => {
        if (ffmpeg.exitCode === null && !ffmpeg.killed) {
          ffmpeg.kill('SIGTERM');
          reject(new Error('FFmpeg timeout'));
        }
      }, 3600000); // 1 hour timeout
    });
  }

  async killAll(): Promise<void> {
    for (const worker of this.workers) {
      if (worker.process) {
        worker.process.kill('SIGTERM');
        worker.process = null;
      }
      worker.busy = false;
    }
    logger.info('All workers killed');
  }
}
