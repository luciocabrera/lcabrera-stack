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

  if (unfilteredRows === undefined)
    return (
      <span data-fixed {...stylex.props(styles.count)}>
        {table.rowCount(totalRows)}
      </span>
    );

  const counts = { shown: totalRows, total: unfilteredRows };

  return (
    <span data-fixed {...stylex.props(styles.count)}>
      <span {...stylex.props(styles.long)}>{table.shownRows(counts)}</span>
      <span {...stylex.props(styles.short)}>
        {table.shownRowsShort(counts)}
      </span>
    </span>
  );
};
