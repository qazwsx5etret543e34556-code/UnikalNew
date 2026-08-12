import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useEffectsStore } from '@/store/presetStore';
import { EffectKey } from '@video-uniqueizer/shared-types';

const effectCategories = {
  video: ['brightness', 'contrast', 'sharpness', 'saturation', 'hue', 'colorBalance'],
  transform: ['speed', 'resolution', 'zoom', 'rotate', 'flipHorizontal', 'flipVertical'],
  overlay: ['noise', 'blur', 'sticker', 'backgroundAudio', 'startImage', 'baitVideo', 'transparentSquare', 'backgroundReplace'],
  audio: ['multiplier', 'metadataClean', 'audioPitchShift', 'audioVolume'],
};

const effectLabels: Record<string, string> = {
  brightness: 'effects.brightness',
  contrast: 'effects.contrast',
  sharpness: 'effects.sharpness',
  saturation: 'effects.saturation',
  hue: 'effects.hue',
  colorBalance: 'effects.colorBalance',
  speed: 'effects.speed',
  resolution: 'effects.resolution',
  zoom: 'effects.zoom',
  rotate: 'effects.rotate',
  flipHorizontal: 'effects.flipHorizontal',
  flipVertical: 'effects.flipVertical',
  noise: 'effects.noise',
  blur: 'effects.blur',
  sticker: 'effects.sticker',
  backgroundAudio: 'effects.backgroundAudio',
  startImage: 'effects.startImage',
  baitVideo: 'effects.baitVideo',
  transparentSquare: 'effects.transparentSquare',
  backgroundReplace: 'effects.backgroundReplace',
  multiplier: 'effects.multiplier',
  metadataClean: 'effects.metadataClean',
  audioPitchShift: 'effects.audioPitchShift',
  audioVolume: 'effects.audioVolume',
};

export function PresetsPage() {
  const { t } = useTranslation();
  const { effects, setEffect, resetEffects } = useEffectsStore();

  const renderEffectControl = (key: EffectKey) => {
    const effect = effects[key];
    return (
      <div key={key} className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <Switch
            checked={effect.enabled}
            onCheckedChange={(checked) =>
              setEffect(key, { ...effect, enabled: checked })
            }
          />
          <span className="text-sm">{t(effectLabels[key])}</span>
        </div>
        {effect.enabled && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Min:</span>
              <Input
                type="number"
                className="w-20 h-8"
                value={effect.min}
                onChange={(e) =>
                  setEffect(key, { ...effect, min: Number(e.target.value) })
                }
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Max:</span>
              <Input
                type="number"
                className="w-20 h-8"
                value={effect.max}
                onChange={(e) =>
                  setEffect(key, { ...effect, max: Number(e.target.value) })
                }
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('effects.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(effectCategories).map(([category, effects]) => (
              <div key={category}>
                <h3 className="text-lg font-semibold mb-3">
                  {t(`effects.${category}`)}
                </h3>
                <div className="space-y-2">
                  {effects.map((effectKey) => renderEffectControl(effectKey as EffectKey))}
                </div>
              </div>
            ))}
          </div>
          <Button onClick={resetEffects} variant="outline" className="mt-4">
            Reset to Defaults
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
