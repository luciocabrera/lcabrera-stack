import { Checkbox } from '#ui/components/Checkbox';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableCheckDisplayProps } from './TableCheckDisplay.types';

export const TableCheckDisplay = ({
  label: columnLabel,
  value,
}: TableCheckDisplayProps) => {
  const translations = useTranslations();
  const isChecked = Boolean(value);
  let label = isChecked
    ? translations.table.checked
    : translations.table.unchecked;
  if (columnLabel) {
    label = `${columnLabel}: ${isChecked ? translations.common.yes : translations.common.no}`;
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
