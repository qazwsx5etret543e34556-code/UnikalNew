import type { QueueItem, EncoderMode } from '@video-uniqueizer/shared-types';
import { buildFFmpegCommand as buildCommand } from '@video-uniqueizer/ffmpeg-command-builder';
import { logger } from './logger.js';

export class CommandBuilderService {
  build(item: QueueItem, encoderMode: EncoderMode): string[] {
    try {
      const args = buildCommand(item, encoderMode);
      logger.debug(`Built command for ${item.id}: ${args.length} arguments`);
      return args;
    } catch (error) {
      logger.error('Failed to build FFmpeg command:', error);
      throw error;
    }
  }

  validateArgs(args: string[]): boolean {
    if (args.length < 4) {
      logger.warn('Command too short');
      return false;
    }

    // Must have -i flag
    const hasInput = args.includes('-i');
    if (!hasInput) {
      logger.warn('Missing -i flag');
      return false;
    }

    // Must have output file (last arg should not be a flag)
    const lastArg = args[args.length - 1];
    if (lastArg.startsWith('-')) {
      logger.warn('Output file missing');
      return false;
    }

    return true;
  }
}

export const commandBuilderService = new CommandBuilderService();
