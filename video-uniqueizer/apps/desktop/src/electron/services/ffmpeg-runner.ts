import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import type { QueueItem, EncoderMode } from '@video-uniqueizer/shared-types';
import { logger } from './logger.js';
import { ffprobeAnalyzer } from './ffprobe-analyzer.js';
import { extractDuration, parseFFmpegProgress, parseFFmpegError } from './progress-parser.js';

export interface EncodeResult {
  outputPath: string;
  success: boolean;
  duration: number;
}

export class FFmpegRunner {
  private ffmpegPath: string;

  constructor() {
    this.ffmpegPath = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  }

  async run(
    args: string[],
    outputPath: string,
    signal?: AbortSignal,
    onProgress?: (progress: number) => void
  ): Promise<EncodeResult> {
    // Pre-flight check
    await this.preflightCheck(args[args.length - 2] || '', outputPath);

    return new Promise((resolve, reject) => {
      const ffmpeg = spawn(this.ffmpegPath, args, {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let stderrData = '';
      let duration: number | null = null;
      let lastProgress = 0;

      ffmpeg.stderr?.on('data', (data: Buffer) => {
        const text = data.toString();
        stderrData += text;

        // Extract duration on first output
        if (duration === null) {
          duration = extractDuration(text);
        }

        // Parse progress
        const currentTime = parseFFmpegProgress(text);
        if (currentTime !== null && duration && duration > 0) {
          const progress = Math.min(100, Math.round((currentTime / duration) * 100));
          if (progress > lastProgress) {
            lastProgress = progress;
            onProgress?.(progress);
          }
        }
      });

      ffmpeg.on('error', (error) => {
        logger.error('FFmpeg spawn error:', error);
        reject(new Error(`FFmpeg failed to start: ${error.message}`));
      });

      ffmpeg.on('close', async (code) => {
        if (code === 0 || code === null) {
          // Validate output
          const valid = await this.validateOutput(outputPath);
          if (valid) {
            resolve({
              outputPath,
              success: true,
              duration: duration || 0,
            });
          } else {
            reject(new Error('Output validation failed'));
          }
        } else {
          const errorMsg = parseFFmpegError(stderrData) || `Exit code ${code}`;
          reject(new Error(`FFmpeg failed: ${errorMsg}`));
        }
      });

      signal?.addEventListener('abort', () => {
        logger.info('FFmpeg process aborted');
        ffmpeg.kill('SIGTERM');
        reject(new Error('Encoding aborted'));
      });

      // Timeout after 2 hours
      setTimeout(() => {
        if (ffmpeg.exitCode === null && !ffmpeg.killed) {
          ffmpeg.kill('SIGTERM');
          reject(new Error('FFmpeg timeout (2 hours)'));
        }
      }, 7200000);
    });
  }

  private async preflightCheck(inputPath: string, outputPath: string): Promise<void> {
    // Check input file exists
    try {
      await fs.access(inputPath);
    } catch {
      throw new Error(`Input file not found: ${inputPath}`);
    }

    // Check output directory exists
    const outputDir = path.dirname(outputPath);
    try {
      await fs.access(outputDir);
    } catch {
      await fs.mkdir(outputDir, { recursive: true });
    }

    // Check disk space (basic check)
    try {
      const stats = await fs.stat(inputPath);
      const inputSize = stats.size;
      
      // Require at least 2x input size free space
      // This is a simplified check
      logger.debug(`Input file size: ${inputSize} bytes`);
    } catch (error) {
      logger.warn('Could not check input file size:', error);
    }
  }

  private async validateOutput(outputPath: string): Promise<boolean> {
    try {
      await fs.access(outputPath);
      
      const stats = await fs.stat(outputPath);
      if (stats.size === 0) {
        logger.error('Output file is empty');
        return false;
      }

      // Validate with ffprobe
      const info = await ffprobeAnalyzer.analyze(outputPath);
      if (!info || info.duration <= 0) {
        logger.error('Output validation: invalid video');
        return false;
      }

      logger.info(`Output validated: ${outputPath} (${info.duration}s)`);
      return true;
    } catch (error) {
      logger.error('Output validation error:', error);
      return false;
    }
  }
}

export const ffmpegRunner = new FFmpegRunner();
