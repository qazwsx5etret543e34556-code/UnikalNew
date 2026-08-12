import { useEffect } from 'react';
import { useQueueStore } from '../store/queueStore';

export function useQueueUpdates() {
  const { loadQueue, updateItem } = useQueueStore();

  useEffect(() => {
    // Initial load
    loadQueue();

    // Set up polling for queue updates (in production, use IPC events)
    const interval = setInterval(() => {
      loadQueue();
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [loadQueue]);
}
