import * as stylex from '@stylexjs/stylex';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useGetTableHasPlaceholderRows,
  useGetTableTotalRows,
  useGetTableUnfilteredRows,
} from '../../contexts/TableData/data/selectors';
import { styles } from './TableShownRows.stylex';

export const TableShownRows = () => {
  const { table } = useTranslations();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const totalRows = useGetTableTotalRows();
  const unfilteredRows = useGetTableUnfilteredRows();

  if (isPlaceholder) return;

  return (
    <span data-fixed {...stylex.props(styles.count)}>
      {unfilteredRows === undefined
        ? table.rowCount(totalRows)
        : table.shownRows({ shown: totalRows, total: unfilteredRows })}
    </span>
  );
};
