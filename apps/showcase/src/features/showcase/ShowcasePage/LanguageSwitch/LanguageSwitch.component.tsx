import { useLanguage } from '@lcabrera/ui';
import { Button } from '@lcabrera/ui/components/Button';

import { loadTranslations } from '@/i18n/translations';

export const LanguageSwitch = () => {
  const { language, setLanguage } = useLanguage();
  const isSpanish = language === 'es';
  const nextLanguage = isSpanish ? 'en' : 'es';

  const switchLanguage = async () => {
    await loadTranslations(nextLanguage);
    setLanguage(nextLanguage);
  };

  return (
    <Button
      onClick={() => {
        void switchLanguage();
      }}
      variant='ghost'
    >
      {isSpanish ? 'English' : 'Español'}
    </Button>
  );
};
