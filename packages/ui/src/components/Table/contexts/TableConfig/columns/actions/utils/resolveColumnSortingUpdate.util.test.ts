import { describe, expect, it } from 'vite-plus/test';

import type {
  ColumnOrderState,
  ColumnPinningState,
  SortingState,
  TableColumn,
  TableColumnAggregate,
} from '#ui/components/Table/Table.types';

import { serializeSortingToURL } from '#ui/utils/urlState';

import { resolveColumnSortingUpdate } from './resolveColumnSortingUpdate.util';

type Row = {
  readonly priority: string;
  readonly status: string;
  readonly total_amount: number;
};

const columns = [
  { key: 'priority', label: 'Priority' },
  { key: 'status', label: 'Status' },
  { dataType: 'number', key: 'total_amount', label: 'Total Amount' },
] as TableColumn<Row>[];

const LONGER_SORT: SortingState<Row> = [
  { columnKey: 'status', direction: 'asc' },
  { columnKey: 'priority', direction: 'desc' },
];

type BaseArgsOverrides = {
  readonly aggregates?: readonly TableColumnAggregate[];
  readonly groupingKeys?: readonly string[];
};

const baseArgs = ({
  aggregates = [],
  groupingKeys = [],
}: BaseArgsOverrides = {}) => ({
  aggregates,
  columnOrder: [] as ColumnOrderState<Row>,
  columnPinning: { left: [], right: [] } as ColumnPinningState<Row>,
  columns,
  groupingKeys,
});

