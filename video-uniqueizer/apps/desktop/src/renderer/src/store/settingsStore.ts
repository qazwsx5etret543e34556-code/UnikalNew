import { create } from 'zustand';

interface SettingsState {
  outputDirectory: string;
  encoderMode: 'cpu' | 'gpu-nvenc' | 'gpu-qsv';
  gpuAcceleration: boolean;
  maxConcurrentTasks: number;
  autoStart: boolean;
  notifications: boolean;
  darkMode: boolean;
  language: 'en' | 'ru';
  setOutputDirectory: (dir: string) => void;
  setEncoderMode: (mode: 'cpu' | 'gpu-nvenc' | 'gpu-qsv') => void;
  setGpuAcceleration: (enabled: boolean) => void;
  setMaxConcurrentTasks: (count: number) => void;
  setAutoStart: (enabled: boolean) => void;
  setNotifications: (enabled: boolean) => void;
  setDarkMode: (enabled: boolean) => void;
  setLanguage: (lang: 'en' | 'ru') => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  outputDirectory: '',
  encoderMode: 'cpu',
  gpuAcceleration: false,
  maxConcurrentTasks: 2,
  autoStart: false,
  notifications: true,
  darkMode: true,
  language: 'en',
  setOutputDirectory: (dir) => set({ outputDirectory: dir }),
  setEncoderMode: (mode) => set({ encoderMode: mode }),
  setGpuAcceleration: (enabled) => set({ gpuAcceleration: enabled }),
  setMaxConcurrentTasks: (count) => set({ maxConcurrentTasks: count }),
  setAutoStart: (enabled) => set({ autoStart: enabled }),
  setNotifications: (enabled) => set({ notifications: enabled }),
  setDarkMode: (enabled) => set({ darkMode: enabled }),
  setLanguage: (lang) => set({ language: lang }),
}));
