import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SelectAllOptionProps } from './SelectAllOption.types';

import { SelectOption } from '../SelectOption';

export const SelectAllOption = ({
  isAllSelected,
  onSelectAll,
  ...rowProps
}: SelectAllOptionProps) => {
  const translations = useTranslations();

  return (
    <SelectOption
      {...rowProps}
      isSelected={isAllSelected}
      onToggle={onSelectAll}
      option={
        isAllSelected
          ? translations.select.deselectAll
          : translations.select.selectAll
      }
    />
  );
};
