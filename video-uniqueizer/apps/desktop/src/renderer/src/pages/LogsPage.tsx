import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLogsStore } from '@/store/logsStore';
import { ipcRenderer } from 'electron';
import { Trash2, Download } from 'lucide-react';

export function LogsPage() {
  const { t } = useTranslation();
  const { logs, clearLogs } = useLogsStore();

  const handleClear = () => clearLogs();

  const handleExport = async () => {
    const logText = logs
      .map((log) => `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.message}`)
      .join('\n');
    
    await ipcRenderer.invoke('logs:export', logText);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'text-blue-500';
      case 'warn': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      case 'debug': return 'text-gray-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>{t('logs.title')}</CardTitle>
            <div className="flex gap-2">
              <Button onClick={handleExport} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                {t('logs.exportLogs')}
              </Button>
              <Button onClick={handleClear} variant="outline" size="sm">
                <Trash2 className="w-4 h-4 mr-2" />
                {t('logs.clearLogs')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No logs available</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('logs.timestamp')}</TableHead>
                  <TableHead>{t('logs.level.level')}</TableHead>
                  <TableHead>{t('logs.message')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs">
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell className={getLevelColor(log.level)}>
                      {t(`logs.level.${log.level}`)}
                    </TableCell>
                    <TableCell className="max-w-md truncate">{log.message}</TableCell>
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
