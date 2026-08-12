import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useQueueStore } from '@/store/queueStore';
import { QueueStatus } from '@video-uniqueizer/shared-types';
import { ipcRenderer } from 'electron';
import { Play, Pause, StopCircle, Trash2, Plus } from 'lucide-react';

export function QueuePage() {
  const { t } = useTranslation();
  const { items, isProcessing, isPaused, clearQueue, updateItem } = useQueueStore();

  const handleAddFiles = async () => {
    const result = await ipcRenderer.invoke('files:select');
    if (result && result.filePaths) {
      await ipcRenderer.invoke('queue:add', result.filePaths);
    }
  };

  const handleStart = () => ipcRenderer.invoke('queue:start');
  const handlePause = () => ipcRenderer.invoke('queue:pause');
  const handleResume = () => ipcRenderer.invoke('queue:resume');
  const handleStop = () => ipcRenderer.invoke('queue:stop');
  const handleClear = () => {
    clearQueue();
    ipcRenderer.invoke('queue:clear');
  };

  const getStatusColor = (status: QueueStatus) => {
    switch (status) {
      case 'pending': return 'text-yellow-500';
      case 'processing': return 'text-blue-500';
      case 'completed': return 'text-green-500';
      case 'failed': return 'text-red-500';
      case 'paused': return 'text-orange-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('queue.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Button onClick={handleAddFiles} variant="default">
              <Plus className="w-4 h-4 mr-2" />
              {t('queue.addFiles')}
            </Button>
            {!isProcessing ? (
              <Button onClick={handleStart} variant="default">
                <Play className="w-4 h-4 mr-2" />
                {t('queue.startProcessing')}
              </Button>
            ) : !isPaused ? (
              <Button onClick={handlePause} variant="secondary">
                <Pause className="w-4 h-4 mr-2" />
                {t('queue.pauseProcessing')}
              </Button>
            ) : (
              <Button onClick={handleResume} variant="default">
                <Play className="w-4 h-4 mr-2" />
                {t('queue.resumeProcessing')}
              </Button>
            )}
            <Button onClick={handleStop} variant="destructive" disabled={!isProcessing}>
              <StopCircle className="w-4 h-4 mr-2" />
              {t('queue.stopProcessing')}
            </Button>
            <Button onClick={handleClear} variant="outline">
              <Trash2 className="w-4 h-4 mr-2" />
              {t('queue.clearQueue')}
            </Button>
          </div>

          {items.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">{t('queue.noFiles')}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>{t('queue.progress')}</TableHead>
                  <TableHead>{t('queue.eta')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.inputPath}</TableCell>
                    <TableCell className={getStatusColor(item.status)}>
                      {t(`queue.status.${item.status}`)}
                    </TableCell>
                    <TableCell>
                      <div className="w-full bg-secondary rounded-full h-2.5">
                        <div
                          className="bg-primary h-2.5 rounded-full"
                          style={{ width: `${item.progress || 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(item.progress || 0)}%
                      </span>
                    </TableCell>
                    <TableCell>{item.eta || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
