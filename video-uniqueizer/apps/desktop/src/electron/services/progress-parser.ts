import { logger } from './logger.js';

export function parseFFmpegProgress(output: string): number | null {
  // Match progress percentage from ffmpeg output
  const timeMatch = output.match(/time=(\d{2}):(\d{2}):(\d{2})\.(\d+)/);
  
  if (timeMatch) {
    const hours = parseInt(timeMatch[1], 10);
    const minutes = parseInt(timeMatch[2], 10);
    const seconds = parseInt(timeMatch[3], 10);
    const milliseconds = parseInt(timeMatch[4], 10);
    
    const totalSeconds = hours * 3600 + minutes * 60 + seconds + milliseconds / 100;
    
    // This is raw time, we need duration to calculate percentage
    // The actual percentage calculation happens in the runner
    return Math.round(totalSeconds);
  }

  const percentMatch = output.match(/(\d+)%/);
  if (percentMatch) {
    return parseInt(percentMatch[1], 10);
  }

  return null;
}

export function extractDuration(output: string): number | null {
  const durationMatch = output.match(/Duration: (\d{2}):(\d{2}):(\d{2})\.(\d+)/);
  
  if (durationMatch) {
    const hours = parseInt(durationMatch[1], 10);
    const minutes = parseInt(durationMatch[2], 10);
    const seconds = parseInt(durationMatch[3], 10);
    const milliseconds = parseInt(durationMatch[4], 10);
    
    return hours * 3600 + minutes * 60 + seconds + milliseconds / 100;
  }
  
  return null;
}

export function parseFFmpegError(output: string): string | null {
  const errorPatterns = [
    /Invalid data found when processing input/i,
    /No such file or directory/i,
    /Permission denied/i,
    /Output file is empty/i,
    /Encoder .* not found/i,
    /Invalid argument/i,
    /Device not found/i,
    /Failed to open file/i,
  ];

  for (const pattern of errorPatterns) {
    const match = output.match(pattern);
    if (match) {
      return match[0];
    }
  }

  if (output.includes('Error') || output.includes('error')) {
    const lines = output.split('\n');
    const errorLine = lines.find((line) => 
      line.toLowerCase().includes('error') && !line.includes('[info]')
    );
    if (errorLine) {
      return errorLine.trim();
    }
  }

  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}
