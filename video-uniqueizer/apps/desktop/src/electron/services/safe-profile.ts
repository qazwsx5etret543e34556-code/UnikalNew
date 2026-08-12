import { spawn } from 'child_process';
import type { QueueItem } from '@video-uniqueizer/shared-types';
import { logger } from './logger.js';
import { ffprobeAnalyzer } from './ffprobe-analyzer.js';

export interface SafeProfileResult {
  outputPath: string;
}

/**
 * Safe Profile Encoding
 * Fallback when main encode fails. Uses only libx264 without complex filters.
 */
export async function safeProfileEncode(
  item: QueueItem,
  signal?: AbortSignal
): Promise<SafeProfileResult> {
  const ffmpegPath = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  
  // Basic safe profile arguments - no complex filters
  const args = [
    '-i', item.inputPath,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '23',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-movflags', '+faststart',
    '-y',
    item.outputPath!,
  ];

  logger.info(`Safe profile encode for ${item.id}`);

  return new Promise((resolve, reject) => {
    const ffmpeg = spawn(ffmpegPath, args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderrData = '';

    ffmpeg.stderr?.on('data', (data: Buffer) => {
      stderrData += data.toString();
    });

    ffmpeg.on('error', (error) => {
      reject(new Error(`Safe profile FFmpeg failed: ${error.message}`));
    });

    ffmpeg.on('close', async (code) => {
      if (code === 0 || code === null) {
        // Validate output
        const info = await ffprobeAnalyzer.analyze(item.outputPath!);
        if (info && info.duration > 0) {
          resolve({ outputPath: item.outputPath! });
        } else {
          reject(new Error('Safe profile output validation failed'));
        }
      } else {
        reject(new Error(`Safe profile failed with code ${code}: ${stderrData}`));
      }
    });

    signal?.addEventListener('abort', () => {
      ffmpeg.kill('SIGTERM');
      reject(new Error('Safe profile encoding aborted'));
    });

    setTimeout(() => {
      if (ffmpeg.exitCode === null && !ffmpeg.killed) {
        ffmpeg.kill('SIGTERM');
        reject(new Error('Safe profile timeout'));
      }
    }, 3600000); // 1 hour timeout
  });
}
