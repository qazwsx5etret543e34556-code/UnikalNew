import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import { join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { setupIpcHandlers } from './ipc/handlers.js';
import { initializeLogger } from './logger.js';
import { initDatabase } from './db/index.js';
import { SettingsStore } from './store/settings.store.js';
import { PresetsStore } from './store/presets.store.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

let mainWindow: BrowserWindow | null = null;
let isQuitting = false;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 10, y: 10 },
    backgroundColor: '#18181b',
    webPreferences: {
      preload: join(__dirname, '../preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    icon: resolve(__dirname, '../resources/icons/icon.png'),
  });

  // Load the app
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.on('close', (e) => {
    const settings = SettingsStore.getInstance().getSettings();
    if (!isQuitting && settings.closeToTray) {
      e.preventDefault();
      mainWindow?.hide();
    }
  });
}

// App lifecycle
app.whenReady().then(async () => {
  try {
    // Initialize logger
    await initializeLogger();
    
    // Initialize database
    await initDatabase();
    
    // Initialize stores
    SettingsStore.getInstance();
    PresetsStore.getInstance();
    
    // Setup IPC handlers
    setupIpcHandlers();
    
    // Create main window
    createWindow();
  } catch (error) {
    console.error('Failed to initialize app:', error);
    app.quit();
  }
});

// macOS specific
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// Quit confirmation
app.on('before-quit', () => {
  isQuitting = true;
});

// Clean up on quit
app.on('will-quit', () => {
  // Close database connections, etc.
});
