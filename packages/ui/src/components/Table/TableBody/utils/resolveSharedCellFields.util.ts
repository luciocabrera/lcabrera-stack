import type {
  ColumnSizingState,
  DataKey,
  PinnedColumnInfo,
  TableColumn,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';
import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { resolveColumnMinWidth } from '#ui/components/Table/utils/resolveColumnMinWidth.util';
import { resolveColumnWidth } from '#ui/components/Table/utils/resolveColumnWidth.util';

import { resolveCellLayout } from './resolveCellLayout.util';

type ResolveSharedCellFieldsArgs<TData extends Record<string, unknown>> = {
  readonly card?: TableCard;
  readonly col: TableColumn<TData>;
  readonly columnSizing: ColumnSizingState<TData>;
  readonly hasSortSign?: boolean;
  readonly isLoadingState: boolean;
  readonly layout?: TableLayoutMode;
  readonly pinnedOffsets: Partial<Record<DataKey<TData>, PinnedColumnInfo>>;
  readonly place?: TableCellPlace;
  readonly rowIndex: number;
  readonly rowKey: string;
  readonly topRowHeight?: number;
};

export const resolveSharedCellFields = <TData extends Record<string, unknown>>({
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
}: ResolveSharedCellFieldsArgs<TData>) => {
  const { key } = col;
  const sized = columnSizing[key];
  const pinInfo = pinnedOffsets[key];

  return {
    ...resolveCellLayout({
      col,
      hasSortSign,
      layout,
      pinInfo,
      sizedWidth: sized,
    }),
    card,
    columnKey: key as string,
    isLoadingState,
    key,
    kind: 'custom',
    label: '',
    minWidth: resolveColumnMinWidth(col),
    pinInfo,
    place,
    rowIndex,
    rowKey,
    topRowHeight,
    width: resolveColumnWidth({ column: col, sizedWidth: sized }),
  } as const;
};
