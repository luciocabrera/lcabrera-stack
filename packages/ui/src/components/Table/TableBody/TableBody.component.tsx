import * as stylex from '@stylexjs/stylex';

import {
  useGetTableOverscan,
  useGetTableRowHeight,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useGetIsTableGridTabStop } from '#ui/components/Table/contexts/TableFocus/focus/selectors';
import { useTableGroupTree } from '#ui/components/Table/hooks';
import { SpacerRow } from '#ui/components/Table/SpacerRow';
import { TableBodyRows } from '#ui/components/Table/TableBodyRows';
import { TableEmptyState } from '#ui/components/Table/TableEmptyState';
import { useVirtualization } from '#ui/hooks';

import type { TableBodyProps } from './TableBody.types';

import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
  useGetTableTotalLoadedRows,
} from '../contexts/TableData/data/selectors';
import { styles } from './TableBody.stylex';

export const TableBody = ({ tableContainerRef }: TableBodyProps) => {
  const totalLoadedRows = useGetTableTotalLoadedRows();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const rowHeight = useGetTableRowHeight();
  const overscan = useGetTableOverscan();
  const { rows } = useTableGroupTree();
  const isTabStop = useGetIsTableGridTabStop() && rows[0] !== undefined;

  const isLoadingState = isLoading || isLoadingMore;
  const isEmpty = totalLoadedRows === 0 && !isLoadingState;

  const { bottomSpacerHeight, endIndex, offsetY, startIndex, totalHeight } =
    useVirtualization({
      containerRef: tableContainerRef,
      itemHeight: rowHeight,
      overscan,
      totalItems: rows.length,
    });

  if (isEmpty)
    return (
      <tbody data-testid='table-body' {...stylex.props(styles.bodyEmpty)}>
        <TableEmptyState />
      </tbody>
    );

  return (
    <tbody
      data-testid='table-body'
      role='rowgroup'
      tabIndex={isTabStop ? 0 : -1}
      {...stylex.props(styles.body(totalHeight))}
    >
      {offsetY > 0 && <SpacerRow height={offsetY} />}
      <TableBodyRows
        endIndex={endIndex}
        isLoadingState={isLoadingState}
        startIndex={startIndex}
      />
      {bottomSpacerHeight > 0 && <SpacerRow height={bottomSpacerHeight} />}
    </tbody>
  );
};
