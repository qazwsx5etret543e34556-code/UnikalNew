import { create } from 'zustand';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
}

interface LogsState {
  logs: LogEntry[];
  addLog: (entry: Omit<LogEntry, 'id'>) => void;
  clearLogs: () => void;
}

export const useLogsStore = create<LogsState>((set) => ({
  logs: [],
  addLog: (entry) =>
    set((state) => ({
      logs: [
        ...state.logs,
        { ...entry, id: crypto.randomUUID() },
      ],
    })),
  clearLogs: () => set({ logs: [] }),
}));
