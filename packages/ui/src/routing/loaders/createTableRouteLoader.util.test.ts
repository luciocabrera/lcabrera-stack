import type { LoaderFunctionArgs } from 'react-router';

import { describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table';
import type {
  TableGroupingState,
  TableMetaState,
} from '#ui/components/Table/Table.types';

import { getInitialGroupingState } from '#ui/components/Table/contexts/TableConfig/utils';
import { serializeSortingToURL } from '#ui/utils/urlState';

import { createTableRouteLoader } from './createTableRouteLoader.util';

type Row = {
  readonly id: number;
  readonly name: string;
  readonly status: string;
};

const columns: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  { dataType: 'string', key: 'name', label: 'Name' },
  {
    dataType: 'string',
    filterOptionsDescriptor: { kind: 'static', values: ['Open', 'Closed'] },
    key: 'status',
    label: 'Status',
  },
];

const baseConfig = {
  appId: 'test-app',
  columns,
  persistenceKey: 'rows',
  schemaName: 'public',
  tableName: 'rows',
  title: { plural: 'Rows', singular: 'Row' },
} as const;

const response = { data: [], total: 0 };

type FetchPageArgs = {
  readonly grouping: TableGroupingState;
  readonly totalsPlacement: 'first' | 'last';
};

const NO_GROUPING = getInitialGroupingState({});

const groupingUrl = (param: string) =>
  `http://localhost/rows?grouping=${encodeURIComponent(param)}`;

const invoke = async ({
  config = {},
  cookie,
  url = 'http://localhost/rows',
}: {
  readonly config?: Partial<
    Extract<
      Parameters<typeof createTableRouteLoader<Row, typeof response>>[0],
      { readonly source?: never }
    >
  >;
  readonly cookie?: string;
  readonly url?: string;
} = {}) => {
  const fetchPage = vi.fn<(args: FetchPageArgs) => Promise<typeof response>>(
    async () => response,
  );
  const loader = createTableRouteLoader<Row, typeof response>({
    ...baseConfig,
    fetchPage,
    ...config,
  });
  const request = new Request(url, {
    headers: cookie === undefined ? undefined : { cookie },
  });
  const result = await loader({ request } as LoaderFunctionArgs);
  return { fetchPage, result };
};

const uiFlagsCookie = (state: Record<string, unknown>) =>
  `table-state-${baseConfig.appId}-${baseConfig.persistenceKey}-uiFlags=${encodeURIComponent(
    JSON.stringify({ value: state, version: 1 }),
  )}`;

const globalSettingsCookie = (settingsTabOrder: readonly string[]) =>
  `${baseConfig.appId}-global-settings=${encodeURIComponent(
    JSON.stringify({
      value: { tablePanel: { settingsTabOrder } },
      version: 1,
    }),
  )}`;

const watchUnhandledRejections = async (run: () => Promise<void>) => {
  const unhandled: unknown[] = [];
  const record = (reason: unknown) => {
    unhandled.push(reason);
  };

  process.on('unhandledRejection', record);

  try {
    await run();
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
  } finally {
    process.off('unhandledRejection', record);
  }

  return unhandled;
};

const rejectsLater = (message: string) =>
  new Promise<never>((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error(message));
    }, 0);
  });

const layoutCookie = ({
  slice,
  value,
}: {
  readonly slice: string;
  readonly value: unknown;
}) =>
  `table-state-${baseConfig.appId}-${baseConfig.persistenceKey}-${slice}=${encodeURIComponent(
    JSON.stringify({ value, version: 1 }),
  )}`;

