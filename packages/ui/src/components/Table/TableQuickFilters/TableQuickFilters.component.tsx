import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useGetColumns } from '../contexts/TableConfig/columns/selectors';
import { useGetTableDensity } from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { TABLE_DENSITY_SCALE } from '../Table.constants';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { getSearchColumns } from './getSearchColumns.util';
import { styles } from './TableQuickFilters.stylex';
import { TableQuickSearch } from './TableQuickSearch/TableQuickSearch.component';

export const TableQuickFilters = () => {
  const { quickFilters } = use(TablePresentationContext);
  const { table } = useTranslations();
  const columns = useGetColumns<Record<string, unknown>>();
  const { paddingInline } = TABLE_DENSITY_SCALE[useGetTableDensity()];
  const searches = getSearchColumns({ columns, quickFilters });

  if (searches.length === 0) return;

  return (
    <TableOwnControls>
      <search
        aria-label={table.quickFilters}
        {...stylex.props(styles.bar, styles.inset(spacing[paddingInline]))}
      >
        {searches.map(({ column, placeholder }) => (
          <TableQuickSearch
            column={column}
            key={column.key}
            placeholder={placeholder}
          />
        ))}
      </search>
    </TableOwnControls>
  );
};
