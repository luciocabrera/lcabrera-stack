import * as stylex from '@stylexjs/stylex';

import {
  useGetTableOverscan,
  useGetTableRowHeight,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTableGroupTree } from '#ui/components/Table/hooks';
import { useIsTableEmpty } from '#ui/components/Table/hooks/useIsTableEmpty.hook';
import { holdCellControls } from '#ui/components/Table/hooks/utils/holdCellControls.service';
import { SpacerRow } from '#ui/components/Table/SpacerRow';
import { TableBodyRows } from '#ui/components/Table/TableBodyRows';
import { TableEmptyState } from '#ui/components/Table/TableEmptyState';
import { useRestorableVirtualization } from '#ui/hooks/useRestorableVirtualization.hook';

import type { TableBodyProps } from './TableBody.types';

import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
  useGetTableTotalLoadedRows,
} from '../contexts/TableData/data/selectors';
import { styles } from './TableBody.stylex';

export const TableBody = ({
  restoredScroll,
  tableContainerRef,
}: TableBodyProps) => {
  const totalLoadedRows = useGetTableTotalLoadedRows();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const rowHeight = useGetTableRowHeight();
  const overscan = useGetTableOverscan();
  const { rows } = useTableGroupTree();

  const isLoadingState = isLoading || isLoadingMore;
  const isEmpty = useIsTableEmpty({
    hasNoRows: totalLoadedRows === 0,
    isLoading: isLoadingState,
  });

  const { bottomSpacerHeight, endIndex, offsetY, startIndex, totalHeight } =
    useRestorableVirtualization({
      containerRef: tableContainerRef,
      itemHeight: rowHeight,
      overscan,
      restoredScroll,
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
      ref={holdCellControls}
      role='rowgroup'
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
