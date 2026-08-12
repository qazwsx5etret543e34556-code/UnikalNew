import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Trash2, Play, Pause, StopCircle, CheckCircle, XCircle, Clock } from 'lucide-react';
import type { QueueItem, QueueStatus } from '@video-uniqueizer/shared-types';
import { cn } from '../lib/utils';

interface QueueState {
  items: QueueItem[];
  status: QueueStatus;
  stats: { completed: number; failed: number };
}

async function getQueueState(): Promise<QueueState> {
  return (await window.electronAPI.invoke('queue:get-state')) as QueueState;
}

export default function QueuePage() {
  const queryClient = useQueryClient();
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  const { data: queueState, isLoading } = useQuery<QueueState>({
    queryKey: ['queue'],
    queryFn: getQueueState,
    refetchInterval: 1000, // Update every second
  });

  const addFilesMutation = useMutation({
    mutationFn: async () => {
      const result = await window.electronAPI.invoke('files:select', {
        multiSelections: true,
      });
      
      if (!result.canceled && result.filePaths.length > 0) {
        for (const filePath of result.filePaths) {
          const item: QueueItem = {
            id: `item-${Date.now()}-${Math.random()}`,
            inputPath: filePath,
            outputPath: filePath.replace(/\.[^/.]+$/, '_unique.mp4'),
            presetId: 'default',
            status: 'pending',
            progress: 0,
          };
          await window.electronAPI.invoke('queue:add-item', item);
        }
        setSelectedFiles([]);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      toast.success('Files added to queue');
    },
  });

  const startMutation = useMutation({
    mutationFn: () => window.electronAPI.invoke('queue:start'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      toast.info('Processing started');
    },
  });

  const stopMutation = useMutation({
    mutationFn: () => window.electronAPI.invoke('queue:stop'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      toast.info('Processing stopped');
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => window.electronAPI.invoke('queue:clear'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      toast.success('Queue cleared');
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => window.electronAPI.invoke('queue:remove-item', itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
    },
  });

  const getStatusIcon = (status: QueueItem['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'processing':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Processing Queue</h2>
        
        <div className="flex gap-2">
          <button
            onClick={() => addFilesMutation.mutate()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
          >
            <Plus className="h-5 w-5" />
            Add Files
          </button>

          {queueState?.status === 'running' ? (
            <>
              <button
                onClick={() => stopMutation.mutate()}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition-colors"
              >
                <StopCircle className="h-5 w-5" />
                Stop
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => startMutation.mutate()}
                disabled={!queueState?.items.length}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md transition-colors disabled:opacity-50"
              >
                <Play className="h-5 w-5" />
                Start
              </button>
            </>
          )}

          <button
            onClick={() => clearMutation.mutate()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors"
          >
            <Trash2 className="h-5 w-5" />
            Clear
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-gray-400 text-sm">Total Items</p>
          <p className="text-2xl font-bold">{queueState?.items.length || 0}</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-gray-400 text-sm">Completed</p>
          <p className="text-2xl font-bold text-green-400">{queueState?.stats.completed || 0}</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-gray-400 text-sm">Failed</p>
          <p className="text-2xl font-bold text-red-400">{queueState?.stats.failed || 0}</p>
        </div>
      </div>

      {/* Queue Items */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left">File</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Progress</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {queueState?.items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  No items in queue. Add files to start processing.
                </td>
              </tr>
            ) : (
              queueState?.items.map((item) => (
                <tr key={item.id} className="border-t border-gray-700">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium truncate max-w-xs">
                        {item.inputPath.split(/[/\\]/).pop()}
                      </p>
                      {item.error && (
                        <p className="text-sm text-red-400">{item.error}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.status)}
                      <span className="capitalize">{item.status}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="w-48 bg-gray-700 rounded-full h-2">
                      <div
                        className={cn(
                          'h-2 rounded-full transition-all',
                          item.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                        )}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{item.progress}%</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => removeItemMutation.mutate(item.id)}
                      className="p-1 hover:bg-gray-600 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-gray-400" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
