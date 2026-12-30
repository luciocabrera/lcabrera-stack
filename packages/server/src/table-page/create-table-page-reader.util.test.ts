import { describe, expect, expectTypeOf, it, vi } from 'vite-plus/test';

import type { CreateTablePageReaderArgs } from './create-table-page-reader.util.ts';

import { deleteRows } from '../db/delete-rows.util.ts';
import { getColumnGroupingCapabilities } from '../db/get-column-grouping-capabilities.util.ts';
import { getRowsCount } from '../db/get-rows-count.util.ts';
import { selectGroupedRows } from '../db/select-grouped-rows.util.ts';
import { selectRows } from '../db/select-rows.util.ts';
import { GroupingRefusedError } from '../errors/grouping-refused.error.ts';
import { fakeTx } from '../testing/fakeTransaction.service.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

vi.mock('../db/delete-rows.util.ts', () => ({
  deleteRows: vi.fn(async () => []),
}));
vi.mock('../db/get-column-grouping-capabilities.util.ts', () => ({
  getColumnGroupingCapabilities: vi.fn(async () => ({})),
}));
vi.mock('../db/get-rows-count.util.ts', () => ({
  getRowsCount: vi.fn(async () => 42),
}));
vi.mock('../db/select-rows.util.ts', () => ({
  selectRows: vi.fn(async () => [{ id: 7 }]),
}));
vi.mock('../db/select-grouped-rows.util.ts', () => ({
  selectGroupedRows: vi.fn(async () => ({
    aggregates: [{ alias: 'count_rows', fn: 'count' }],
    groupingSetMasks: [0],
    keys: ['status'],
    maskAlias: 'group_mask',
    rows: JSON.parse(
      '[{"count_rows":"12","group_mask":0,"status":"open"},{"count_rows":"3","group_mask":0,"status":null}]',
    ) as readonly Record<string, unknown>[],
    truncations: {},
  })),
}));

const TARGET = {
  allowedColumns: ['created_on', 'id', 'name', 'status', 'total'],
  schema: 'public',
  table: 'items',
} as const;

const MAX_LIMIT = 100;
const GROUP_MAX_ROWS = 500;

const reader = createTablePageReader<{ readonly id: number }, 'id'>({
  defaultLimit: 50,
  fallbackSort: [{ columnKey: 'id', direction: 'asc' }],
  fields: ['id', 'name'],
  groupMaxRows: GROUP_MAX_ROWS,
  ignoredSortColumns: ['menu'],
  maxLimit: MAX_LIMIT,
  primaryKey: 'id',
  target: TARGET,
});

const readArgs = {
  filters: [],
  includeTotal: true,
  limit: 10,
  offset: 0,
  sort: [],
} as const;

const grouping = (keys: readonly string[]) => ({
  aggregates: [],
  keys,
  mode: 'flat' as const,
  periods: {},
});

const firstSelect = () => vi.mocked(selectRows).mock.calls[0]?.[0];
const firstGroupedSelect = () =>
  vi.mocked(selectGroupedRows).mock.calls[0]?.[0];

describe('sort orders', () => {
  const byName = [{ column: 'name', direction: 'asc' }] as const;
  const named = createTablePageReader<{ id: number; name: string }, 'id'>({
    primaryKey: 'id',
    sortOrders: { name: { collation: 'C' } },
    target: { ...TARGET, allowedColumns: ['id', 'name', 'status'] },
  });

  it('reads with the order the reader was declared with', async () => {
    await named.selectPage({ ...readArgs, sort: byName });

    expect(firstSelect()?.sort).toStrictEqual([
      { ...byName[0], order: { collation: 'C' } },
    ]);
  });

  it('takes other orders for one request, and keeps its own for the next', async () => {
    const order = { codes: ['b', 'a'] } as const;

    await named.withSortOrders({ name: order }).source.fetchPage({
      effectiveSorting: [{ columnKey: 'name', direction: 'asc' }],
      filters: {},
    });
    expect(firstSelect()?.sort).toStrictEqual([{ ...byName[0], order }]);

    vi.mocked(selectRows).mockClear();
    await named.withSortOrders({}).selectPage({ ...readArgs, sort: byName });
    expect(firstSelect()?.sort).toStrictEqual([
      { ...byName[0], order: { collation: 'C' } },
    ]);
  });

  it('refuses a wrong order when the reader is made, and when one is given later', () => {
    expect(() =>
      createTablePageReader<{ id: number }, 'id'>({
        primaryKey: 'id',
        sortOrders: { id: { collation: 'C' } },
        target: TARGET,
      }),
    ).toThrow(/the primary key "id"/);
    expect(() =>
      named.withSortOrders({ name: { collation: 'not a name' } }),
    ).toThrow(/is not the name of a collation/);
  });
});

