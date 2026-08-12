import { useEffect } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import i18n from '../i18n';

export function useLanguage() {
  const { settings, loadSettings, updateSetting } = useSettingsStore();

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (settings?.language) {
      i18n.changeLanguage(settings.language);
    }
  }, [settings?.language]);

  const changeLanguage = async (lang: string) => {
    await updateSetting('language', lang);
    await i18n.changeLanguage(lang);
  };

  return {
    currentLanguage: settings?.language || 'ru',
    changeLanguage
  };
}
