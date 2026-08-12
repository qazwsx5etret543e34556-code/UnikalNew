import { create } from 'zustand';
import type { LicenseStatus } from '@video-uniqueizer/shared-types';

interface LicenseStore {
  status: LicenseStatus | null;
  isLoading: boolean;
  
  // Actions
  setStatus: (status: LicenseStatus) => void;
  setLoading: (loading: boolean) => void;
  
  // IPC calls
  loadStatus: () => Promise<void>;
  activate: (token: string) => Promise<{ success: boolean; message: string }>;
  deactivate: () => Promise<{ success: boolean; message: string }>;
  getHWID: () => Promise<string>;
}

export const useLicenseStore = create<LicenseStore>((set) => ({
  status: null,
  isLoading: false,
  
  setStatus: (status) => set({ status }),
  setLoading: (loading) => set({ isLoading: loading }),
  
  loadStatus: async () => {
    set({ isLoading: true });
    try {
      const status = await window.electronAPI.license.getStatus();
      set({ status, isLoading: false });
    } catch (error) {
      console.error('Failed to load license status:', error);
      set({ isLoading: false });
    }
  },
  
  activate: async (token) => {
    return await window.electronAPI.license.activate(token);
  },
  
  deactivate: async () => {
    return await window.electronAPI.license.deactivate();
  },
  
  getHWID: async () => {
    return await window.electronAPI.license.getHWID();
  }
}));
