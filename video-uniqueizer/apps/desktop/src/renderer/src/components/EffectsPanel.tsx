import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import type { EffectConfig, EffectsConfig } from '@video-uniqueizer/shared-types';

interface EffectsPanelProps {
  effects: EffectsConfig;
  onChange: (effects: EffectsConfig) => void;
}

const effectLabels: Record<keyof EffectsConfig, string> = {
  brightness: 'Brightness',
  contrast: 'Contrast',
  sharpness: 'Sharpness',
  saturation: 'Saturation',
  hue: 'Hue',
  colorBalance: 'Color Balance',
  speed: 'Speed',
  resolution: 'Resolution',
  zoom: 'Zoom',
  rotate: 'Rotate',
  flipHorizontal: 'Flip Horizontal',
  flipVertical: 'Flip Vertical',
  noise: 'Noise',
  blur: 'Blur',
  sticker: 'Sticker',
  backgroundAudio: 'Background Audio',
  startImage: 'Start Image',
  baitVideo: 'Bait Video',
  transparentSquare: 'Transparent Square',
  backgroundReplace: 'Background Replace',
  multiplier: 'Multiplier',
  metadataClean: 'Metadata Clean',
  audioPitchShift: 'Audio Pitch Shift',
  audioVolume: 'Audio Volume',
};

const EffectsPanel: React.FC<EffectsPanelProps> = ({ effects, onChange }) => {
  const { t } = useTranslation();

  const handleToggle = (effectKey: keyof EffectsConfig, enabled: boolean) => {
    onChange({
      ...effects,
      [effectKey]: {
        ...effects[effectKey],
        enabled,
      },
    });
  };

  const handleMinChange = (effectKey: keyof EffectsConfig, min: number) => {
    const effect = effects[effectKey];
    onChange({
      ...effects,
      [effectKey]: {
        ...effect,
        min,
        max: Math.max(min, effect.max),
      },
    });
  };

  const handleMaxChange = (effectKey: keyof EffectsConfig, max: number) => {
    const effect = effects[effectKey];
    onChange({
      ...effects,
      [effectKey]: {
        ...effect,
        max,
        min: Math.min(max, effect.min),
      },
    });
  };

  const renderEffectControl = (effectKey: keyof EffectsConfig) => {
    const effect = effects[effectKey];
    const label = effectLabels[effectKey];

    return (
      <div key={effectKey} className="mb-4 p-3 border rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <Label className="font-medium">{t(`effects.${label.toLowerCase().replace(/\s+/g, '_')}`)}</Label>
          <Switch
            checked={effect.enabled}
            onCheckedChange={(checked) => handleToggle(effectKey, checked)}
          />
        </div>
        {effect.enabled && (
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Min: {effect.min}</span>
                <span>Max: {effect.max}</span>
              </div>
              <div className="flex gap-4 mt-1">
                <div className="flex-1">
                  <Slider
                    value={[effect.min]}
                    min={effect.min === 0 ? -100 : effect.min - 50}
                    max={effect.max}
                    step={1}
                    onValueChange={([val]) => handleMinChange(effectKey, val)}
                  />
                </div>
                <div className="flex-1">
                  <Slider
                    value={[effect.max]}
                    min={effect.min}
                    max={effect.max === 100 ? 200 : effect.max + 50}
                    step={1}
                    onValueChange={([val]) => handleMaxChange(effectKey, val)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('effects.title')}</CardTitle>
      </CardHeader>
      <CardContent className="max-h-[60vh] overflow-y-auto">
        {(Object.keys(effects) as Array<keyof EffectsConfig>).map(renderEffectControl)}
      </CardContent>
    </Card>
  );
};

export default EffectsPanel;
