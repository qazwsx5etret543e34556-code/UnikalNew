import { spawn, ChildProcess } from 'child_process';
import { QueueItem } from '@video-uniqueizer/shared-types';
import { logger } from '../logger';

export class FfmpegRunner {
  private currentProcess: ChildProcess | null = null;

  async encode(item: QueueItem, onProgress: (progress: number) => void): Promise<void> {
    logger.info(`Starting encode: ${item.inputPath}`);
    
    try {
      await this.preflightCheck(item);
      await this.runFfmpeg(item, onProgress);
      await this.validateOutput(item.outputPath);
      
      logger.info(`Encode completed: ${item.outputPath}`);
    } catch (error) {
      logger.error(`Encode failed: ${item.inputPath}`, error);
      throw error;
    }
  }

  private async preflightCheck(item: QueueItem): Promise<void> {
    const fs = await import('fs');
    const path = await import('path');

    if (!fs.existsSync(item.inputPath)) {
      throw new Error(`Input file not found: ${item.inputPath}`);
    }

    const outputDir = path.dirname(item.outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
  }

  private runFfmpeg(item: QueueItem, onProgress: (progress: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      const args = ['-i', item.inputPath, '-c:v', 'libx264', '-c:a', 'aac', item.outputPath];
      const ffmpegPath = 'ffmpeg';

      this.currentProcess = spawn(ffmpegPath, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      });

      let progress = 0;

      this.currentProcess.stderr?.on('data', (data: Buffer) => {
        const output = data.toString();
        const timeMatch = output.match(/time=(\d{2}):(\d{2}):(\d{2})/);
        if (timeMatch) {
          progress = Math.min(99, parseInt(timeMatch[3]) * 2);
          onProgress(progress);
        }
      });

      this.currentProcess.on('close', (code) => {
        this.currentProcess = null;
        if (code === 0) {
          onProgress(100);
          resolve();
        } else {
          reject(new Error(`FFmpeg exited with code ${code}`));
        }
      });

      this.currentProcess.on('error', (err) => {
        this.currentProcess = null;
        reject(err);
      });
    });
  }

  private async validateOutput(outputPath: string): Promise<void> {
    const fs = await import('fs');
    
    if (!fs.existsSync(outputPath)) {
      throw new Error('Output file was not created');
    }

    const stats = fs.statSync(outputPath);
    if (stats.size === 0) {
      throw new Error('Output file is empty');
    }
  }

  kill(): void {
    if (this.currentProcess) {
      this.currentProcess.kill('SIGTERM');
      this.currentProcess = null;
      logger.info('FFmpeg process killed');
    }
  }
}
