import { describe, expect, it, vi } from 'vite-plus/test';

import type {
  ColumnSizingState,
  DataKey,
  PinnedColumnInfo,
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import {
  TABLE_CELL_BUILT_IN_RENDERERS,
  TABLE_CELL_NEUTRAL_TONE,
} from '#ui/components/Table/cellRenderers/cellRenderers.constants';
import { mergeTableCellRenderers } from '#ui/components/Table/cellRenderers/mergeTableCellRenderers.util';
import { validateTableCellCall } from '#ui/components/Table/cellRenderers/validateTableCellCall.util';
import { DEFAULT_MIN_COLUMN_WIDTH } from '#ui/components/Table/Table.constants';

import { TABLE_PLACEHOLDER_ROW } from '../../utils/isTablePlaceholderRow.util';
import { buildTableBodyCellDescriptor } from './buildTableBodyCellDescriptor.util';

type Row = {
  readonly amount?: number;
  readonly name?: string;
};

type RowKey = DataKey<Row>;

const ROW_INDEX = 3;
const ROW_KEY = 'pk:[3]';

const SUMMARY: TableGroupRowSummary = {
  aggregates: [{ columnKey: 'amount', fn: 'sum', value: '4200' }],
  count: 2,
  isSubtotal: false,
  path: [{ columnKey: 'name', label: 'A', value: 'A' }],
};

const baseArgs = {
  carriedGroupKeys: new Set<string>(),
  columnSizing: {} as ColumnSizingState<Row>,
  groupingKeys: [],
  hasStructuralMarker: false,
  isLoadingState: false,
  locale: 'es',
  pinnedOffsets: {} as Record<RowKey, PinnedColumnInfo>,
  row: { amount: 42 },
  rowIndex: ROW_INDEX,
  rowKey: ROW_KEY,
} as const;

const MEASURE_COLUMN: TableColumn<Row> = {
  dataType: 'currency',
  key: 'amount',
  label: 'Amount',
  minWidth: 120,
};

describe('buildTableBodyCellDescriptor', () => {
  it('builds a default descriptor with column value', () => {
    const col: TableColumn<Row> = {
      dataType: 'number',
      key: 'amount',
      label: 'Amount',
      minWidth: 120,
    };
    const descriptor = buildTableBodyCellDescriptor({
      carriedGroupKeys: new Set<string>(),
      col,
      columnSizing: {} as ColumnSizingState<Row>,
      groupingKeys: [],
      hasStructuralMarker: false,
      isLoadingState: false,
      locale: 'es',
      pinnedOffsets: {} as Record<RowKey, PinnedColumnInfo>,
      row: { amount: 42 },
      rowIndex: ROW_INDEX,
      rowKey: ROW_KEY,
    });

    expect(descriptor).toEqual({
      columnKey: 'amount',
      dataType: 'number',
      format: undefined,
      isLoadingState: false,
      isNumeric: true,
      key: 'amount',
      kind: 'default',
      label: 'Amount',
      locale: 'es',
      minWidth: 120,
      pinInfo: undefined,
      rowIndex: ROW_INDEX,
      rowKey: ROW_KEY,
      value: 42,
      width: 120,
    });
  });

  it('builds a custom descriptor with empty label', () => {
    const col: TableColumn<Row> = {
      key: 'name',
      label: 'Name',
      render: () => 'custom',
    };
    const descriptor = buildTableBodyCellDescriptor({
      carriedGroupKeys: new Set<string>(),
      col,
      columnSizing: { name: 180 } as ColumnSizingState<Row>,
      groupingKeys: [],
      hasStructuralMarker: false,
      isLoadingState: false,
      locale: 'es',
      pinnedOffsets: {} as Record<RowKey, PinnedColumnInfo>,
      row: { name: 'A' },
      rowIndex: ROW_INDEX,
      rowKey: ROW_KEY,
    });

    expect(descriptor).toEqual({
      children: 'custom',
      columnKey: 'name',
      dataType: undefined,
      isLoadingState: false,
      key: 'name',
      kind: 'custom',
      label: '',
      minWidth: DEFAULT_MIN_COLUMN_WIDTH,
      pinInfo: undefined,
      rowIndex: ROW_INDEX,
      rowKey: ROW_KEY,
      width: 180,
    });
  });

  it('carries the column’s type onto a group row’s aggregate cell', () => {
    const descriptor = buildTableBodyCellDescriptor({
      ...baseArgs,
      col: MEASURE_COLUMN,
      groupSummary: SUMMARY,
    });

    expect(descriptor.kind).toBe('custom');
    expect(descriptor.dataType).toBe('currency');
  });

  it('carries the column’s type onto a blanked group-key cell', () => {
    const descriptor = buildTableBodyCellDescriptor({
      ...baseArgs,
      col: MEASURE_COLUMN,
      groupingKeys: ['amount'],
    });

    expect(descriptor.kind).toBe('custom');
    expect(descriptor.dataType).toBe('currency');
  });

  it('carries no type onto a consumer’s own rendered cell', () => {
    const descriptor = buildTableBodyCellDescriptor({
      ...baseArgs,
      col: { ...MEASURE_COLUMN, render: () => 'consumer' },
    });

    expect(descriptor.kind).toBe('custom');
    expect(descriptor.dataType).toBeUndefined();
  });

  it('carries no type onto the actions cell', () => {
    const descriptor = buildTableBodyCellDescriptor({
      ...baseArgs,
      col: { key: 'actions', label: '' },
    });

    expect(descriptor.kind).toBe('custom');
    expect(descriptor.dataType).toBeUndefined();
  });

  it('uses pinned offsets and empty string when row value is missing', () => {
    const col: TableColumn<Row> = {
      key: 'name',
      label: 'Name',
      minWidth: 90,
    };
    const pinInfo: PinnedColumnInfo = {
      isFirstPinnedRight: false,
      isLastPinnedLeft: true,
      offset: 24,
      side: 'left',
    };
    const descriptor = buildTableBodyCellDescriptor({
      carriedGroupKeys: new Set<string>(),
      col,
      columnSizing: {} as ColumnSizingState<Row>,
      groupingKeys: [],
      hasStructuralMarker: false,
      isLoadingState: false,
      locale: 'es',
      pinnedOffsets: {
        name: pinInfo,
      } as Record<RowKey, PinnedColumnInfo>,
      row: {},
      rowIndex: ROW_INDEX,
      rowKey: ROW_KEY,
    });

    expect(descriptor).toEqual({
      columnKey: 'name',
      dataType: undefined,
      format: undefined,
      isLoadingState: false,
      key: 'name',
      kind: 'default',
      label: 'Name',
      locale: 'es',
      minWidth: 90,
      pinInfo,
      rowIndex: ROW_INDEX,
      rowKey: ROW_KEY,
      value: '',
      width: 90,
    });
  });

  describe('a cell call', () => {
    const CALLED: TableColumn<Row> = {
      cell: { kind: 'text', params: { weight: 'bold' } },
      dataType: 'number',
      key: 'amount',
      label: 'Amount',
    };
    const resolvedCall = (col: TableColumn<Row>) => ({
      outcome:
        col.cell === undefined
          ? undefined
          : validateTableCellCall({
              call: col.cell,
              renderers: mergeTableCellRenderers([
                TABLE_CELL_BUILT_IN_RENDERERS,
              ]),
            }),
      tone: () => TABLE_CELL_NEUTRAL_TONE,
    });

    it('renders the call and keeps the column type for alignment', () => {
      const descriptor = buildTableBodyCellDescriptor({
        ...baseArgs,
        cellCall: resolvedCall(CALLED),
        col: CALLED,
      });

      expect(descriptor.kind).toBe('custom');
      expect(descriptor.dataType).toBe('number');
    });

    it('lets render win over the call', () => {
      const descriptor = buildTableBodyCellDescriptor({
        ...baseArgs,
        cellCall: resolvedCall(CALLED),
        col: { ...CALLED, render: () => 'own' },
      });

      expect(descriptor.kind === 'custom' && descriptor.children).toBe('own');
    });

    it('lets the structural group cell win over the call', () => {
      const descriptor = buildTableBodyCellDescriptor({
        ...baseArgs,
        cellCall: resolvedCall(CALLED),
        col: CALLED,
        groupSummary: SUMMARY,
      });

      expect(descriptor.dataType).toBe('number');
      expect(descriptor.kind === 'custom' && descriptor.children).not.toBe(
        undefined,
      );
    });

    it('falls through to the dataType default for an unregistered kind', () => {
      const col = { ...CALLED, cell: { kind: 'gauge' } };

      expect(
        buildTableBodyCellDescriptor({
          ...baseArgs,
          cellCall: resolvedCall(col),
          col,
        }).kind,
      ).toBe('default');
    });

    it('draws the dataType default while the row is a loading placeholder', () => {
      expect(
        buildTableBodyCellDescriptor({
          ...baseArgs,
          cellCall: resolvedCall(CALLED),
          col: CALLED,
          isLoadingState: true,
          row: {},
        }).kind,
      ).toBe('default');
    });

    it('keeps rendering the call for a real row while the table is loading', () => {
      expect(
        buildTableBodyCellDescriptor({
          ...baseArgs,
          cellCall: resolvedCall(CALLED),
          col: CALLED,
          isLoadingState: true,
        }).kind,
      ).toBe('custom');
    });
  });

  it('asks no actions of a loading placeholder', () => {
    const rowActions = vi.fn(() => []);
    const placeholder = { ...baseArgs.row, [TABLE_PLACEHOLDER_ROW]: true };
    const col: TableColumn<Row> = {
      key: 'actions' as RowKey,
      label: 'Actions',
      rowActions,
    };

    buildTableBodyCellDescriptor({
      ...baseArgs,
      col,
      row: placeholder,
    });
    expect(rowActions).not.toHaveBeenCalled();

    buildTableBodyCellDescriptor({ ...baseArgs, col });
    expect(rowActions).toHaveBeenCalledWith(baseArgs.row);
  });

  it('keeps the render of a real row while the table is loading', () => {
    expect(
      buildTableBodyCellDescriptor({
        ...baseArgs,
        col: { ...MEASURE_COLUMN, render: ({ amount }) => `${amount} EUR` },
        isLoadingState: true,
      }),
    ).toMatchObject({ children: '42 EUR', kind: 'custom' });
  });
});
