import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useSettingsStore } from '@/store/settingsStore';
import { ipcRenderer } from 'electron';
import { useState } from 'react';

export function SettingsPage() {
  const { t } = useTranslation();
  const {
    outputDirectory,
    encoderMode,
    gpuAcceleration,
    maxConcurrentTasks,
    autoStart,
    notifications,
    darkMode,
    language,
    setOutputDirectory,
    setEncoderMode,
    setGpuAcceleration,
    setMaxConcurrentTasks,
    setAutoStart,
    setNotifications,
    setDarkMode,
    setLanguage,
  } = useSettingsStore();

  const [isSaving, setIsSaving] = useState(false);

  const handleBrowse = async () => {
    const result = await ipcRenderer.invoke('files:selectDirectory');
    if (result && result.filePath) {
      setOutputDirectory(result.filePath);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await ipcRenderer.invoke('settings:save', {
      outputDirectory,
      encoderMode,
      gpuAcceleration,
      maxConcurrentTasks,
      autoStart,
      notifications,
      darkMode,
      language,
    });
    setIsSaving(false);
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('settings.output')}</h3>
              <div className="flex gap-2">
                <Input value={outputDirectory} readOnly placeholder="Output directory" />
                <Button onClick={handleBrowse} variant="outline">
                  {t('settings.browse')}
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('settings.encoding')}</h3>
              <div className="flex items-center justify-between">
                <span>{t('settings.encoderMode')}</span>
                <select
                  value={encoderMode}
                  onChange={(e) =>
                    setEncoderMode(e.target.value as 'cpu' | 'gpu-nvenc' | 'gpu-qsv')
                  }
                  className="border rounded-md px-3 py-2"
                >
                  <option value="cpu">CPU</option>
                  <option value="gpu-nvenc">GPU NVENC</option>
                  <option value="gpu-qsv">GPU QSV</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>{t('settings.gpuAcceleration')}</span>
                <Switch
                  checked={gpuAcceleration}
                  onCheckedChange={setGpuAcceleration}
                />
              </div>
              <div className="flex items-center justify-between">
                <span>{t('settings.maxConcurrentTasks')}</span>
                <Input
                  type="number"
                  className="w-20"
                  value={maxConcurrentTasks}
                  onChange={(e) => setMaxConcurrentTasks(Number(e.target.value))}
                  min={1}
                  max={8}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('settings.general')}</h3>
              <div className="flex items-center justify-between">
                <span>{t('settings.autoStart')}</span>
                <Switch checked={autoStart} onCheckedChange={setAutoStart} />
              </div>
              <div className="flex items-center justify-between">
                <span>{t('settings.notifications')}</span>
                <Switch checked={notifications} onCheckedChange={setNotifications} />
              </div>
              <div className="flex items-center justify-between">
                <span>{t('settings.darkMode')}</span>
                <Switch checked={darkMode} onCheckedChange={setDarkMode} />
              </div>
              <div className="flex items-center justify-between">
                <span>{t('settings.language')}</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as 'en' | 'ru')}
                  className="border rounded-md px-3 py-2"
                >
                  <option value="en">English</option>
                  <option value="ru">Русский</option>
                </select>
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? t('common.loading') : t('settings.saveSettings')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