describe('resolveColumnSortingUpdate', () => {
  it('returns ignored for the actions column', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs(),
      existingSorting: [],
      sort: { columnKey: 'actions', direction: 'asc' },
    });

    expect(result).toEqual({ kind: 'ignored' });
  });

  it('returns unchanged when the direction matches the current sorting', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs(),
      existingSorting: [{ columnKey: 'status', direction: 'asc' }],
      sort: { columnKey: 'status', direction: 'asc' },
    });

    expect(result).toEqual({ kind: 'unchanged' });
  });

  it('replaces the sort with the picked column and persists only it in single mode', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs(),
      existingSorting: [{ columnKey: 'status', direction: 'desc' }],
      sort: { columnKey: 'priority', direction: 'asc' },
      sortMode: 'single',
    });

    expect(result).toMatchObject({
      kind: 'updated',
      persistenceEntry: {
        searchParamKey: 'sorting',
        searchParamValue: '{"priority":"asc"}',
      },
      sorting: [{ columnKey: 'priority', direction: 'asc' }],
    });
  });

  it('drops the other keys of a longer sort when a direction is picked in single mode', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: LONGER_SORT,
        sort: { columnKey: 'status', direction: 'asc' },
        sortMode: 'single',
      }),
    ).toMatchObject({
      kind: 'updated',
      sorting: [{ columnKey: 'status', direction: 'asc' }],
    });
  });

  it('returns unchanged for the direction a column of a longer sort already has in multiple mode', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: LONGER_SORT,
        sort: { columnKey: 'status', direction: 'asc' },
        sortMode: 'multiple',
      }),
    ).toEqual({ kind: 'unchanged' });
  });

  it('keeps the other keys of a longer sort when one is cleared in single mode', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: LONGER_SORT,
        sort: { columnKey: 'status', direction: undefined },
        sortMode: 'single',
      }),
    ).toMatchObject({
      kind: 'updated',
      sorting: [{ columnKey: 'priority', direction: 'desc' }],
    });
  });

  it('returns unchanged for a clear of a column a longer sort does not hold in single mode', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: LONGER_SORT,
        sort: { columnKey: 'total_amount', direction: undefined },
        sortMode: 'single',
      }),
    ).toEqual({ kind: 'unchanged' });
  });

  it.each(['multiple', 'single'] as const)(
    'clears the whole sort when no column is given in %s mode',
    (sortMode) => {
      const clear = (hasDefaultSorting: boolean) =>
        resolveColumnSortingUpdate<Row>({
          ...baseArgs(),
          existingSorting: LONGER_SORT,
          hasDefaultSorting,
          sort: {},
          sortMode,
        });

      expect(clear(false)).toMatchObject({
        kind: 'updated',
        persistenceEntry: {
          searchParamKey: 'sorting',
          searchParamValue: serializeSortingToURL({ sorting: [] }),
        },
        sorting: [],
      });
      expect(clear(true)).toMatchObject({
        persistenceEntry: {
          searchParamValue: serializeSortingToURL({
            keepWhenEmpty: true,
            sorting: [],
          }),
        },
      });
    },
  );

  it('returns unchanged when no column is given and nothing is sorted', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: [],
        sort: {},
      }),
    ).toEqual({ kind: 'unchanged' });
  });

  it('returns unchanged for a clear with nothing sorted in single mode', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: [],
        sort: { columnKey: 'status', direction: undefined },
        sortMode: 'single',
      }),
    ).toEqual({ kind: 'unchanged' });
  });

  it('returns unchanged for the only key of a sort in single mode', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: [{ columnKey: 'status', direction: 'asc' }],
        sort: { columnKey: 'status', direction: 'asc' },
        sortMode: 'single',
      }),
    ).toEqual({ kind: 'unchanged' });
  });

  it('returns updated sorting and a persistence entry when sorting changes', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs(),
      existingSorting: [{ columnKey: 'status', direction: 'asc' }],
      sort: { columnKey: 'priority', direction: 'desc' },
    });

    expect(result).toMatchObject({
      kind: 'updated',
      persistenceEntry: {
        searchParamKey: 'sorting',
        searchParamValue: '{"status":"asc","priority":"desc"}',
      },
      sorting: [
        { columnKey: 'status', direction: 'asc' },
        { columnKey: 'priority', direction: 'desc' },
      ],
    });
  });

  it('keeps the measure columns in the lookup it hands back', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs({
        aggregates: [
          { columnKey: 'total_amount', fn: 'avg' },
          { columnKey: 'total_amount', fn: 'min' },
        ],
        groupingKeys: ['status'],
      }),
      existingSorting: [],
      sort: { columnKey: 'priority', direction: 'desc' },
    });

    if (result.kind !== 'updated') throw new Error('expected an update');

    expect(Object.keys(result.viewState.normalizedColumns)).toContain(
      'total_amount:avg',
    );
    expect(Object.keys(result.viewState.normalizedColumns)).toContain(
      'total_amount:min',
    );
    expect(Object.keys(result.viewState.normalizedColumns)).not.toContain(
      'total_amount',
    );
  });

  it('records the sort it just applied against a measure column', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs({
        aggregates: [{ columnKey: 'total_amount', fn: 'avg' }],
        groupingKeys: ['status'],
      }),
      existingSorting: [],
      sort: { columnKey: 'total_amount:avg', direction: 'desc' },
    });

    if (result.kind !== 'updated') throw new Error('expected an update');

    expect(
      result.viewState.normalizedColumns['total_amount:avg']?.sortDirection,
    ).toBe('desc');
  });

  it('records a cleared sort as the empty envelope on a route with a default sort', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs(),
      existingSorting: [{ columnKey: 'status', direction: 'desc' }],
      hasDefaultSorting: true,
      sort: { columnKey: 'status', direction: undefined },
    });

    expect(result).toMatchObject({
      kind: 'updated',
      persistenceEntry: { searchParamKey: 'sorting', searchParamValue: '{}' },
      sorting: [],
    });
  });

  it('drops the param for a cleared sort on a route without one', () => {
    const result = resolveColumnSortingUpdate<Row>({
      ...baseArgs(),
      existingSorting: [{ columnKey: 'status', direction: 'desc' }],
      sort: { columnKey: 'status', direction: undefined },
    });

    expect(result).toMatchObject({
      kind: 'updated',
      persistenceEntry: { searchParamKey: 'sorting' },
    });
    expect(
      result.kind === 'updated' && result.persistenceEntry.searchParamValue,
    ).toBeUndefined();
  });

  it('writes the picked column alone while the starting order is in use', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: LONGER_SORT,
        hasDefaultSorting: true,
        isDefaultSortingActive: true,
        sort: { columnKey: 'total_amount', direction: 'asc' },
      }),
    ).toMatchObject({
      kind: 'updated',
      persistenceEntry: { searchParamValue: '{"total_amount":"asc"}' },
      sorting: [{ columnKey: 'total_amount', direction: 'asc' }],
    });
  });

  it('reports a change of places as a change when the direction is the same', () => {
    expect(
      resolveColumnSortingUpdate<Row>({
        ...baseArgs(),
        existingSorting: LONGER_SORT,
        replacesColumnKey: 'status',
        sort: { columnKey: 'priority', direction: 'desc' },
      }),
    ).toMatchObject({
      kind: 'updated',
      sorting: [
        { columnKey: 'priority', direction: 'desc' },
        { columnKey: 'status', direction: 'asc' },
      ],
    });
  });
});
