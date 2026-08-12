import { useEffect } from 'react';
import { ipcRenderer } from 'electron';

export function useQueueListener(
  onItemUpdate: (item: any) => void,
  onProgress: (progress: any) => void,
  onComplete: () => void
) {
  useEffect(() => {
    const removeItemUpdate = ipcRenderer.on(
      'queue:item-update',
      (_, item) => onItemUpdate(item)
    );
    const removeProgress = ipcRenderer.on(
      'queue:progress',
      (_, progress) => onProgress(progress)
    );
    const removeComplete = ipcRenderer.on(
      'queue:complete',
      () => onComplete()
    );

    return () => {
      removeItemUpdate();
      removeProgress();
      removeComplete();
    };
  }, [onItemUpdate, onProgress, onComplete]);
}

export function useLicenseListener(onStatusChange: (status: any) => void) {
  useEffect(() => {
    const removeListener = ipcRenderer.on(
      'license:status-change',
      (_, status) => onStatusChange(status)
    );

    return () => removeListener();
  }, [onStatusChange]);
}

export function useSettingsListener(onSettingsChange: (settings: any) => void) {
  useEffect(() => {
    const removeListener = ipcRenderer.on(
      'settings:changed',
      (_, settings) => onSettingsChange(settings)
    );

    return () => removeListener();
  }, [onSettingsChange]);
}
