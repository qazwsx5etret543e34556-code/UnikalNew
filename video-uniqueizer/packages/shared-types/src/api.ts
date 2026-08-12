/**
 * Application settings
 */
export interface AppSettings {
  // General
  language: 'ru' | 'en';
  theme: 'light' | 'dark' | 'system';
  
  // Output
  outputDirectory: string;
  outputPattern: string; // e.g., "{filename}_unique.{ext}"
  
  // Encoding
  encoderMode: 'cpu' | 'gpu-nvenc' | 'gpu-amf' | 'gpu-qsv';
  defaultPresetId: string;
  maxConcurrentTasks: number;
  
  // Behavior
  autoStartProcessing: boolean;
  closeAfterCompletion: boolean;
  showNotifications: boolean;
  
  // Advanced
  ffmpegPath: string;
  ffprobePath: string;
  tempDirectory: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

/**
 * Default application settings
 */
export const defaultSettings: AppSettings = {
  language: 'ru',
  theme: 'system',
  outputDirectory: '',
  outputPattern: '{filename}_unique.{ext}',
  encoderMode: 'cpu',
  defaultPresetId: 'default',
  maxConcurrentTasks: 2,
  autoStartProcessing: false,
  closeAfterCompletion: false,
  showNotifications: true,
  ffmpegPath: '',
  ffprobePath: '',
  tempDirectory: '',
  logLevel: 'info',
};

/**
 * Update settings request
 */
export interface UpdateSettingsRequest extends Partial<AppSettings> {}
