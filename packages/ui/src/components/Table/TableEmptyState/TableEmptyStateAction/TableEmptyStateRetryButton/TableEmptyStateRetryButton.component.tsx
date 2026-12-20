import { useRevalidator } from 'react-router';

import { Button } from '#ui/components/Button';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

export const TableEmptyStateRetryButton = () => {
  const translations = useTranslations();
  const { revalidate } = useRevalidator();

  return (
    <Button onClick={revalidate} variant='primary'>
      {translations.table.retry}
    </Button>
  );
};
