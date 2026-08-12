import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import { ipcRenderer } from 'electron';

export function LicensePage() {
  const { t } = useTranslation();
  const [licenseKey, setLicenseKey] = useState('');
  const [status, setStatus] = useState<'activated' | 'deactivated'>('activated');

  // STUB MODE: Always activated
  const isActivated = true;

  const handleActivate = async () => {
    // STUB: Always succeeds
    setStatus('activated');
  };

  const handleDeactivate = async () => {
    // STUB: Show deactivated but will reactivate on restart
    setStatus('deactivated');
  };

  return (
    <div className="container mx-auto p-6 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>{t('license.title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isActivated ? (
            <div className="text-center space-y-4">
              <div className="text-green-500 text-4xl">✓</div>
              <h3 className="text-xl font-semibold">{t('license.activated')}</h3>
              <p className="text-muted-foreground">
                {t('license.status')}: {t('license.valid')}
              </p>
              <Button onClick={handleDeactivate} variant="outline">
                {t('license.deactivate')}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t('license.licenseKey')}
                </label>
                <input
                  type="text"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  placeholder={t('license.enterKey')}
                  className="w-full border rounded-md px-3 py-2"
                />
              </div>
              <Button onClick={handleActivate} className="w-full">
                {t('license.activate')}
              </Button>
            </div>
          )}

          <div className="mt-6 pt-6 border-t">
            <h4 className="font-semibold mb-2">{t('license.device')}</h4>
            <p className="text-sm text-muted-foreground">
              HWID: {ipcRenderer.invoke('license:getHWID').then(r => r).catch(() => 'N/A')}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
