import { create } from 'zustand';
import type { QueueItem, QueueStatus } from '@video-uniqueizer/shared-types';

interface QueueStore {
  items: QueueItem[];
  status: QueueStatus | null;
  isLoading: boolean;
  
  // Actions
  setItems: (items: QueueItem[]) => void;
  setStatus: (status: QueueStatus) => void;
  addItem: (item: QueueItem) => void;
  updateItem: (id: number, updates: Partial<QueueItem>) => void;
  removeItem: (id: number) => void;
  clearCompleted: () => void;
  setLoading: (loading: boolean) => void;
  
  // IPC calls
  loadQueue: () => Promise<void>;
  startQueue: () => Promise<void>;
  pauseQueue: () => Promise<void>;
  stopQueue: () => Promise<void>;
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  items: [],
  status: null,
  isLoading: false,
  
  setItems: (items) => set({ items }),
  setStatus: (status) => set({ status }),
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  updateItem: (id, updates) => set((state) => ({
    items: state.items.map(item => 
      item.id === id ? { ...item, ...updates } : item
    )
  })),
  removeItem: (id) => set((state) => ({
    items: state.items.filter(item => item.id !== id)
  })),
  clearCompleted: () => set((state) => ({
    items: state.items.filter(item => item.status !== 'completed' && item.status !== 'failed')
  })),
  setLoading: (loading) => set({ isLoading: loading }),
  
  loadQueue: async () => {
    set({ isLoading: true });
    try {
      const [items, status] = await Promise.all([
        window.electronAPI.queue.getItems(),
        window.electronAPI.queue.getStatus()
      ]);
      set({ items, status, isLoading: false });
    } catch (error) {
      console.error('Failed to load queue:', error);
      set({ isLoading: false });
    }
  },
  
  startQueue: async () => {
    await window.electronAPI.queue.start();
  },
  
  pauseQueue: async () => {
    await window.electronAPI.queue.pause();
  },
  
  stopQueue: async () => {
    await window.electronAPI.queue.stop();
  }
}));