describe('createTableRouteLoader', () => {
  it('returns fully serializable columnsState and metaState (no functions cross the loader boundary)', async () => {
    const { result } = await invoke({
      config: { filterOptions: { transport: 'loader' } },
    });

    expect(structuredClone(result.columnsState)).toStrictEqual(
      result.columnsState,
    );
    expect(structuredClone(result.metaState)).toStrictEqual(result.metaState);
  });

  it('bakes distinct descriptors onto filterable string columns when filterOptions is set', async () => {
    const { result } = await invoke({
      config: { filterOptions: { transport: 'loader' } },
    });

    const name = result.columnsState.columns.find(
      (column) => column.key === 'name',
    );
    expect(name?.filterOptionsDescriptor).toEqual({
      kind: 'distinct',
      params: { columnName: 'name', schemaName: 'public', tableName: 'rows' },
      transport: 'loader',
    });
    const status = result.columnsState.columns.find(
      (column) => column.key === 'status',
    );
    expect(status?.filterOptionsDescriptor).toEqual({
      kind: 'static',
      values: ['Open', 'Closed'],
    });
  });

  it('leaves columns untouched when filterOptions is omitted', async () => {
    const { result } = await invoke();

    expect(result.columnsState.columns).toBe(columns);
  });

  it('merges base meta, conditional schemaName, and route meta extras', async () => {
    const { result } = await invoke({
      config: {
        meta: {
          crud: { create: true, delete: true, read: true, update: true },
        },
      },
    });

    expect(result.metaState).toMatchObject({
      appId: 'test-app',
      crud: { create: true, delete: true, read: true, update: true },
      persistenceKey: 'rows',
      schemaName: 'public',
      tableName: 'rows',
      title: { plural: 'Rows', singular: 'Row' },
    });
  });

  it('omits schemaName from metaState when not provided', async () => {
    const { result } = await invoke({ config: { schemaName: undefined } });

    expect('schemaName' in result.metaState).toBe(false);
  });

  it('appends the primary-key tiebreaker to the sort passed to fetchPage, but keeps columnsState.sorting user-only', async () => {
    const sortingParam = serializeSortingToURL<Row>({
      sorting: [{ columnKey: 'name', direction: 'desc' }],
    });
    const { fetchPage, result } = await invoke({
      url: `http://localhost/rows?sorting=${encodeURIComponent(sortingParam ?? '')}`,
    });

    expect(result.columnsState.sorting).toEqual([
      { columnKey: 'name', direction: 'desc' },
    ]);
    expect(fetchPage).toHaveBeenCalledWith(
      expect.objectContaining({
        effectiveSorting: [
          { columnKey: 'name', direction: 'desc' },
          { columnKey: 'id', direction: 'asc' },
        ],
      }),
    );
  });

  it('passes fetchPage its promise straight through as dataPromise (unawaited)', async () => {
    const { fetchPage, result } = await invoke();

    expect(fetchPage).toHaveBeenCalledTimes(1);
    expect(result.dataPromise).toBe(fetchPage.mock.results[0]?.value);
  });

  it('gives one loader a fresh dataPromise per navigation, which is what re-suspends', async () => {
    const sortingParam = serializeSortingToURL<Row>({
      sorting: [{ columnKey: 'name', direction: 'asc' }],
    });
    const fetchPage = vi.fn(async () => response);
    const loader = createTableRouteLoader<Row, typeof response>({
      ...baseConfig,
      fetchPage,
    });

    const first = await loader({
      request: new Request('http://localhost/rows'),
    } as LoaderFunctionArgs);
    const second = await loader({
      request: new Request(
        `http://localhost/rows?sorting=${encodeURIComponent(sortingParam ?? '')}`,
      ),
    } as LoaderFunctionArgs);

    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(first.dataPromise).not.toBe(second.dataPromise);
  });

  it('returns only the fields its consumers read', async () => {
    const { result } = await invoke();

    expect(Object.keys(result).toSorted((a, b) => a.localeCompare(b))).toEqual([
      'columnsState',
      'dataPromise',
      'groupingState',
      'metaState',
    ]);
  });

  describe('capability meta', () => {
    it('ignores capabilities injected through the UI-flags cookie', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({
          isKeysetEnabled: true,
          isServerFilterEnabled: true,
        }),
      });

      expect(result.metaState.isKeysetEnabled).toBe(false);
      expect(result.metaState.isServerFilterEnabled).toBe(false);
    });

    it('ignores a groupDetailsPath injected through the UI-flags cookie', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({ groupDetailsPath: '/somewhere-else' }),
      });

      expect(result.metaState.groupDetailsPath).toBeUndefined();
    });

    it('ignores an isUrlStateNested injected through the UI-flags cookie', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({ isUrlStateNested: true }),
      });

      expect(result.metaState.isUrlStateNested).toBe(false);
    });

    it('ignores an isColumnLayoutTransient injected through the UI-flags cookie', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({ isColumnLayoutTransient: true }),
      });

      expect(result.metaState.isColumnLayoutTransient).toBe(false);
    });

    it('ignores lockedFilters injected through the UI-flags cookie', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({
          lockedFilters: {
            entries: [{ columnKey: 'status', label: 'Status', value: 'Open' }],
          },
        }),
      });

      expect(result.metaState.lockedFilters).toBeUndefined();
    });

    it('ignores a settingsTabOrder an earlier release left in the UI-flags cookie', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({ settingsTabOrder: ['details'] }),
      });

      expect(result.metaState.settingsTabOrder).toBeUndefined();
    });

    it('takes the settings tab order from the reader global preference', async () => {
      const { result } = await invoke({
        cookie: [
          uiFlagsCookie({ settingsTabOrder: ['sorting'] }),
          globalSettingsCookie(['details']),
        ].join('; '),
      });

      expect(result.metaState.settingsTabOrder?.[0]).toBe('details');
    });

    it('takes groupDetailsPath from the route meta, over any cookie value', async () => {
      const { result } = await invoke({
        config: { meta: { groupDetailsPath: '/declared' } },
        cookie: uiFlagsCookie({ groupDetailsPath: '/somewhere-else' }),
      });

      expect(result.metaState.groupDetailsPath).toBe('/declared');
    });

    it('still reads the UI flags the cookie legitimately carries', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({
          isKeysetEnabled: true,
          isTableSettingsOpen: true,
        }),
      });

      expect(result.metaState.isTableSettingsOpen).toBe(true);
      expect(result.metaState.isKeysetEnabled).toBe(false);
    });

    it('takes each capability from the route meta, over any cookie value', async () => {
      const { result } = await invoke({
        config: { meta: { isKeysetEnabled: true } },
        cookie: uiFlagsCookie({ isServerFilterEnabled: true }),
      });

      expect(result.metaState.isKeysetEnabled).toBe(true);
      expect(result.metaState.isServerFilterEnabled).toBe(false);
    });

    it('defaults every capability off when the route declares no meta', async () => {
      const { result } = await invoke();

      expect(result.metaState.isGroupingEnabled).toBe(false);
      expect(result.metaState.isKeysetEnabled).toBe(false);
      expect(result.metaState.isServerFilterEnabled).toBe(false);
    });
  });

  describe('grouping', () => {
    it('reads the grouping param and hands the keys to fetchPage', async () => {
      const { fetchPage, result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"keys":["status"]}'),
      });

      expect(fetchPage).toHaveBeenCalledWith(
        expect.objectContaining({
          grouping: {
            aggregates: [],
            keys: ['status'],
            mode: 'flat',
            periods: {},
            shares: [],
            totalsPlacement: 'last',
          },
        }),
      );
      expect(result.groupingState.keys).toEqual(['status']);
    });

    it('ignores the same param entirely when the route declares no flag', async () => {
      const { fetchPage, result } = await invoke({
        url: groupingUrl('{"keys":["status"]}'),
      });

      expect(fetchPage).toHaveBeenCalledWith(
        expect.objectContaining({ grouping: NO_GROUPING }),
      );
      expect(result.groupingState.keys).toEqual([]);
      expect(result.metaState.isGroupingEnabled).toBe(false);
    });

    it('cannot be switched on by the UI-flags cookie', async () => {
      const { fetchPage, result } = await invoke({
        cookie: uiFlagsCookie({ isGroupingEnabled: true }),
        url: groupingUrl('{"keys":["status"]}'),
      });

      expect(result.metaState.isGroupingEnabled).toBe(false);
      expect(fetchPage).toHaveBeenCalledWith(
        expect.objectContaining({ grouping: NO_GROUPING }),
      );
    });

    it('cannot have its applied keys forged through the UI-flags cookie', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        cookie: uiFlagsCookie({ groupingKeys: ['status'] }),
      });

      expect(result.groupingState.keys).toEqual([]);
    });

    it('degrades a malformed grouping param to grouping off', async () => {
      for (const param of [
        '{not-json',
        '{"keys":[7]}',
        '{"keys":"status"}',
        '["status"]',
        '{"keys":["status"],"mode":"cube"}',
      ]) {
        const { fetchPage, result } = await invoke({
          config: { meta: { isGroupingEnabled: true } },
          url: groupingUrl(param),
        });

        expect(result.groupingState.keys).toEqual([]);
        expect(fetchPage).toHaveBeenCalledWith(
          expect.objectContaining({ grouping: NO_GROUPING }),
        );
      }
    });

    it('degrades a hand-edited key that names no column to grouping off', async () => {
      const { fetchPage, result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"keys":["status; DROP TABLE rows"]}'),
      });

      expect(result.groupingState.keys).toEqual([]);
      expect(fetchPage).toHaveBeenCalledWith(
        expect.objectContaining({ grouping: NO_GROUPING }),
      );
    });

    it('refuses the whole key list when one key is unusable', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"keys":["status","nope"]}'),
      });

      expect(result.groupingState.keys).toEqual([]);
    });

    it('leaves the returned key set unchanged for a grouped route', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"keys":["status"]}'),
      });
      const returnedKeys = Object.keys(result);

      expect(returnedKeys.toSorted((a, b) => a.localeCompare(b))).toEqual([
        'columnsState',
        'dataPromise',
        'groupingState',
        'metaState',
      ]);
    });

    it('hands ungrouped routes the same fetchPage argument keys as grouped ones', async () => {
      const { fetchPage: ungrouped } = await invoke();
      const { fetchPage: grouped } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"keys":["status"]}'),
      });

      const keysOf = (mock: typeof ungrouped) =>
        Object.keys(mock.mock.calls[0]?.[0] ?? {}).toSorted((a, b) =>
          a.localeCompare(b),
        );

      expect(keysOf(ungrouped)).toEqual([
        'context',
        'effectiveSorting',
        'filters',
        'grouping',
        'request',
        'totalsPlacement',
      ]);
      expect(keysOf(grouped)).toEqual(keysOf(ungrouped));
    });

    it('applies several keys to the configured depth, in the order the URL gave them', async () => {
      const { fetchPage, result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"keys":["status","name"]}'),
      });

      expect(result.groupingState.keys).toEqual(['status', 'name']);
      expect(fetchPage).toHaveBeenCalledWith(
        expect.objectContaining({
          grouping: {
            aggregates: [],
            keys: ['status', 'name'],
            mode: 'flat',
            periods: {},
            shares: [],
            totalsPlacement: 'last',
          },
        }),
      );
    });

    it('carries the selected aggregates alongside the keys', async () => {
      const { fetchPage, result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"agg":["id:sum"],"keys":["status"]}'),
      });

      expect(result.groupingState.aggregates).toEqual([
        { columnKey: 'id', fn: 'sum' },
      ]);
      expect(fetchPage).toHaveBeenCalledWith(
        expect.objectContaining({
          grouping: {
            aggregates: [{ columnKey: 'id', fn: 'sum' }],
            keys: ['status'],
            mode: 'flat',
            periods: {},
            shares: [],
            totalsPlacement: 'last',
          },
        }),
      );
    });

    it('degrades an unrecognised aggregate token to grouping off, keys included', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        url: groupingUrl('{"agg":["id:median"],"keys":["status"]}'),
      });

      expect(result.groupingState.keys).toEqual([]);
      expect(result.groupingState.aggregates).toEqual([]);
    });

    it('cannot have its applied aggregates forged through the UI-flags cookie', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        cookie: uiFlagsCookie({
          groupingAggregates: [{ columnKey: 'id', fn: 'sum' }],
        }),
      });

      expect(result.groupingState.aggregates).toEqual([]);
    });
  });

  describe('grouping capabilities', () => {
    const capability = {
      quantity: {
        aggregates: ['avg', 'sum'],
        canGroup: false,
        column: 'quantity',
        periods: [],
        refusal: 'too-many-distinct',
        role: 'fact',
        typeName: 'numeric',
      },
    } as const;

    it('ships the resolved capabilities on the meta state', async () => {
      const { result } = await invoke({
        config: {
          meta: { isGroupingEnabled: true },
          resolveGroupingCapabilities: async () => capability,
        },
      });

      expect(result.metaState.groupingCapabilities).toEqual(capability);
    });

    it('never resolves them for a route that declared no grouping', async () => {
      const resolveGroupingCapabilities = vi.fn(async () => capability);
      const { result } = await invoke({
        config: { resolveGroupingCapabilities },
      });

      expect(resolveGroupingCapabilities).not.toHaveBeenCalled();
      expect(result.metaState.groupingCapabilities).toEqual({});
    });

    it('answers an empty map when a grouped route supplies no resolver', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
      });

      expect(result.metaState.groupingCapabilities).toEqual({});
    });

    it('fails with the catalogue error and leaves the failed page read handled', async () => {
      const unhandled = vi.fn();
      process.on('unhandledRejection', unhandled);

      try {
        await expect(
          invoke({
            config: {
              fetchPage: async () => {
                throw new Error('page read failed');
              },
              meta: { isGroupingEnabled: true },
              resolveGroupingCapabilities: async () => {
                throw new Error('catalogue read failed');
              },
            },
          }),
        ).rejects.toThrow('catalogue read failed');
        await new Promise((resolve) => setImmediate(resolve));
        await new Promise((resolve) => setImmediate(resolve));

        expect(unhandled).not.toHaveBeenCalled();
      } finally {
        process.off('unhandledRejection', unhandled);
      }
    });

    it('cannot have capabilities injected through the UI-flags cookie', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        cookie: uiFlagsCookie({ groupingCapabilities: capability }),
      });

      expect(result.metaState.groupingCapabilities).toEqual({});
    });

    it('starts the data fetch before awaiting the catalogue answer', async () => {
      const order: string[] = [];
      const { result } = await invoke({
        config: {
          fetchPage: async () => {
            order.push('fetchPage');
            return response;
          },
          meta: { isGroupingEnabled: true },
          resolveGroupingCapabilities: async () => {
            order.push('capabilities');
            return capability;
          },
        },
      });

      await result.dataPromise;

      expect(order).toEqual(['fetchPage', 'capabilities']);
    });
  });

  describe('a route-declared default grouping (#578)', () => {
    const defaultGrouping: TableGroupingState = {
      aggregates: [],
      keys: ['status'],
      mode: 'rollup',
      periods: {},
      shares: [],
      totalsPlacement: 'last',
    };

    const groupingConfig = {
      defaultGrouping,
      meta: { isGroupingEnabled: true },
    } as const;

    it('applies it when the URL carried no grouping param', async () => {
      const { fetchPage, result } = await invoke({ config: groupingConfig });

      expect(fetchPage.mock.calls[0]?.[0].grouping.keys).toStrictEqual([
        'status',
      ]);
      expect(result.groupingState.keys).toStrictEqual(['status']);
      expect(result.groupingState.mode).toBe('rollup');
    });

    it('lets the URL override it', async () => {
      const { fetchPage } = await invoke({
        config: groupingConfig,
        url: groupingUrl('{"keys":["name"]}'),
      });

      expect(fetchPage.mock.calls[0]?.[0].grouping.keys).toStrictEqual([
        'name',
      ]);
    });

    it('stays cleared when the URL says so explicitly', async () => {
      const { fetchPage } = await invoke({
        config: groupingConfig,
        url: groupingUrl('{"keys":[]}'),
      });

      expect(fetchPage.mock.calls[0]?.[0].grouping.keys).toStrictEqual([]);
    });

    it('is ignored by a route that never declared grouping', async () => {
      const { fetchPage, result } = await invoke({
        config: { defaultGrouping },
      });

      expect(fetchPage.mock.calls[0]?.[0].grouping.keys).toStrictEqual([]);
      expect(result.metaState.hasDefaultGrouping).toBe(false);
    });

    it('tells the client a default exists, so a clear can record itself', async () => {
      const { result } = await invoke({ config: groupingConfig });

      expect(result.metaState.hasDefaultGrouping).toBe(true);
    });

    it('reports no default where the route declared none', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
      });

      expect(result.metaState.hasDefaultGrouping).toBe(false);
    });

    it('refuses a cookie claiming the route has one', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        cookie: uiFlagsCookie({ hasDefaultGrouping: true }),
      });

      expect(result.metaState.hasDefaultGrouping).toBe(false);
    });
  });

  describe('totals placement (#578)', () => {
    it('defaults to last, so the emitted SQL is unchanged', async () => {
      const { fetchPage, result } = await invoke();

      expect(fetchPage.mock.calls[0]?.[0].totalsPlacement).toBe('last');
      expect(result.groupingState.totalsPlacement).toBe('last');
    });

    it('reads the persisted preference out of the UI-flags cookie', async () => {
      const { fetchPage, result } = await invoke({
        cookie: uiFlagsCookie({ totalsPlacement: 'first' }),
      });

      const args = fetchPage.mock.calls[0]?.[0];
      expect(args?.totalsPlacement).toBe('first');
      expect(args?.grouping.totalsPlacement).toBe('first');
      expect(result.groupingState.totalsPlacement).toBe('first');
      expect(result.metaState).not.toHaveProperty('totalsPlacement');
    });

    it('lets the param win over the cookie', async () => {
      const { fetchPage, result } = await invoke({
        cookie: uiFlagsCookie({ totalsPlacement: 'first' }),
        url: 'http://localhost/rows?totals=last',
      });

      const args = fetchPage.mock.calls[0]?.[0];
      expect(args?.totalsPlacement).toBe('last');
      expect(args?.grouping.totalsPlacement).toBe('last');
      expect(result.groupingState.totalsPlacement).toBe('last');
      expect(result.metaState).not.toHaveProperty('totalsPlacement');
    });

    it('puts the cookie placement on the grouping fetchPage receives, not the grouping-param default', async () => {
      const { fetchPage } = await invoke({
        config: { meta: { isGroupingEnabled: true } },
        cookie: uiFlagsCookie({ totalsPlacement: 'first' }),
        url: groupingUrl('{"keys":["status"]}'),
      });

      const args = fetchPage.mock.calls[0]?.[0];
      expect(args?.grouping.keys).toEqual(['status']);
      expect(args?.totalsPlacement).toBe('first');
      expect(args?.grouping.totalsPlacement).toBe('first');
    });

    it('falls back to last for a token outside the vocabulary', async () => {
      const { fetchPage } = await invoke({
        url: 'http://localhost/rows?totals=sideways',
      });

      expect(fetchPage.mock.calls[0]?.[0].totalsPlacement).toBe('last');
    });
  });

  describe('a locked grouping (#578)', () => {
    it('carries the route declaration to the client', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true, isGroupingLocked: true } },
      });

      expect(result.metaState.isGroupingLocked).toBe(true);
    });

    it('refuses a cookie claiming the grouping is unlocked', async () => {
      const { result } = await invoke({
        config: { meta: { isGroupingEnabled: true, isGroupingLocked: true } },
        cookie: uiFlagsCookie({ isGroupingLocked: false }),
      });

      expect(result.metaState.isGroupingLocked).toBe(true);
    });

    it('refuses a cookie claiming a lock the route never declared', async () => {
      const { result } = await invoke({
        cookie: uiFlagsCookie({ isGroupingLocked: true }),
      });

      expect(result.metaState.isGroupingLocked).toBe(false);
    });
  });

  describe('locked filters', () => {
    it('resolves them from the request and puts them on the meta', async () => {
      const { result } = await invoke({
        config: {
          resolveLockedFilters: ({ request }) => ({
            entries: [
              {
                columnKey: 'status',
                label: 'Status',
                value: new URL(request.url).searchParams.get('group') ?? '',
              },
            ],
          }),
        },
        url: 'http://localhost/rows?group=Open',
      });

      expect(result.metaState.lockedFilters).toEqual({
        entries: [{ columnKey: 'status', label: 'Status', value: 'Open' }],
      });
    });

    it('carries a refusal through rather than flattening it to no entries', async () => {
      const { result } = await invoke({
        config: {
          resolveLockedFilters: () => ({
            entries: [],
            refusal: 'This link does not name a group that can be read.',
          }),
        },
      });

      expect(result.metaState.lockedFilters).toEqual({
        entries: [],
        refusal: 'This link does not name a group that can be read.',
      });
    });

    it('awaits an async resolver', async () => {
      const { result } = await invoke({
        config: {
          resolveLockedFilters: async () => ({
            entries: [
              { columnKey: 'status', label: 'Status', value: 'Closed' },
            ],
          }),
        },
      });

      expect(result.metaState.lockedFilters).toEqual({
        entries: [{ columnKey: 'status', label: 'Status', value: 'Closed' }],
      });
    });

    it('leaves the meta field undefined when the route declares no resolver', async () => {
      const { result } = await invoke();

      expect(result.metaState.lockedFilters).toBeUndefined();
    });

    it('keeps a restriction the route declared statically on its meta', async () => {
      const declared = {
        entries: [{ columnKey: 'status', label: 'Status', value: 'Open' }],
      };

      const { result } = await invoke({
        config: { meta: { lockedFilters: declared } },
      });

      expect(result.metaState.lockedFilters).toEqual(declared);
    });

    it('prefers the per-request resolver over a static declaration', async () => {
      const { result } = await invoke({
        config: {
          meta: {
            lockedFilters: {
              entries: [
                { columnKey: 'status', label: 'Status', value: 'Declared' },
              ],
            },
          },
          resolveLockedFilters: () => ({
            entries: [
              { columnKey: 'status', label: 'Status', value: 'Resolved' },
            ],
          }),
        },
      });

      expect(result.metaState.lockedFilters).toEqual({
        entries: [{ columnKey: 'status', label: 'Status', value: 'Resolved' }],
      });
    });

    it('surfaces a rejecting capability resolver and leaves no unhandled rejection', async () => {
      const unhandled = await watchUnhandledRejections(async () => {
        await expect(
          invoke({
            config: {
              meta: { isGroupingEnabled: true },
              resolveGroupingCapabilities: async () => {
                throw new Error('catalogue');
              },
              resolveLockedFilters: async () => {
                throw new Error('restriction');
              },
            },
          }),
        ).rejects.toThrow('catalogue');
      });

      expect(unhandled).toEqual([]);
    });

    it('surfaces a synchronously throwing restriction resolver and leaves no unhandled rejection', async () => {
      const unhandled = await watchUnhandledRejections(async () => {
        await expect(
          invoke({
            config: {
              meta: { isGroupingEnabled: true },
              resolveGroupingCapabilities: () => rejectsLater('catalogue'),
              resolveLockedFilters: () => {
                throw new Error('restriction');
              },
            },
          }),
        ).rejects.toThrow('restriction');
      });

      expect(unhandled).toEqual([]);
    });

    it('starts the restriction resolver even when the capability resolver throws synchronously', async () => {
      const resolveLockedFilters = vi.fn(() => rejectsLater('restriction'));

      const unhandled = await watchUnhandledRejections(async () => {
        await expect(
          invoke({
            config: {
              meta: { isGroupingEnabled: true },
              resolveGroupingCapabilities: () => {
                throw new Error('catalogue');
              },
              resolveLockedFilters,
            },
          }),
        ).rejects.toThrow('catalogue');
      });

      expect(resolveLockedFilters).toHaveBeenCalledTimes(1);
      expect(unhandled).toEqual([]);
    });
  });

  describe('transient column layout', () => {
    it('opens at the declared columns whatever the layout cookie holds', async () => {
      const { result } = await invoke({
        config: { meta: { isColumnLayoutTransient: true } },
        cookie: layoutCookie({
          slice: 'columnOrder',
          value: ['status', 'name', 'id'],
        }),
      });

      expect(result.metaState.isColumnLayoutTransient).toBe(true);
      expect(result.columnsState.columnOrder).toEqual([]);
    });

    it('restores the persisted layout when the route does not declare it', async () => {
      const { result } = await invoke({
        cookie: layoutCookie({
          slice: 'columnOrder',
          value: ['status', 'name', 'id'],
        }),
      });

      expect(result.columnsState.columnOrder).toEqual(['status', 'name', 'id']);
    });
  });

  describe('a source', () => {
    const SOURCE_CAPABILITIES = {
      isGroupingEnabled: true,
      isKeysetEnabled: true,
      isServerFilterEnabled: true,
    } as const;

    const loadFromSource = async (meta?: Partial<TableMetaState>) => {
      const fetchPage = vi.fn<
        (args: FetchPageArgs) => Promise<typeof response>
      >(async () => response);
      const resolveGroupingCapabilities = vi.fn(async () => ({}));
      const loader = createTableRouteLoader<Row, typeof response>({
        appId: baseConfig.appId,
        columns,
        persistenceKey: baseConfig.persistenceKey,
        title: baseConfig.title,
        ...(meta !== undefined && { meta }),
        source: {
          capabilities: SOURCE_CAPABILITIES,
          fetchPage,
          pagePath: '/rows/page',
          resolveGroupingCapabilities,
          schemaName: 'sales',
          tableName: 'orders',
        },
      });
      const result = await loader({
        request: new Request('http://localhost/rows'),
      } as LoaderFunctionArgs);

      return { fetchPage, resolveGroupingCapabilities, result };
    };

    it('reads the first page, the names and the page path from the source', async () => {
      const { fetchPage, resolveGroupingCapabilities, result } =
        await loadFromSource();

      expect(fetchPage).toHaveBeenCalledOnce();
      expect(resolveGroupingCapabilities).toHaveBeenCalledOnce();
      expect(result.metaState).toEqual(
        expect.objectContaining({
          ...SOURCE_CAPABILITIES,
          pagePath: '/rows/page',
          schemaName: 'sales',
          tableName: 'orders',
        }),
      );
    });

    it("lets the route's meta turn off a capability the source serves", async () => {
      const { resolveGroupingCapabilities, result } = await loadFromSource({
        isGroupingEnabled: false,
      });

      expect(result.metaState.isGroupingEnabled).toBe(false);
      expect(result.metaState.isKeysetEnabled).toBe(true);
      expect(result.metaState.isServerFilterEnabled).toBe(true);
      expect(result.metaState.pagePath).toBe('/rows/page');
      expect(resolveGroupingCapabilities).not.toHaveBeenCalled();
    });
  });
});
