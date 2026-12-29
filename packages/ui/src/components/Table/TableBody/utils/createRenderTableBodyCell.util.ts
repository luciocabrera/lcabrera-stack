import type { TableCellCallOutcome } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  ColumnSizingState,
  DataKey,
  PinnedColumnInfo,
  TableCellToneColors,
  TableGroupPeriod,
  TableGroupRowSummary,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';
import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';
import type { TableCardColumn } from '#ui/components/Table/utils/toCardColumns.util';

import { buildTableBodyCellDescriptor } from './buildTableBodyCellDescriptor.util';
import { renderFromDescriptor } from './renderFromDescriptor.util';

type CreateRenderTableBodyCellArgs<TData extends Record<string, unknown>> = {
  readonly cards?: ReadonlyMap<string, TableCard>;
  readonly cellCalls: ReadonlyMap<string, TableCellCallOutcome>;
  readonly columnSizing: ColumnSizingState<TData>;
  readonly groupingKeys: readonly string[];
  readonly isLoadingState: boolean;
  readonly layout?: TableLayoutMode;
  readonly locale: string;
  readonly periods?: Readonly<Record<string, TableGroupPeriod>>;
  readonly pinnedOffsets: Partial<Record<DataKey<TData>, PinnedColumnInfo>>;
  readonly signedKeys?: ReadonlySet<string>;
  /** The cards of a group or total row, which does not follow the app's own fields. */
  readonly structuralCards?: ReadonlyMap<string, TableCard>;
  readonly tone: (name: string) => TableCellToneColors;
  readonly topRowHeight?: number;
};

type RenderBodyCellArgs<TData extends Record<string, unknown>> = {
  readonly carriedGroupKeys: ReadonlySet<string>;
  readonly col: TableCardColumn<TData>;
  readonly disclosure?: TableGroupDisclosureState;
  readonly groupSummary?: TableGroupRowSummary;
  readonly hasStructuralMarker: boolean;
  readonly place?: TableCellPlace;
  readonly row: TData;
  readonly rowIndex: number;
  readonly rowKey: string;
};

export const createRenderTableBodyCell =
  <TData extends Record<string, unknown>>({
    cards,
    cellCalls,
    columnSizing,
    groupingKeys,
    isLoadingState,
    layout,
    locale,
    periods,
    pinnedOffsets,
    signedKeys,
    structuralCards,
    tone,
    topRowHeight,
  }: CreateRenderTableBodyCellArgs<TData>) =>
  ({
    carriedGroupKeys,
    col,
    disclosure,
    groupSummary,
    hasStructuralMarker,
    place,
    row,
    rowIndex,
    rowKey,
  }: RenderBodyCellArgs<TData>) => {
    const descriptor = buildTableBodyCellDescriptor({
      card: (hasStructuralMarker ? structuralCards : cards)?.get(
        String(col.key),
      ),
      carriedGroupKeys,
      cellCall: { outcome: cellCalls.get(String(col.key)), tone },
      col,
      columnSizing,
      disclosure,
      groupingKeys,
      groupSummary,
      hasSortSign: signedKeys?.has(String(col.key)),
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
    });

    return renderFromDescriptor({ descriptor });
  };
