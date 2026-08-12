import { app } from 'electron';
import { join, resolve } from 'path';
import { fileURLToPath } from 'url';
import * as fs from 'fs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

let logFilePath: string;
let logStream: fs.WriteStream | null = null;

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: unknown;
}

/**
 * Initialize logger - create logs directory and file stream
 */
export async function initializeLogger(): Promise<void> {
  const logsDir = join(app.getPath('userData'), 'logs');
  
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
  
  const dateStr = new Date().toISOString().split('T')[0];
  logFilePath = join(logsDir, `app-${dateStr}.log`);
  
  logStream = fs.createWriteStream(logFilePath, { flags: 'a' });
  
  log('info', 'Logger initialized', { path: logFilePath });
}

/**
 * Log a message
 */
export function log(level: LogEntry['level'], message: string, data?: unknown): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    data,
  };
  
  const logLine = JSON.stringify(entry) + '\n';
  
  // Write to file
  if (logStream) {
    logStream.write(logLine);
  }
  
  // Also log to console in development
  if (process.env.NODE_ENV === 'development') {
    const consoleFn = level === 'error' ? console.error : 
                      level === 'warn' ? console.warn : 
                      level === 'debug' ? console.debug : console.log;
    consoleFn(`[${entry.timestamp}] [${level.toUpperCase()}] ${message}`, data || '');
  }
}

/**
 * Get recent log entries
 */
export function getRecentLogs(limit: number = 100): LogEntry[] {
  if (!logFilePath || !fs.existsSync(logFilePath)) {
    return [];
  }
  
  try {
    const content = fs.readFileSync(logFilePath, 'utf-8');
    const lines = content.trim().split('\n').filter(Boolean);
    const entries: LogEntry[] = [];
    
    for (let i = Math.max(0, lines.length - limit); i < lines.length; i++) {
      try {
        entries.push(JSON.parse(lines[i]));
      } catch {
        // Skip malformed lines
      }
    }
    
    return entries;
  } catch (error) {
    console.error('Failed to read logs:', error);
    return [];
  }
}

/**
 * Clear all logs
 */
export function clearLogs(): boolean {
  if (!logFilePath || !fs.existsSync(logFilePath)) {
    return false;
  }
  
  try {
    fs.writeFileSync(logFilePath, '');
    return true;
  } catch (error) {
    console.error('Failed to clear logs:', error);
    return false;
  }
}

/**
 * Export logs to a file
 */
export function exportLogs(outputPath: string): boolean {
  if (!logFilePath || !fs.existsSync(logFilePath)) {
    return false;
  }
  
  try {
    fs.copyFileSync(logFilePath, outputPath);
    return true;
  } catch (error) {
    console.error('Failed to export logs:', error);
    return false;
  }
}

/**
 * Cleanup on app exit
 */
export function cleanupLogger(): void {
  if (logStream) {
    logStream.end();
    logStream = null;
  }
}

// Convenience functions
export const info = (msg: string, data?: unknown) => log('info', msg, data);
export const warn = (msg: string, data?: unknown) => log('warn', msg, data);
export const error = (msg: string, data?: unknown) => log('error', msg, data);
export const debug = (msg: string, data?: unknown) => log('debug', msg, data);