describe('selectPage — rows', () => {
  it('returns a page with total and hasMore from the count query', async () => {
    const page = await reader.selectPage(readArgs);

    expect(page).toStrictEqual({ data: [{ id: 7 }], hasMore: true, total: 42 });
    expect(getRowsCount).toHaveBeenCalledWith({
      ...TARGET,
      column: 'id',
      filters: [],
    });
  });

  it('projects the declared fields, and every allowed column by default', async () => {
    await reader.selectPage(readArgs);

    expect(firstSelect()?.fields).toStrictEqual(['id', 'name']);

    vi.mocked(selectRows).mockClear();

    await createTablePageReader({
      defaultLimit: 50,
      fallbackSort: [{ columnKey: 'id', direction: 'asc' }],
      groupMaxRows: GROUP_MAX_ROWS,
      maxLimit: MAX_LIMIT,
      primaryKey: 'id',
      target: TARGET,
    }).selectPage(readArgs);

    expect(firstSelect()?.fields).toStrictEqual(TARGET.allowedColumns);
  });

  it('skips the count on a load-more page and reports no total', async () => {
    const page = await reader.selectPage({
      ...readArgs,
      includeTotal: false,
      offset: 50,
    });

    expect(getRowsCount).not.toHaveBeenCalled();
    expect(page.total).toBeUndefined();
    expect(page.hasMore).toBe(false);
  });

  it('reports more rows when a page without a total comes back full', async () => {
    const page = await reader.selectPage({
      ...readArgs,
      includeTotal: false,
      limit: 1,
    });

    expect(page.hasMore).toBe(true);
  });

  it('clamps a window above the ceiling and raises a zero window to one row', async () => {
    await reader.selectPage({ ...readArgs, limit: 999_999_999 });
    await reader.selectPage({ ...readArgs, limit: 0 });

    expect(firstSelect()?.limit).toBe(MAX_LIMIT);
    expect(vi.mocked(selectRows).mock.calls[1]?.[0]?.limit).toBe(1);
  });

  it('truncates a sort longer than the allowed columns by default', async () => {
    await reader.selectPage({
      ...readArgs,
      sort: Array.from(
        { length: TARGET.allowedColumns.length + 3 },
        () => ({ column: 'id', direction: 'asc' }) as const,
      ),
    });

    expect(firstSelect()?.sort).toHaveLength(TARGET.allowedColumns.length);
  });

  it('truncates a sort to a declared rule ceiling', async () => {
    await createTablePageReader({
      defaultLimit: 50,
      fallbackSort: [{ columnKey: 'id', direction: 'asc' }],
      groupMaxRows: GROUP_MAX_ROWS,
      maxLimit: MAX_LIMIT,
      maxSortRules: 2,
      primaryKey: 'id',
      target: TARGET,
    }).selectPage({
      ...readArgs,
      sort: [
        { column: 'name', direction: 'asc' },
        { column: 'status', direction: 'asc' },
        { column: 'id', direction: 'asc' },
      ],
    });

    expect(firstSelect()?.sort).toStrictEqual([
      { column: 'name', direction: 'asc' },
      { column: 'status', direction: 'asc' },
    ]);
  });

  it('seeks past a keyset cursor instead of applying an offset', async () => {
    await reader.selectPage({
      ...readArgs,
      cursor: [4821],
      offset: 50,
      sort: [{ column: 'id', direction: 'asc' }],
    });

    expect(firstSelect()?.cursor).toStrictEqual({
      uniqueColumn: 'id',
      values: [4821],
    });
    expect(firstSelect()?.offset).toBeUndefined();
  });

  it('falls back to the offset when the sort is not a total order', async () => {
    await reader.selectPage({
      ...readArgs,
      cursor: [4821, 'Acme'],
      offset: 50,
      sort: [
        { column: 'id', direction: 'asc' },
        { column: 'name', direction: 'asc' },
      ],
    });

    expect(firstSelect()?.cursor).toBeUndefined();
    expect(firstSelect()?.offset).toBe(50);
  });

  it('runs the row read when the grouping names no key', async () => {
    await reader.selectPage({ ...readArgs, grouping: grouping([]) });

    expect(selectRows).toHaveBeenCalledTimes(1);
    expect(selectGroupedRows).not.toHaveBeenCalled();
  });
});

