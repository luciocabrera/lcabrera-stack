import { Checkbox } from '#ui/components/Checkbox';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { TableCheckDisplayProps } from './TableCheckDisplay.types';

export const TableCheckDisplay = ({
  label: columnLabel,
  value,
}: TableCheckDisplayProps) => {
  const labels = useLabels();
  const isChecked = Boolean(value);
  let label = isChecked ? labels.table.checked : labels.table.unchecked;
  if (columnLabel) {
    label = `${columnLabel}: ${isChecked ? labels.common.yes : labels.common.no}`;
  }

  return (
    <Checkbox
      aria-label={label}
      dataTestId='table-check-display-icon'
      isChecked={isChecked}
      isDisabled
      isReadOnly
      tabIndex={-1}
    />
  );
};
