import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableViewOptionsProps } from './TableViewOptions.types';

import { TABLE_VIEW_MODES } from '../../Table.constants';

export const TableViewOptions = ({
  headingId,
  isDisabled,
  onChange,
  view,
}: TableViewOptionsProps) => {
  const { table } = useTranslations();

  return (
    <RadioOptionGroup
      aria-labelledby={headingId}
      isDisabled={isDisabled}
      layout='list'
      name={headingId}
      onChange={onChange}
      options={TABLE_VIEW_MODES.map((mode) => ({
        description: table.viewModeHints[mode],
        label: table.viewModes[mode],
        value: mode,
      }))}
      value={view}
    />
  );
};