describe('selectPage — groups', () => {
  it('runs the grouped read when the grouping names a key', async () => {
    const page = await reader.selectPage({
      ...readArgs,
      filters: [{ column: 'name', operator: 'eq', value: 'A' }],
      grouping: grouping(['status']),
      limit: 1,
    });

    expect(selectRows).not.toHaveBeenCalled();
    expect(firstGroupedSelect()).toMatchObject({
      aggregates: [{ fn: 'count' }],
      allowedColumns: TARGET.allowedColumns,
      filters: [{ column: 'name', operator: 'eq', value: 'A' }],
      grouping: 'flat',
      keys: ['status'],
      maxRows: GROUP_MAX_ROWS,
      schema: 'public',
      sort: [{ direction: 'asc', key: 'status' }],
      subtotalPlacement: 'last',
      table: 'items',
    });
    expect(firstGroupedSelect()?.columnAxis).toBeUndefined();
    expect(page.hasMore).toBe(false);
    expect(page.total).toBe(2);
    expect(page.data).toHaveLength(2);
  });

  it('carries the aggregates, the totals placement and the bounded sort', async () => {
    await reader.selectPage({
      ...readArgs,
      grouping: {
        ...grouping(['status']),
        aggregates: [{ columnKey: 'total', fn: 'sum' }],
      },
      sort: [
        { column: 'status', direction: 'desc' },
        { column: 'total:sum', direction: 'asc' },
      ],
      totalsPlacement: 'first',
    });

    expect(firstGroupedSelect()).toMatchObject({
      aggregates: [{ fn: 'count' }, { column: 'total', fn: 'sum' }],
      sort: [
        { direction: 'desc', key: 'status' },
        { aggregateAlias: expect.any(String), direction: 'asc' },
      ],
      subtotalPlacement: 'first',
    });
  });

  it('passes a column axis with the process ceiling', async () => {
    vi.mocked(selectGroupedRows).mockResolvedValueOnce({
      aggregates: [{ alias: 'count_rows', fn: 'count' }],
      columnAxis: { key: 'name', values: ['a'] },
      estimate: { kind: 'known', rows: 1 },
      groupingSetMasks: [0],
      keys: ['status'],
      maskAlias: 'group_mask',
      rows: [{ count_rows: '1', group_mask: 0, status: 'open' }],
      truncations: {},
    });

    const page = await reader.selectPage({
      ...readArgs,
      grouping: { ...grouping(['status']), columnAxis: 'name' },
    });

    expect(firstGroupedSelect()?.columnAxis).toStrictEqual({
      key: 'name',
      maxDistinct: expect.any(Number),
    });
    expect(page.data).toHaveLength(1);
  });

  it('carries a grouping warning beside the rows', async () => {
    vi.mocked(selectGroupedRows).mockResolvedValueOnce({
      aggregates: [{ alias: 'count_rows', fn: 'count' }],
      estimate: { columns: ['status'], kind: 'unknown' },
      groupingSetMasks: [0],
      keys: ['status'],
      maskAlias: 'group_mask',
      rows: [{ count_rows: '12', group_mask: 0, status: 'open' }],
      truncations: {},
      warning: { columns: ['status'], kind: 'stats-unavailable' },
    });

    const page = await reader.selectPage({
      ...readArgs,
      grouping: grouping(['status']),
    });

    expect(page.groupingWarning).toStrictEqual({
      columns: ['status'],
      kind: 'stats-unavailable',
    });
    expect(page.error).toBeUndefined();
  });

  it('maps a refusal to a plain, serializable error', async () => {
    vi.mocked(selectGroupedRows).mockRejectedValueOnce(
      new GroupingRefusedError({
        message: 'too deep',
        reason: 'too-many-keys',
      }),
    );

    const page = await reader.selectPage({
      ...readArgs,
      grouping: grouping(['status']),
    });

    expect(page).toStrictEqual({
      data: [],
      error: {
        kind: 'grouping-refused',
        message:
          'The request named more group keys than this kind of grouping takes.',
        reason: 'too-many-keys',
      },
      hasMore: false,
      total: 0,
    });
    expect(structuredClone(page)).toStrictEqual(page);
  });
});

