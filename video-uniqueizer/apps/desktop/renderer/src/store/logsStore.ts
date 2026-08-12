import { create } from 'zustand';

interface LogEntry {
  id: number;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
}

interface LogsStore {
  logs: LogEntry[];
  filterLevel: 'all' | 'info' | 'warn' | 'error' | 'debug';
  
  // Actions
  setLogs: (logs: LogEntry[]) => void;
  addLog: (log: LogEntry) => void;
  clearLogs: () => void;
  setFilterLevel: (level: 'all' | 'info' | 'warn' | 'error' | 'debug') => void;
  
  // Getters
  filteredLogs: () => LogEntry[];
}

export const useLogsStore = create<LogsStore>((set, get) => ({
  logs: [],
  filterLevel: 'all',
  
  setLogs: (logs) => set({ logs }),
  addLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
  clearLogs: () => set({ logs: [] }),
  setFilterLevel: (level) => set({ filterLevel: level }),
  
  filteredLogs: () => {
    const { logs, filterLevel } = get();
    if (filterLevel === 'all') return logs;
    return logs.filter(log => log.level === filterLevel);
  }
}));
