import { use } from 'react';

import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { Text } from '#ui/components/Text';
import { useSetGlobalTableView } from '#ui/contexts/GlobalSettingsContext/actions';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableViewOptionsProps } from './TableViewOptions.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { useTableView } from '../../hooks/useTableView.hook';
import { TABLE_VIEW_MODES } from '../../Table.constants';
import { styles } from '../TableSettingsMenu.stylex';

export const TableViewOptions = ({
  headingId,
  viewSwitchKey,
}: TableViewOptionsProps) => {
  const { table } = useTranslations();
  const { viewMode } = use(TablePresentationContext);
  const view = useTableView();
  const setView = useSetGlobalTableView();

  return (
    <>
      <Text
        as='div'
        customStylex={styles.heading}
        id={headingId}
        size='sm'
        weight='semibold'
      >
        {table.viewMode}
      </Text>
      <RadioOptionGroup
        aria-labelledby={headingId}
        layout='list'
        name={`${headingId}-view`}
        onChange={(picked) => {
          setView({
            key: viewSwitchKey,
            view: picked === viewMode ? undefined : picked,
          });
        }}
        options={TABLE_VIEW_MODES.map((mode) => ({
          description: table.viewModeHints[mode],
          label: table.viewModes[mode],
          value: mode,
        }))}
        value={view}
      />
    </>
  );
};