describe('grouping metadata', () => {
  it('reads the capabilities of every allowed column', async () => {
    await reader.selectGroupingCapabilities();

    expect(getColumnGroupingCapabilities).toHaveBeenCalledWith({
      columns: TARGET.allowedColumns,
      schema: 'public',
      table: 'items',
    });
  });

  it('reads no capability when no key is truncated to a period', async () => {
    expect(await reader.selectGroupKeyTruncations(undefined)).toStrictEqual({});
    expect(await reader.selectGroupKeyTruncations({})).toStrictEqual({});
    expect(getColumnGroupingCapabilities).not.toHaveBeenCalled();
  });

  it('reads the capabilities of the truncated keys only', async () => {
    await reader.selectGroupKeyTruncations({ created_on: 'month' });

    expect(getColumnGroupingCapabilities).toHaveBeenCalledWith({
      columns: ['created_on'],
      schema: 'public',
      table: 'items',
    });
  });
});

const GROUP_TOKEN = JSON.stringify({
  isSubtotal: false,
  keys: ['status'],
  path: [{ columnKey: 'status', value: 'open' }],
});

const paramsFor = (entries: Record<string, string>) =>
  new URLSearchParams({ limit: '25', skip: '0', ...entries });

describe('resolvePageRead', () => {
  it('scopes the read to a group named in the params', async () => {
    const resolved = await reader.resolvePageRead(
      paramsFor({ group: GROUP_TOKEN }),
    );

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual([
      { column: 'status', operator: 'eq', value: 'open' },
    ]);
  });

  it('reads the whole table when no group is named', async () => {
    const resolved = await reader.resolvePageRead(paramsFor({ skip: '50' }));

    expect(resolved.kind === 'read' && resolved.read).toMatchObject({
      includeTotal: false,
      limit: 25,
      offset: 50,
      sort: [{ column: 'id', direction: 'asc' }],
    });
  });

  it('drops an ignored sort column before it reaches the read', async () => {
    const resolved = await reader.resolvePageRead(
      paramsFor({
        sort: JSON.stringify([
          { columnKey: 'menu', direction: 'asc' },
          { columnKey: 'name', direction: 'desc' },
        ]),
      }),
    );

    expect(resolved.kind === 'read' && resolved.read.sort).toStrictEqual([
      { column: 'name', direction: 'desc' },
    ]);
  });

  it('clamps a group page to the ceiling and breaks ties on the primary key', async () => {
    const resolved = await reader.resolvePageRead(
      paramsFor({ group: GROUP_TOKEN, limit: String(MAX_LIMIT + 1) }),
    );

    expect(resolved.kind === 'read' && resolved.read.limit).toBe(MAX_LIMIT);
    expect(resolved.kind === 'read' && resolved.read.sort.at(-1)).toEqual({
      column: 'id',
      direction: 'asc',
    });
  });

  it('refuses an unreadable filter instead of reading the whole table', async () => {
    const resolved = await reader.resolvePageRead(
      paramsFor({
        filter: JSON.stringify({ status: { type: 'select', value: 1 } }),
      }),
    );

    expect(resolved).toMatchObject({
      kind: 'refused',
      reason: 'invalid-filter',
    });
  });

  it('refuses an unreadable group token instead of reading the whole table', async () => {
    const resolved = await reader.resolvePageRead(
      paramsFor({ group: 'not json' }),
    );

    expect(resolved.kind).toBe('refused');
  });

  it('reads the truncations of a period-grouped token', async () => {
    await reader.resolvePageRead(
      paramsFor({
        group: JSON.stringify({
          isSubtotal: false,
          keys: ['created_on'],
          path: [{ columnKey: 'created_on', value: '2026-01-01' }],
          periods: { created_on: 'month' },
        }),
      }),
    );

    expect(getColumnGroupingCapabilities).toHaveBeenCalledWith(
      expect.objectContaining({ columns: ['created_on'] }),
    );
  });
});

describe('resolveGroupRestriction', () => {
  it('states the group a request names, labelled from the columns', async () => {
    const statement = await reader.resolveGroupRestriction({
      columns: [{ key: 'status', label: 'Status' }],
      params: new URLSearchParams({ group: GROUP_TOKEN }),
    });

    expect(statement).toStrictEqual({
      entries: [{ columnKey: 'status', label: 'Status', value: 'open' }],
    });
  });
});

describe('deleteRow', () => {
  it('takes the primary key column’s type, and nothing else', () => {
    expectTypeOf(reader.deleteRow).parameter(0).toEqualTypeOf<number>();
    expectTypeOf(reader.deleteRow).parameter(0).not.toEqualTypeOf<string>();
  });

  it('deletes by primary key', async () => {
    await reader.deleteRow(7);

    expect(deleteRows).toHaveBeenCalledWith({
      ...TARGET,
      filters: [{ column: 'id', operator: 'eq', value: 7 }],
    });
  });
});

