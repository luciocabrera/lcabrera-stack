import { Button } from '#ui/components/Button';
import { useClearTableGrouping } from '#ui/components/Table/contexts/TableConfig/grouping/actions';
import { useLabels } from '#ui/hooks/useLabels.hook';

export const TableEmptyStateClearGroupingButton = () => {
  const labels = useLabels();
  const clearGrouping = useClearTableGrouping();

  return (
    <Button onClick={clearGrouping} variant='primary'>
      {labels.table.clearGrouping}
    </Button>
  );
};
