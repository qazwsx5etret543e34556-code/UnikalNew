/**
 * Queue System Types
 */

export type EncoderMode = 'quality' | 'balanced' | 'speed' | 'compatibility';

export interface QueueItem {
  id: string;
  inputPath: string;
  outputPath: string;
  presetId: string;
  status: QueueStatus;
  progress: number;
  error?: string;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  duration?: number; // processing duration in ms
  outputSize?: number; // output file size in bytes
}

export type QueueStatus = 
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'retrying';

export interface QueueStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  cancelled: number;
  averageProcessingTime?: number;
  successRate?: number;
}

export interface QueueProgress {
  itemId: string;
  percent: number;
  fps?: number;
  currentFrame?: number;
  totalFrames?: number;
  eta?: number; // estimated time remaining in seconds
  speed?: number; // encoding speed multiplier
}

export const QUEUE_STATUS_LABELS: Record<QueueStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  retrying: 'Retrying',
};

export const ENCODER_MODE_LABELS: Record<EncoderMode, string> = {
  quality: 'Quality Priority',
  balanced: 'Balanced',
  speed: 'Speed Priority',
  compatibility: 'Maximum Compatibility',
};

export const ENCODER_MODE_DESCRIPTIONS: Record<EncoderMode, string> = {
  quality: 'Best quality with larger file sizes (CRF 18-20)',
  balanced: 'Good balance between quality and size (CRF 23)',
  speed: 'Faster encoding with acceptable quality (CRF 26-28)',
  compatibility: 'Maximum device compatibility (baseline profile)',
};
