import { use } from 'react';

import { resolveTableCellCalls } from '#ui/components/Table/cellRenderers/resolveTableCellCalls.util';
import { useTableCellRendering } from '#ui/components/Table/contexts/TableCellRendering/useTableCellRendering.hook';
import { useWarnUnresolvedTableCellCalls } from '#ui/components/Table/contexts/TableCellRendering/useWarnUnresolvedTableCellCalls.hook';
import {
  useGetColumns,
  useGetColumnSizing,
  useGetPinnedColumnOffsets,
  useGetPinnedColumnPartition,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import {
  useGetTableGroupingKeys,
  useGetTableGroupingPeriods,
} from '#ui/components/Table/contexts/TableConfig/grouping/selectors';
import {
  useGetTableIsStriped,
  useGetTableLocale,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { TableGridEntryContext } from '#ui/components/Table/contexts/TableFocus/TableGridEntryContext.context';
import {
  useHasTableCards,
  useTableGroupTree,
} from '#ui/components/Table/hooks';
import { createRenderTableBodyCell } from '#ui/components/Table/TableBody/utils/createRenderTableBodyCell.util';
import { renderTableBodyPinnedGroup } from '#ui/components/Table/TableBody/utils/renderTableBodyPinnedGroup.util';
import { TableRow } from '#ui/components/Table/TableRow';
import { getTableGroupRowSummary } from '#ui/components/Table/utils';
import { hasTableStructuralMarker } from '#ui/components/Table/utils/hasTableStructuralMarker.util';
import { resolveCarriedGroupKeys } from '#ui/components/Table/utils/resolveCarriedGroupKeys.util';
import { resolveDeclaredGroupingKeys } from '#ui/components/Table/utils/resolveDeclaredGroupingKeys.util';
import { resolveBodyAriaRowIndex } from '#ui/components/Table/utils/resolveGridRowIndexing.util';
import { resolveTableCards } from '#ui/components/Table/utils/resolveTableCards.util';

import type { TableBodyRowsProps } from './TableBodyRows.types';

import { resolveGroupRowStyle } from './utils/resolveGroupRowStyle.util';
import { resolveRowKey } from './utils/resolveRowKey.util';
import { resolveTreeRowAriaProps } from './utils/resolveTreeRowAriaProps.util';

export const TableBodyRows = <TData extends Record<string, unknown>>({
  endIndex,
  isLoadingState,
  startIndex,
}: TableBodyRowsProps) => {
  const { rowMeta, rows } = useTableGroupTree<TData>();
  const columns = useGetColumns<TData>();
  const { centerCols, leftPinnedCols, rightPinnedCols } =
    useGetPinnedColumnPartition();
  const columnSizing = useGetColumnSizing<TData>();
  const pinnedOffsets = useGetPinnedColumnOffsets();
  const appliedGroupingKeys = useGetTableGroupingKeys();
  const periods = useGetTableGroupingPeriods();
  const { renderers, tone } = useTableCellRendering();
  const isStriped = useGetTableIsStriped();
  const locale = useGetTableLocale();
  const { layout } = use(TablePresentationContext);
  const hasCards = useHasTableCards();
  const drawnColumns = [...leftPinnedCols, ...centerCols, ...rightPinnedCols];
  const entryColumnKey = drawnColumns[0]?.key;
  const cards = hasCards
    ? resolveTableCards({ columns: drawnColumns })
    : undefined;
  const cellCalls = resolveTableCellCalls({ columns: drawnColumns, renderers });

  useWarnUnresolvedTableCellCalls(cellCalls);

  const groupingKeys = resolveDeclaredGroupingKeys<TData>({
    columns,
    groupingKeys: appliedGroupingKeys,
  });

  const visibleRows = rows.slice(startIndex, endIndex);

  const renderBodyCell = createRenderTableBodyCell({
    cards,
    cellCalls,
    columnSizing,
    groupingKeys,
    isLoadingState,
    layout,
    locale,
    periods,
    pinnedOffsets,
    tone,
  });

  return (
    <>
      {visibleRows.map((row, index) => {
        const rowIndex = startIndex + index;
        const rowKey = resolveRowKey({ columns, index: rowIndex, row });
        const ariaRowIndex = resolveBodyAriaRowIndex({ rowIndex });
        const treeProps = resolveTreeRowAriaProps(rowMeta?.[rowIndex]);
        const groupSummary = getTableGroupRowSummary(row);
        const isGroupRow = groupSummary !== undefined;
        const carriedGroupKeys = resolveCarriedGroupKeys({
          isWindowFirst: index === 0,
          previousRow: rows[rowIndex - 1],
          summary: groupSummary,
        });
        const cellArgs = {
          carriedGroupKeys,
          disclosure: rowMeta?.[rowIndex],
          groupSummary,
          hasStructuralMarker: hasTableStructuralMarker(row),
          renderCell: renderBodyCell,
          row,
          rowIndex,
          rowKey,
        };

        return (
          <TableGridEntryContext
            key={rowKey}
            value={index === 0 ? entryColumnKey : undefined}
          >
            <TableRow
              {...treeProps}
              aria-rowindex={ariaRowIndex}
              customStylex={resolveGroupRowStyle(groupSummary)}
              data-testid={isGroupRow ? 'table-group-header-row' : undefined}
              isStriped={isStriped}
            >
              {renderTableBodyPinnedGroup({
                ...cellArgs,
                columns: leftPinnedCols,
              })}
              {renderTableBodyPinnedGroup({ ...cellArgs, columns: centerCols })}
              {renderTableBodyPinnedGroup({
                ...cellArgs,
                columns: rightPinnedCols,
              })}
            </TableRow>
          </TableGridEntryContext>
        );
      })}
    </>
  );
};
