import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useGetTableDensity } from '../contexts/TableConfig/meta/selectors';
import { useQuickFilterBar } from '../hooks/useQuickFilterBar.hook';
import { TABLE_DENSITY_SCALE } from '../Table.constants';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { TableQuickChoice } from './TableQuickChoice/TableQuickChoice.component';
import { TableQuickDates } from './TableQuickDates/TableQuickDates.component';
import { styles } from './TableQuickFilters.stylex';
import { TableQuickRowCount } from './TableQuickRowCount/TableQuickRowCount.component';
import { TableQuickSearch } from './TableQuickSearch/TableQuickSearch.component';

export const TableQuickFilters = () => {
  const { table } = useTranslations();
  const [hasWritten, setHasWritten] = useState(false);
  const { paddingInline } = TABLE_DENSITY_SCALE[useGetTableDensity()];
  const { controls } = useQuickFilterBar();

  if (controls.length === 0) return;

  const handleWrite = () => {
    setHasWritten(true);
  };

  return (
    <TableOwnControls>
      <search
        aria-label={table.quickFilters}
        {...stylex.props(styles.bar, styles.inset(spacing[paddingInline]))}
      >
        {controls.map(({ column, control, placeholder }) => {
          const { key } = column;

          if (control === 'choice')
            return (
              <TableQuickChoice
                column={column}
                key={key}
                onWrite={handleWrite}
              />
            );
          if (control === 'dates')
            return (
              <TableQuickDates
                column={column}
                key={key}
                onWrite={handleWrite}
              />
            );

          return (
            <TableQuickSearch
              column={column}
              key={key}
              onWrite={handleWrite}
              placeholder={placeholder}
            />
          );
        })}
        <TableQuickRowCount hasWritten={hasWritten} />
      </search>
    </TableOwnControls>
  );
};
