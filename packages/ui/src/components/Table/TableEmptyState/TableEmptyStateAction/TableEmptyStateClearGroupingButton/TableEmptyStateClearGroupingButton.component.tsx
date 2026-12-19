import { Button } from '#ui/components/Button';
import { useClearTableGrouping } from '#ui/components/Table/contexts/TableConfig/grouping/actions';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

export const TableEmptyStateClearGroupingButton = () => {
  const translations = useTranslations();
  const clearGrouping = useClearTableGrouping();

  return (
    <Button onClick={clearGrouping} variant='primary'>
      {translations.table.clearGrouping}
    </Button>
  );
};