describe('a reader named by its target and primary key alone', () => {
  const named = createTablePageReader<{ readonly id: number }, 'id'>({
    pagePath: '/items/page',
    primaryKey: 'id',
    target: TARGET,
  });

  it('orders by the primary key and pages at the default size when the request names neither', async () => {
    const resolved = await named.resolvePageRead(new URLSearchParams());

    expect(resolved).toStrictEqual({
      kind: 'read',
      read: expect.objectContaining({
        limit: 50,
        sort: [{ column: 'id', direction: 'asc' }],
      }),
    });
  });

  it('clamps a requested page to the default ceiling', async () => {
    await named.selectPage({ ...readArgs, limit: 999_999_999 });

    expect(firstSelect()?.limit).toBe(1000);
  });

  it('describes itself as a source the route loader factory takes', () => {
    expect(named.source).toStrictEqual({
      capabilities: {
        isGroupingEnabled: true,
        isKeysetEnabled: true,
        isServerFilterEnabled: true,
      },
      fetchPage: expect.any(Function),
      pagePath: '/items/page',
      resolveGroupingCapabilities: expect.any(Function),
      schemaName: 'public',
      tableName: 'items',
    });
  });

  it('reads the first page through the source at the default size, with a total', async () => {
    await named.source.fetchPage({
      effectiveSorting: [{ columnKey: 'name', direction: 'desc' }],
      filters: {
        status: { operator: 'equals', type: 'select', value: 'open' },
      },
    });

    expect(firstSelect()).toStrictEqual(
      expect.objectContaining({
        fields: TARGET.allowedColumns,
        limit: 50,
        offset: 0,
        sort: [{ column: 'name', direction: 'desc' }],
      }),
    );
    expect(firstSelect()?.filters).toHaveLength(1);
    expect(getRowsCount).toHaveBeenCalledOnce();
  });

  it('leaves the page path off a source that names none', () => {
    expect(
      createTablePageReader({ primaryKey: 'id', target: TARGET }).source,
    ).not.toHaveProperty('pagePath');
  });

  it('answers a page request with the page as JSON', async () => {
    const response = await named.pageLoader({
      request: new Request('http://localhost/items/page?limit=10&skip=0'),
    });

    expect(await response.json()).toStrictEqual({
      data: [{ id: 7 }],
      hasMore: true,
      total: 42,
    });
  });
});

const deferredRows = () => {
  const rows = Promise.withResolvers<readonly { readonly id: number }[]>();

  vi.mocked(selectRows).mockImplementationOnce(async () => rows.promise);

  return rows;
};

const rowAndCountClients = () => [
  firstSelect()?.tx,
  vi.mocked(getRowsCount).mock.calls[0]?.[0].tx,
];

const capabilityClients = () =>
  vi.mocked(getColumnGroupingCapabilities).mock.calls.map(([args]) => args.tx);

