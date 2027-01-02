import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetTableTitleSingular } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useGetTableDataError } from '#ui/components/Table/contexts/TableData/data/selectors';
import { useActiveFilters } from '#ui/components/Table/TableEmptyState/useActiveFilters.hook';
import { toTableEmptyStateNotice } from '#ui/components/Table/TableEmptyState/utils/toTableEmptyStateNotice.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from './TableEmptyStateMessage.stylex';

export const TableEmptyStateMessage = () => {
  const translations = useTranslations();
  const error = useGetTableDataError();
  const titleSingular = useGetTableTitleSingular();
  const { emptyNotice, emptySearch } = use(TablePresentationContext);
  const { hasFilters, hasReversedRange, searchText } = useActiveFilters();

  const refusedColumnKey =
    error?.kind === 'grouping-refused' ? error.column : undefined;
  const refusedColumn = useGetNormalizedColumn<Record<string, unknown>>(
    refusedColumnKey ?? '',
  );

  const { message, title } = toTableEmptyStateNotice({
    columnName: refusedColumn?.label ?? refusedColumnKey,
    emptyNotice,
    emptySearchMessage: emptySearch.message,
    error,
    hasFilters,
    hasReversedRange,
    searchText,
    titleSingular,
    translations: translations.table,
  });

  return (
    <>
      <h3 {...stylex.props(styles.title)}>{title}</h3>
      <p {...stylex.props(styles.message)}>{message}</p>
    </>
  );
};
