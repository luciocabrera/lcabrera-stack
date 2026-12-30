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
  useGetTableMeasureHeadings,
  useGetTableRowHeight,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useWarnCardFields } from '#ui/components/Table/contexts/TableConfig/useWarnCardFields.hook';
import { TableGridEntryContext } from '#ui/components/Table/contexts/TableFocus/TableGridEntryContext.context';
import {
  useHasTableCards,
  useHasTableRowLines,
  useSortSignRoom,
  useTableCardFields,
  useTableGroupTree,
} from '#ui/components/Table/hooks';
import { createRenderTableBodyCell } from '#ui/components/Table/TableBody/utils/createRenderTableBodyCell.util';
import { renderTableBodyPinnedGroup } from '#ui/components/Table/TableBody/utils/renderTableBodyPinnedGroup.util';
import { TableRow } from '#ui/components/Table/TableRow';
import { TableRowLines } from '#ui/components/Table/TableRowLines/TableRowLines.component';
import { getTableGroupRowSummary } from '#ui/components/Table/utils';
import { hasColumnHeadings } from '#ui/components/Table/utils/hasColumnHeadings.util';
import { hasTableStructuralMarker } from '#ui/components/Table/utils/hasTableStructuralMarker.util';
import { resolveCardCells } from '#ui/components/Table/utils/resolveCardCells.util';
import { resolveCarriedGroupKeys } from '#ui/components/Table/utils/resolveCarriedGroupKeys.util';
import { resolveDeclaredGroupingKeys } from '#ui/components/Table/utils/resolveDeclaredGroupingKeys.util';
import { resolveBodyAriaRowIndex } from '#ui/components/Table/utils/resolveGridRowIndexing.util';
import { withMeasureName } from '#ui/components/Table/utils/withMeasureName.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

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
  const { getSignedKeys, withRoom } = useSortSignRoom();
  const pinnedOffsets = useGetPinnedColumnOffsets();
  const appliedGroupingKeys = useGetTableGroupingKeys();
  const periods = useGetTableGroupingPeriods();
  const { renderers, tone } = useTableCellRendering();
  const isStriped = useGetTableIsStriped();
  const locale = useGetTableLocale();
  const measureHeadings = useGetTableMeasureHeadings();
  const translations = useTranslations();
  const rowHeight = useGetTableRowHeight();
  const { layout, verticalAlign } = use(TablePresentationContext);
  const hasCards = useHasTableCards();
  const hasRowLines = useHasTableRowLines();
  const paintedColumns = withRoom([
    ...leftPinnedCols,
    ...centerCols,
    ...rightPinnedCols,
  ]);
  const hasColumnHeading = hasColumnHeadings({
    columns: paintedColumns,
    measureHeadings,
  });
  const drawnColumns = paintedColumns.map((column) =>
    withMeasureName({ column, hasColumnHeading, locale, translations }),
  );
  const entryColumnKey = drawnColumns[0]?.key;
  const cardFields = useTableCardFields(drawnColumns);
  const { cards, columns: cellColumns } = resolveCardCells({
    cardFields,
    columns: drawnColumns,
    hasCards,
  });
  const { cards: structuralCards } = resolveCardCells({
    columns: drawnColumns,
    hasCards,
  });
  const cellCalls = resolveTableCellCalls({ columns: cellColumns, renderers });

  useWarnCardFields(drawnColumns);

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
    signedKeys: getSignedKeys(drawnColumns),
    structuralCards,
    tone,
    topRowHeight:
      hasRowLines || verticalAlign === 'top' ? rowHeight : undefined,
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
          row,
          rowIndex,
          rowKey,
        };
        const rowProps = {
          ...treeProps,
          customStylex: resolveGroupRowStyle(groupSummary),
          'data-testid': isGroupRow ? 'table-group-header-row' : undefined,
          isStriped,
        };

        return (
          <TableGridEntryContext
            key={rowKey}
            value={index === 0 ? entryColumnKey : undefined}
          >
            {hasRowLines ? (
              <TableRowLines
                {...rowProps}
                columns={drawnColumns}
                isStructural={cellArgs.hasStructuralMarker}
                renderCell={(cell) => renderBodyCell({ ...cellArgs, ...cell })}
                row={row}
              />
            ) : (
              <TableRow {...rowProps} aria-rowindex={ariaRowIndex}>
                {renderTableBodyPinnedGroup({
                  ...cellArgs,
                  columns: cellArgs.hasStructuralMarker
                    ? drawnColumns
                    : cellColumns,
                  renderCell: renderBodyCell,
                })}
              </TableRow>
            )}
          </TableGridEntryContext>
        );
      })}
    </>
  );
};
