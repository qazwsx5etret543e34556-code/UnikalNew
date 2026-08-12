import { useToast } from 'sonner';
import { useTranslation } from 'react-i18next';

export function useToasts() {
  const toast = useToast();
  const { t } = useTranslation();

  const showFileAdded = (count: number = 1) => {
    if (count === 1) {
      toast.success(t('toasts.fileAdded'));
    } else {
      toast.success(t('toasts.filesAdded', { count }));
    }
  };

  const showEncodingStarted = () => {
    toast.info(t('toasts.encodingStarted'));
  };

  const showEncodingCompleted = () => {
    toast.success(t('toasts.encodingCompleted'));
  };

  const showEncodingFailed = (error?: string) => {
    toast.error(error || t('toasts.encodingFailed'));
  };

  const showPresetSaved = () => {
    toast.success(t('toasts.presetSaved'));
  };

  const showPresetDeleted = () => {
    toast.success(t('toasts.presetDeleted'));
  };

  const showSettingsSaved = () => {
    toast.success(t('toasts.settingsSaved'));
  };

  const showError = (message: string) => {
    toast.error(message);
  };

  return {
    showFileAdded,
    showEncodingStarted,
    showEncodingCompleted,
    showEncodingFailed,
    showPresetSaved,
    showPresetDeleted,
    showSettingsSaved,
    showError
  };
}
