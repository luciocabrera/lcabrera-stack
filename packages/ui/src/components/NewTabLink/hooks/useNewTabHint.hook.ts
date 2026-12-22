import { useTranslations } from '#ui/hooks/useTranslations.hook';

export const useNewTabHint = (hint?: string) => {
  const { navigation } = useTranslations();

  return hint ?? navigation.opensInNewTab;
};
