import type { TableCellCallBinding } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  ColumnSizingState,
  DataKey,
  PinnedColumnInfo,
  TableGroupPeriod,
  TableGroupRowSummary,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';
import type {
  TableBodyCellLayout,
  TableBodyCellProps,
} from '#ui/components/Table/TableBodyCell/TableBodyCell.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';
import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';
import type { TableCardColumn } from '#ui/components/Table/utils/toCardColumns.util';

import { TableRowActionsMenu } from '#ui/components/Table/TableRowActionsMenu';
import { isTablePlaceholderRow } from '#ui/components/Table/utils/isTablePlaceholderRow.util';

import { resolveOwnCellChildren } from './resolveOwnCellChildren.util';
import { resolveSharedCellFields } from './resolveSharedCellFields.util';
import { resolveStructuralCellChildren } from './resolveStructuralCellChildren.util';

export type TableBodyCellDescriptor<TData extends Record<string, unknown>> =
  | (TableBodyCellCustomFields<TData> & TableBodyCellDescriptorBase<TData>)
  | (TableBodyCellDefaultFields<TData> & TableBodyCellDescriptorBase<TData>);

type BuildTableBodyCellDescriptorArgs<TData extends Record<string, unknown>> = {
  readonly card?: TableCard;
  readonly carriedGroupKeys: ReadonlySet<string>;
  readonly cellCall?: TableCellCallBinding;
  readonly col: TableCardColumn<TData>;
  readonly columnSizing: ColumnSizingState<TData>;
  readonly disclosure?: TableGroupDisclosureState;
  readonly groupingKeys: readonly string[];
  readonly groupSummary?: TableGroupRowSummary;
  readonly hasSortSign?: boolean;
  readonly hasStructuralMarker: boolean;
  readonly isLoadingState: boolean;
  readonly layout?: TableLayoutMode;
  readonly locale: string;
  readonly periods?: Readonly<Record<string, TableGroupPeriod>>;
  readonly pinnedOffsets: Partial<Record<DataKey<TData>, PinnedColumnInfo>>;
  readonly place?: TableCellPlace;
  readonly row: TData;
  readonly rowIndex: number;
  readonly rowKey: string;
  readonly topRowHeight?: number;
};

type TableBodyCellCustomFields<TData extends Record<string, unknown>> = {
  readonly children: TableBodyCellProps<TData>['children'];
  readonly dataType: TableBodyCellProps<TData>['dataType'];
  readonly kind: 'custom';
  readonly label: '';
};

type TableBodyCellDefaultFields<TData extends Record<string, unknown>> = {
  readonly dataType: TableBodyCellProps<TData>['dataType'];
  readonly format: TableBodyCellProps<TData>['format'];
  readonly kind: 'default';
  readonly label: TableBodyCellProps<TData>['label'];
  readonly locale: TableBodyCellProps<TData>['locale'];
  readonly value: TableBodyCellProps<TData>['value'];
};

type TableBodyCellDescriptorBase<TData extends Record<string, unknown>> = {
  readonly align?: NonNullable<TableBodyCellLayout['align']>;
  readonly card?: NonNullable<TableBodyCellLayout['card']>;
  readonly columnKey: TableBodyCellProps<TData>['columnKey'];
  readonly hasSignRoom?: NonNullable<TableBodyCellLayout['hasSignRoom']>;
  readonly isFill?: NonNullable<TableBodyCellLayout['isFill']>;
  readonly isLoadingState: NonNullable<
    TableBodyCellProps<TData>['isLoadingState']
  >;
  readonly isNumeric?: NonNullable<TableBodyCellLayout['isNumeric']>;
  readonly key: DataKey<TData>;
  readonly minWidth: NonNullable<TableBodyCellProps<TData>['minWidth']>;
  readonly pinInfo: TableBodyCellProps<TData>['pinInfo'];
  readonly place?: NonNullable<TableBodyCellLayout['place']>;
  readonly rowIndex: TableBodyCellProps<TData>['rowIndex'];
  readonly rowKey: TableBodyCellProps<TData>['rowKey'];
  readonly staticWidths?: NonNullable<TableBodyCellLayout['staticWidths']>;
  readonly topRowHeight?: NonNullable<TableBodyCellLayout['topRowHeight']>;
  readonly width: NonNullable<TableBodyCellProps<TData>['width']>;
};

export const buildTableBodyCellDescriptor = <
  TData extends Record<string, unknown>,
>({
  card,
  carriedGroupKeys,
  cellCall,
  col,
  columnSizing,
  disclosure,
  groupingKeys,
  groupSummary,
  hasSortSign,
  hasStructuralMarker,
  isLoadingState,
  layout,
  locale,
  periods,
  pinnedOffsets,
  place,
  row,
  rowIndex,
  rowKey,
  topRowHeight,
}: BuildTableBodyCellDescriptorArgs<TData>): TableBodyCellDescriptor<TData> => {
  const shared = resolveSharedCellFields({
    card,
    col,
    columnSizing,
    hasSortSign,
    isLoadingState,
    layout,
    pinnedOffsets,
    place,
    rowIndex,
    rowKey,
    topRowHeight,
  });
  const { columnKey } = shared;

  const structuralChildren = resolveStructuralCellChildren({
    carriedGroupKeys,
    cellCall,
    col,
    columnKey,
    disclosure,
    groupingKeys,
    groupSummary,
    hasStructuralMarker,
    locale,
    periods,
    row,
  });

  if (structuralChildren !== undefined) {
    return { ...shared, children: structuralChildren, dataType: col.dataType };
  }

  if (place?.kind === 'line') {
    return { ...shared, children: place.content, dataType: col.dataType };
  }

  const customActions = isTablePlaceholderRow(row)
    ? undefined
    : col.render?.(row);

  if (col.key === 'actions') {
    return {
      ...shared,
      children: (
        <TableRowActionsMenu
          customActions={customActions}
          isLoadingState={isLoadingState}
          layout={layout}
          row={row}
          rowActions={
            isTablePlaceholderRow(row) ? undefined : col.rowActions?.(row)
          }
        />
      ),
      dataType: undefined,
    };
  }

  const valueKey = col.valueKey ?? col.key;
  const value = Object.hasOwn(row, valueKey) ? row[valueKey] : '';
  const own = resolveOwnCellChildren({
    cellCall,
    col,
    customActions,
    isLoadingState,
    locale,
    row,
    value,
  });

  if (own !== undefined) return { ...shared, ...own };

  return {
    ...shared,
    dataType: col.dataType,
    format: col.format,
    kind: 'default',
    label: col.label,
    locale,
    value,
  };
};
