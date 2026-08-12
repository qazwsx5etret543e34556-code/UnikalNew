import { registerQueueIPC } from './queue.ipc.js';
import { registerLicenseIPC } from './license.ipc.js';
import { registerSettingsIPC } from './settings.ipc.js';
import { registerFilesIPC } from './files.ipc.js';
import { registerPresetsIPC } from './presets.ipc.js';

export function registerAllIPC(): void {
  registerQueueIPC();
  registerLicenseIPC();
  registerSettingsIPC();
  registerFilesIPC();
  registerPresetsIPC();
}
