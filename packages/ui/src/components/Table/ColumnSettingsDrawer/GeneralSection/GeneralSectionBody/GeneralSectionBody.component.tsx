import { InfoBox } from '#ui/components/InfoBox';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

export const GeneralSectionBody = () => {
  const translations = useTranslations();
  return <InfoBox>{translations.columnSettings.widthHint}</InfoBox>;
};
