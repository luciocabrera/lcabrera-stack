import { useRevalidator } from 'react-router';

import { Button } from '#ui/components/Button';
import { useLabels } from '#ui/hooks/useLabels.hook';

export const TableEmptyStateRetryButton = () => {
  const labels = useLabels();
  const { revalidate } = useRevalidator();

  return (
    <Button onClick={revalidate} variant='primary'>
      {labels.table.retry}
    </Button>
  );
};
