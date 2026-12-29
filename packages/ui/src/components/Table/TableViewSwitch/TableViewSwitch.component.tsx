import type { ChangeEvent } from 'react';

import { use, useId } from 'react';

import { Select } from '#ui/components/Select';
import { Text } from '#ui/components/Text';
import { useSetGlobalTableView } from '#ui/contexts/GlobalSettingsContext/actions';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableViewSwitchProps } from './TableViewSwitch.types';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { useTableView } from '../hooks/useTableView.hook';
import { TABLE_VIEW_MODES } from '../Table.constants';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { isTableViewMode } from '../utils/isTableViewMode.util';
import { styles } from './TableViewSwitch.stylex';

export const TableViewSwitch = ({ viewSwitchKey }: TableViewSwitchProps) => {
  const selectId = useId();
  const { table } = useTranslations();
  const { viewMode } = use(TablePresentationContext);
  const view = useTableView();
  const setView = useSetGlobalTableView();

  const handleChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    const { value } = target;
    const isOwnChoice = isTableViewMode(value) && value !== viewMode;

    setView({ key: viewSwitchKey, view: isOwnChoice ? value : undefined });
  };

  return (
    <TableOwnControls>
      <Text
        as='label'
        customStylex={styles.label}
        htmlFor={selectId}
        size='sm'
        weight='medium'
      >
        {table.viewMode}
      </Text>
      <Select
        customStylex={styles.select}
        id={selectId}
        onChange={handleChange}
        options={TABLE_VIEW_MODES.map((mode) => ({
          label: table.viewModes[mode],
          value: mode,
        }))}
        value={view}
      />
    </TableOwnControls>
  );
};