describe('a reader bound to a caller’s transaction', () => {
  const inTx = reader.inTransaction({ tx: fakeTx });
  const PERIOD_TOKEN = JSON.stringify({
    isSubtotal: false,
    keys: ['created_on'],
    path: [{ columnKey: 'created_on', value: '2026-01-01' }],
    periods: { created_on: 'month' },
  });

  it('answers with the reader’s own functions, and no second binding', () => {
    expect(new Set(Object.keys(inTx))).toStrictEqual(
      new Set(
        Object.keys(reader).filter(
          (key) => !['inTransaction', 'withSortOrders'].includes(key),
        ),
      ),
    );
  });

  it('runs the row read and the count on the caller’s client', async () => {
    await inTx.selectPage(readArgs);

    expect(rowAndCountClients()).toStrictEqual([fakeTx, fakeTx]);
  });

  it('keeps the clamps the reader was declared with', async () => {
    await inTx.selectPage({ ...readArgs, limit: MAX_LIMIT + 1 });

    expect(firstSelect()?.limit).toBe(MAX_LIMIT);
    expect(firstSelect()?.fields).toStrictEqual(['id', 'name']);
  });

  it('counts only once the row read has settled, so one client never runs two queries at once', async () => {
    const rows = deferredRows();
    const page = inTx.selectPage(readArgs);

    await vi.waitFor(() => {
      expect(selectRows).toHaveBeenCalledOnce();
    });
    expect(getRowsCount).not.toHaveBeenCalled();

    rows.resolve([{ id: 7 }]);

    await expect(page).resolves.toStrictEqual({
      data: [{ id: 7 }],
      hasMore: true,
      total: 42,
    });
    expect(getRowsCount).toHaveBeenCalledOnce();
  });

  it('starts the count alongside the row read on the pool', async () => {
    const rows = deferredRows();
    const page = reader.selectPage(readArgs);

    await vi.waitFor(() => {
      expect(getRowsCount).toHaveBeenCalledOnce();
    });

    rows.resolve([{ id: 7 }]);
    await page;

    expect(firstSelect()?.tx).toBeUndefined();
  });

  it('runs a grouped page on the caller’s client', async () => {
    await inTx.selectPage({ ...readArgs, grouping: grouping(['status']) });

    expect(firstGroupedSelect()?.tx).toBe(fakeTx);
  });

  it('reads the grouping capabilities and the truncations on the caller’s client', async () => {
    await inTx.selectGroupingCapabilities();
    await inTx.selectGroupKeyTruncations({ created_on: 'month' });

    expect(capabilityClients()).toStrictEqual([fakeTx, fakeTx]);
  });

  it('resolves a group token’s truncations on the caller’s client', async () => {
    await inTx.resolvePageRead(paramsFor({ group: PERIOD_TOKEN }));
    await inTx.resolveGroupRestriction({
      columns: [{ key: 'created_on', label: 'Created' }],
      params: new URLSearchParams({ group: PERIOD_TOKEN }),
    });

    expect(capabilityClients()).toStrictEqual([fakeTx, fakeTx]);
  });

  it('deletes on the caller’s client', async () => {
    await inTx.deleteRow(7);

    expect(vi.mocked(deleteRows).mock.calls[0]?.[0].tx).toBe(fakeTx);
  });

  it('answers a page request with every read on the caller’s client', async () => {
    await inTx.pageLoader({
      request: new Request(
        `http://localhost/items/page?limit=10&skip=0&group=${encodeURIComponent(PERIOD_TOKEN)}`,
      ),
    });

    expect(capabilityClients()).toStrictEqual([fakeTx]);
    expect(rowAndCountClients()).toStrictEqual([fakeTx, fakeTx]);
  });

  it('opens the table’s first page on the caller’s client through the source', async () => {
    await inTx.source.fetchPage({ effectiveSorting: [], filters: {} });
    await inTx.source.resolveGroupingCapabilities();

    expect(firstSelect()?.tx).toBe(fakeTx);
    expect(capabilityClients()).toStrictEqual([fakeTx]);
  });

  it('leaves the reader it was bound from on the pool', async () => {
    await reader.deleteRow(7);
    await reader.selectGroupingCapabilities();

    expect(vi.mocked(deleteRows).mock.calls[0]?.[0].tx).toBeUndefined();
    expect(capabilityClients()).toStrictEqual([undefined]);
  });
});

describe('a reader with a time zone for a date column', () => {
  const zoned = createTablePageReader<
    { readonly created_on: string; readonly id: number },
    'id'
  >({
    primaryKey: 'id',
    target: TARGET,
    timeZones: { created_on: 'Europe/Madrid' },
  });
  const onTheDay = {
    created_on: { operator: 'equals', type: 'date', value: '2026-12-26' },
  } as const;
  const dayBounds = [
    {
      column: 'created_on',
      operator: 'gte',
      value: '2026-12-26 00:00:00 Europe/Madrid',
    },
    {
      column: 'created_on',
      operator: 'lt',
      value: '2026-12-27 00:00:00 Europe/Madrid',
    },
  ];

  it('starts the days of a requested filter at midnight in that zone', async () => {
    const resolved = await zoned.resolvePageRead(
      paramsFor({ filter: JSON.stringify(onTheDay) }),
    );

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual(
      dayBounds,
    );
  });

  it('counts and reads the first page of the source on the same days', async () => {
    await zoned.source.fetchPage({ effectiveSorting: [], filters: onTheDay });

    expect(vi.mocked(selectRows).mock.lastCall?.[0].filters).toStrictEqual(
      dayBounds,
    );
    expect(vi.mocked(getRowsCount).mock.lastCall?.[0].filters).toStrictEqual(
      dayBounds,
    );
  });

  it('keeps the zone on the reads bound to a transaction', async () => {
    const resolved = await zoned
      .inTransaction({ tx: fakeTx })
      .resolvePageRead(paramsFor({ filter: JSON.stringify(onTheDay) }));

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual(
      dayBounds,
    );
  });

  const dayGroup = {
    ...grouping(['created_on']),
    periods: { created_on: 'day' },
  } as const;

  it('truncates a period group in that zone', async () => {
    await zoned.selectPage({ ...readArgs, grouping: dayGroup });

    expect(
      vi.mocked(selectGroupedRows).mock.lastCall?.[0].timeZones,
    ).toStrictEqual({ created_on: 'Europe/Madrid' });
  });

  it('opens a period group on the rows up to the next midnight in that zone', async () => {
    vi.mocked(getColumnGroupingCapabilities).mockResolvedValueOnce({
      created_on: {
        aggregates: ['count'],
        canGroup: true,
        column: 'created_on',
        periods: ['day'],
        role: 'dimension',
        typeName: 'timestamptz',
      },
    });

    const resolved = await zoned.resolvePageRead(
      paramsFor({
        group: JSON.stringify({
          isSubtotal: false,
          keys: ['created_on'],
          path: [{ columnKey: 'created_on', value: '2026-12-25T23:00:00Z' }],
          periods: dayGroup.periods,
        }),
      }),
    );

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual([
      {
        column: 'created_on',
        operator: 'gte',
        value: new Date('2026-12-25T23:00:00Z'),
      },
      dayBounds[1],
    ]);
  });
});

