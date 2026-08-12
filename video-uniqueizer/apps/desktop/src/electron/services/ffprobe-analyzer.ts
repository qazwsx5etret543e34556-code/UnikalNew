import { spawn } from 'child_process';
import { logger } from './logger.js';

export interface VideoInfo {
  duration: number; // seconds
  width: number;
  height: number;
  fps: number;
  videoCodec: string;
  audioCodec: string;
  bitrate: number;
  hasAudio: boolean;
}

export class FFprobeAnalyzer {
  private ffprobePath: string;

  constructor() {
    this.ffprobePath = process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe';
  }

  async analyze(filePath: string): Promise<VideoInfo | null> {
    return new Promise((resolve) => {
      const args = [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        '-show_streams',
        filePath,
      ];

      const ffprobe = spawn(this.ffprobePath, args);

      let stdout = '';
      let stderr = '';

      ffprobe.stdout?.on('data', (data: Buffer) => {
        stdout += data.toString();
      });

      ffprobe.stderr?.on('data', (data: Buffer) => {
        stderr += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code !== 0 || !stdout) {
          logger.error(`FFprobe failed: ${stderr}`);
          resolve(null);
          return;
        }

        try {
          const data = JSON.parse(stdout);
          const info = this.parseFFprobeOutput(data);
          resolve(info);
        } catch (error) {
          logger.error('Failed to parse FFprobe output:', error);
          resolve(null);
        }
      });

      ffprobe.on('error', (error) => {
        logger.error('FFprobe error:', error);
        resolve(null);
      });

      setTimeout(() => {
        ffprobe.kill('SIGTERM');
        resolve(null);
      }, 30000); // 30 second timeout
    });
  }

  private parseFFprobeOutput(data: any): VideoInfo {
    const format = data.format || {};
    const streams = data.streams || [];

    const videoStream = streams.find((s: any) => s.codec_type === 'video');
    const audioStream = streams.find((s: any) => s.codec_type === 'audio');

    return {
      duration: parseFloat(format.duration) || 0,
      width: videoStream?.width || 0,
      height: videoStream?.height || 0,
      fps: this.parseFPS(videoStream),
      videoCodec: videoStream?.codec_name || 'unknown',
      audioCodec: audioStream?.codec_name || 'none',
      bitrate: parseInt(format.bit_rate) || 0,
      hasAudio: !!audioStream,
    };
  }

  private parseFPS(stream: any): number {
    if (!stream) return 0;
    
    if (stream.r_frame_rate) {
      const [num, den] = stream.r_frame_rate.split('/');
      if (num && den) {
        return parseFloat(num) / parseFloat(den);
      }
    }
    
    if (stream.avg_frame_rate) {
      const [num, den] = stream.avg_frame_rate.split('/');
      if (num && den) {
        return parseFloat(num) / parseFloat(den);
      }
    }

    return stream.nb_frames && stream.duration ? 
      stream.nb_frames / stream.duration : 0;
  }
}

export const ffprobeAnalyzer = new FFprobeAnalyzer();
