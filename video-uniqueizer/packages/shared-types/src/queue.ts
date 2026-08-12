/**
 * Queue item status
 */
export type QueueStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'paused';

/**
 * Encoder mode for FFmpeg
 */
export type EncoderMode = 'cpu' | 'gpu-nvenc' | 'gpu-amf' | 'gpu-qsv';

/**
 * Queue item representation
 */
export interface QueueItem {
  id: string;
  inputPath: string;
  outputPath: string;
  presetId: string;
  status: QueueStatus;
  progress: number; // 0-100
  eta?: string; // estimated time remaining
  error?: string;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
}

/**
 * Queue statistics
 */
export interface QueueStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
}

/**
 * Queue processing state
 */
export interface QueueState {
  isProcessing: boolean;
  isPaused: boolean;
  currentItem?: QueueItem;
  stats: QueueStats;
}

/**
 * Add files to queue request
 */
export interface AddToQueueRequest {
  filePaths: string[];
  presetId: string;
  outputDir?: string;
}

/**
 * Queue event types
 */
export type QueueEventType = 
  | 'queue:updated'
  | 'item:added'
  | 'item:removed'
  | 'item:started'
  | 'item:progress'
  | 'item:completed'
  | 'item:failed'
  | 'queue:started'
  | 'queue:paused'
  | 'queue:resumed'
  | 'queue:stopped'
  | 'queue:cleared';

/**
 * Queue event payload
 */
export interface QueueEvent {
  type: QueueEventType;
  payload?: unknown;
  timestamp: number;
}
