import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import {
  useHasTableCards,
  useHasTableRowLines,
  useSyncTableGroupExpansion,
  useTableGridFocus,
  useTableGroupTree,
} from '#ui/components/Table/hooks';
import { composeTableGridFocusProps } from '#ui/components/Table/utils/composeTableGridFocusProps.util';
import { resolveTableSemantics } from '#ui/components/Table/utils/resolveTableSemantics.util';

import type { TableBaseProps } from './TableBase.types';

import {
  useGetTableDensity,
  useGetTableHasColumnLines,
  useGetTableHeaderDensity,
  useGetTableIsBordered,
  useGetTableIsStriped,
  useGetTableTitlePlural,
} from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import {
  useGetTableHasMore,
  useGetTableIsLoading,
  useGetTableTotalRows,
} from '../contexts/TableData/data/selectors';
import { TABLE_DENSITY_SCALE } from '../Table.constants';
import { TableFooter } from '../TableFooter/TableFooter.component';
import { tableStyles } from './TableBase.stylex';

export const TableBase = <TData extends Record<string, unknown>, TResponse>({
  children,
  customStylex,
  footer,
  ...rest
}: TableBaseProps<TData, TResponse>) => {
  const body = TABLE_DENSITY_SCALE[useGetTableDensity()];
  const header = TABLE_DENSITY_SCALE[useGetTableHeaderDensity()];
  const hasCards = useHasTableCards();
  const hasRowLines = useHasTableRowLines();
  const hasMore = useGetTableHasMore();
  const hasColumnLines = useGetTableHasColumnLines();
  const isBordered = useGetTableIsBordered();
  const isStriped = useGetTableIsStriped();
  const title = useGetTableTitlePlural();
  const totalRows = useGetTableTotalRows();
  const isLoading = useGetTableIsLoading();
  const { isTreeGrid, rows } = useTableGroupTree<TData>();
  const gridFocusProps = useTableGridFocus<TData>({
    hasRows: rows[0] !== undefined,
  });
  const { layout } = use(TablePresentationContext);

  useSyncTableGroupExpansion<TData>();

  return (
    <table
      aria-label={title}
      data-striped={isStriped}
      data-testid='table'
      {...rest}
      {...resolveTableSemantics({
        gridFocusProps: composeTableGridFocusProps({
          grid: gridFocusProps,
          tableProps: rest,
        }),
        hasFooter: footer !== undefined,
        hasUnloadedRows: hasMore && !hasRowLines,
        isLoading,
        isTreeGrid,
        layout,
        totalRows: isTreeGrid ? rows.length : totalRows,
      })}
      {...stylex.props(
        tableStyles.base,
        tableStyles.density({ body, header }),
        hasColumnLines ? tableStyles.lines.shown : tableStyles.lines.hidden,
        hasCards && tableStyles.cards.table,
        hasCards && hasColumnLines && tableStyles.cards.lines,
        !isBordered && tableStyles.variants.borderless,
        customStylex,
      )}
    >
      {children}
      {footer !== undefined && <TableFooter>{footer}</TableFooter>}
    </table>
  );
};