describe('the time zones a reader is created with', () => {
  type ZonedRow = { readonly created_on: string; readonly id: number };

  it('refuses a column outside the target’s allowed columns at creation', () => {
    expect(() =>
      createTablePageReader<
        { readonly created_at: string; readonly id: number },
        'id'
      >({
        primaryKey: 'id',
        target: TARGET,
        timeZones: { created_at: 'UTC' },
      }),
    ).toThrow(
      'timeZones names the column "created_at", which is not one of the allowed columns.',
    );
  });

  it('refuses a time zone the runtime does not know at creation', () => {
    expect(() =>
      createTablePageReader<ZonedRow, 'id'>({
        primaryKey: 'id',
        target: TARGET,
        timeZones: { created_on: 'Europe/Madird' },
      }),
    ).toThrow(
      'timeZones gives the column "created_on" the time zone "Europe/Madird", which is not one the runtime knows.',
    );
  });

  it('refuses a numeric offset at creation', () => {
    expect(() =>
      createTablePageReader<ZonedRow, 'id'>({
        primaryKey: 'id',
        target: TARGET,
        timeZones: { created_on: '+01:00' },
      }),
    ).toThrow('timeZones gives the column "created_on" the offset "+01:00"');
  });

  it('types the keys as the columns of the row', () => {
    expectTypeOf<
      Parameters<typeof createTablePageReader<ZonedRow, 'id'>>[0]['timeZones']
    >().toEqualTypeOf<
      Readonly<Partial<Record<'created_on' | 'id', string>>> | undefined
    >();
  });
});

describe('a reader with a filter mapper for a column', () => {
  type ContactRow = { readonly id: number; readonly name: string };

  const digits = createTablePageReader<ContactRow, 'id'>({
    filterMappers: {
      name: (filter) => {
        return filter.type === 'text'
          ? { ...filter, value: filter.value.replaceAll(/\D/gu, '') }
          : undefined;
      },
    },
    primaryKey: 'id',
    target: TARGET,
  });
  const typed = {
    name: { operator: 'contains', type: 'text', value: '611 00-02' },
    status: { operator: 'equals', type: 'text', value: '1 a' },
  } as const;
  const asDigits = [
    { column: 'name', operator: 'ilike', value: '%6110002%' },
    { column: 'status', operator: 'eq', value: '1 a' },
  ];

  it('maps the filter of a requested page, and of no other column', async () => {
    const resolved = await digits.resolvePageRead(
      paramsFor({ filter: JSON.stringify(typed) }),
    );

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual(
      asDigits,
    );
  });

  it('reads and counts the first page of the source by the mapped filter', async () => {
    await digits.source.fetchPage({ effectiveSorting: [], filters: typed });

    expect(vi.mocked(selectRows).mock.lastCall?.[0].filters).toStrictEqual(
      asDigits,
    );
    expect(vi.mocked(getRowsCount).mock.lastCall?.[0].filters).toStrictEqual(
      asDigits,
    );
  });

  it('groups by the mapped filter', async () => {
    await digits.source.fetchPage({
      effectiveSorting: [],
      filters: typed,
      grouping: grouping(['status']),
    });

    expect(
      vi.mocked(selectGroupedRows).mock.lastCall?.[0].filters,
    ).toStrictEqual(asDigits);
  });

  it('reads as without the filter when the mapper answers nothing', async () => {
    const resolved = await digits.resolvePageRead(
      paramsFor({
        filter: JSON.stringify({
          name: { operator: 'isEmpty', type: 'empty' },
        }),
      }),
    );

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual([]);
  });

  it.each([
    { bound: digits.inTransaction({ tx: fakeTx }), how: 'a transaction' },
    {
      bound: digits.withSortOrders({ name: { collation: 'C' } }),
      how: 'other sort orders',
    },
  ])('keeps the mapper on the reads bound to $how', async ({ bound }) => {
    const resolved = await bound.resolvePageRead(
      paramsFor({ filter: JSON.stringify(typed) }),
    );

    expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual(
      asDigits,
    );
  });

  it('refuses a mapper for a column it may not read, at creation', () => {
    expect(() =>
      createTablePageReader<
        { readonly id: number; readonly phone: string },
        'id'
      >({
        filterMappers: { phone: (filter) => filter },
        primaryKey: 'id',
        target: TARGET,
      }),
    ).toThrow(
      'filterMappers names the column "phone", which is not one of the allowed columns.',
    );
  });
});

