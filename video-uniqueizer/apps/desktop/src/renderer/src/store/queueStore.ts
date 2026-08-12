import { create } from 'zustand';
import { QueueItem, QueueStatus } from '@video-uniqueizer/shared-types';

interface QueueState {
  items: QueueItem[];
  isProcessing: boolean;
  isPaused: boolean;
  currentItem: QueueItem | null;
  addItem: (item: QueueItem) => void;
  addItems: (items: QueueItem[]) => void;
  removeItem: (id: string) => void;
  clearQueue: () => void;
  updateItem: (id: string, updates: Partial<QueueItem>) => void;
  setProcessing: (processing: boolean) => void;
  setPaused: (paused: boolean) => void;
  setCurrentItem: (item: QueueItem | null) => void;
}

export const useQueueStore = create<QueueState>((set) => ({
  items: [],
  isProcessing: false,
  isPaused: false,
  currentItem: null,
  addItem: (item) =>
    set((state) => ({ items: [...state.items, item] })),
  addItems: (items) =>
    set((state) => ({ items: [...state.items, ...items] })),
  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
  clearQueue: () => set({ items: [] }),
  updateItem: (id, updates) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),
  setProcessing: (processing) => set({ isProcessing: processing }),
  setPaused: (paused) => set({ isPaused: paused }),
  setCurrentItem: (item) => set({ currentItem: item }),
}));