describe('a reader that ignores accents', () => {
  type Named = {
    readonly id: number;
    readonly name: string;
    readonly status: string;
  };

  const toReader = (
    ignoreAccents: CreateTablePageReaderArgs<
      'id',
      keyof Named
    >['ignoreAccents'],
  ) =>
    createTablePageReader<Named, 'id'>({
      ignoreAccents,
      primaryKey: 'id',
      target: TARGET,
    });
  const typed = {
    name: { operator: 'contains', type: 'text', value: 'josé' },
    status: { operator: 'contains', type: 'text', value: 'é' },
  } as const;
  const plainName = { column: 'name', operator: 'ilike', value: '%josé%' };
  const plainStatus = { column: 'status', operator: 'ilike', value: '%é%' };
  const freeName = { ...plainName, ignoreAccents: true };
  const freeStatus = { ...plainStatus, ignoreAccents: true };

  it.each([
    { expected: [plainName, plainStatus], ignoreAccents: undefined },
    { expected: [freeName, freeStatus], ignoreAccents: true },
    { expected: [freeName, plainStatus], ignoreAccents: ['name'] },
  ] as const)(
    'marks the filters of a requested page for $ignoreAccents',
    async ({ expected, ignoreAccents }) => {
      const resolved = await toReader(ignoreAccents).resolvePageRead(
        paramsFor({ filter: JSON.stringify(typed) }),
      );

      expect(resolved.kind === 'read' && resolved.read.filters).toStrictEqual(
        expected,
      );
    },
  );

  it('refuses a column outside the allowed ones when the reader is made', () => {
    expect(() =>
      createTablePageReader<
        { readonly id: number; readonly phone: string },
        'id'
      >({ ignoreAccents: ['phone'], primaryKey: 'id', target: TARGET }),
    ).toThrow(
      'ignoreAccents names the column "phone", which is not one of the allowed columns.',
    );
  });
});

describe('a reader that places empty values', () => {
  const placed = createTablePageReader<
    {
      readonly created_on: string;
      readonly id: number;
      readonly name: string;
    },
    'id'
  >({
    emptyValues: { columns: { created_on: 'first' }, others: 'last' },
    primaryKey: 'id',
    target: TARGET,
  });

  it('reads the page with the place of each column, and none for the primary key', async () => {
    await placed.selectPage({
      ...readArgs,
      sort: [
        { column: 'name', direction: 'desc' },
        { column: 'created_on', direction: 'desc' },
        { column: 'id', direction: 'desc' },
      ],
    });

    expect(vi.mocked(selectRows).mock.lastCall?.[0].sort).toStrictEqual([
      { column: 'name', direction: 'desc', nulls: 'last' },
      { column: 'created_on', direction: 'desc', nulls: 'first' },
      { column: 'id', direction: 'desc' },
    ]);
  });

  it('refuses a column it may not read, at creation', () => {
    expect(() =>
      createTablePageReader<
        { readonly id: number; readonly sent_on: string },
        'id'
      >({
        emptyValues: { columns: { sent_on: 'first' } },
        primaryKey: 'id',
        target: TARGET,
      }),
    ).toThrow(
      'emptyValues names the column "sent_on", which is not one of the allowed columns.',
    );
  });

  it('refuses the primary key when the reader is made', () => {
    expect(() =>
      createTablePageReader<{ readonly id: number }, 'id'>({
        emptyValues: { columns: { id: 'first' } },
        primaryKey: 'id',
        target: TARGET,
      }),
    ).toThrow(
      'emptyValues names the primary key "id", which has no empty values to place.',
    );
  });
});
