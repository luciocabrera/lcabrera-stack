import type { LoaderFunctionArgs } from 'react-router';

import { describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState, TableColumn } from '#ui/components/Table';
import type { TableMetaState } from '#ui/components/Table/Table.types';

import { serializeSortingToURL } from '#ui/utils/urlState';

import { createTableRouteLoader } from './createTableRouteLoader.util';

type FetchPageArgs = {
  readonly effectiveSorting: SortingState<Row>;
};

type Row = {
  readonly archivedAt: string;
  readonly createdAt: string;
  readonly id: number;
  readonly name: string;
};

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'date', key: 'createdAt', label: 'Created' },
];

const DEFAULT_SORTING: SortingState<Row> = [
  { columnKey: 'createdAt', direction: 'desc' },
];

const sortingUrl = (sorting: SortingState<Row>) =>
  `http://localhost/rows?sorting=${encodeURIComponent(
    serializeSortingToURL({ sorting }) ?? '',
  )}`;

const load = async ({
  cookie,
  defaultSorting,
  meta,
  url = 'http://localhost/rows',
}: {
  readonly cookie?: string;
  readonly defaultSorting?: SortingState<Row>;
  readonly meta?: Partial<TableMetaState>;
  readonly url?: string;
} = {}) => {
  const fetchPage = vi.fn<
    (args: FetchPageArgs) => Promise<{ readonly data: readonly Row[] }>
  >(async () => ({ data: [] }));
  const result = await createTableRouteLoader<
    Row,
    { readonly data: readonly Row[] }
  >({
    appId: 'test-app',
    columns: COLUMNS,
    ...(defaultSorting !== undefined && { defaultSorting }),
    fetchPage,
    ...(meta !== undefined && { meta }),
    persistenceKey: 'rows',
    tableName: 'rows',
    title: { plural: 'Rows', singular: 'Row' },
  })({
    request: new Request(url, {
      headers: cookie === undefined ? undefined : { cookie },
    }),
  } as LoaderFunctionArgs);

  return {
    effectiveSorting: fetchPage.mock.calls[0]?.[0].effectiveSorting,
    result,
  };
};

const isActive = async (args: Parameters<typeof load>[0]) => {
  const { result } = await load(args);

  return result.metaState.isDefaultSortingActive;
};

describe('createTableRouteLoader defaultSorting', () => {
  it('reads a request with no sort in the default order, the primary key appended', async () => {
    const { effectiveSorting, result } = await load({
      defaultSorting: DEFAULT_SORTING,
    });

    expect(effectiveSorting).toStrictEqual([
      { columnKey: 'createdAt', direction: 'desc' },
      { columnKey: 'id', direction: 'asc' },
    ]);
    expect(result.columnsState.sorting).toStrictEqual(DEFAULT_SORTING);
  });

  it('lets a sort in the URL override it', async () => {
    const { effectiveSorting, result } = await load({
      defaultSorting: DEFAULT_SORTING,
      url: sortingUrl([{ columnKey: 'name', direction: 'asc' }]),
    });

    expect(effectiveSorting).toStrictEqual([
      { columnKey: 'name', direction: 'asc' },
      { columnKey: 'id', direction: 'asc' },
    ]);
    expect(result.columnsState.sorting).toStrictEqual([
      { columnKey: 'name', direction: 'asc' },
    ]);
    expect(result.metaState.startingSorting).toStrictEqual(DEFAULT_SORTING);
  });

  it('does not append the primary key twice when the default already sorts by it', async () => {
    const { effectiveSorting } = await load({
      defaultSorting: [{ columnKey: 'id', direction: 'desc' }],
    });

    expect(effectiveSorting).toStrictEqual([
      { columnKey: 'id', direction: 'desc' },
    ]);
  });

  it('drops a default entry naming a column absent from the route columns', async () => {
    const declared = await load({ defaultSorting: DEFAULT_SORTING });
    const withStale = await load({
      defaultSorting: [
        { columnKey: 'archivedAt', direction: 'asc' },
        ...DEFAULT_SORTING,
      ],
    });

    expect(withStale.effectiveSorting).toStrictEqual(declared.effectiveSorting);
    expect(withStale.result.columnsState.sorting).toStrictEqual(
      DEFAULT_SORTING,
    );
    expect(withStale.result.metaState.startingSorting).toStrictEqual(
      DEFAULT_SORTING,
    );
  });

  it('sends no starting order without a default', async () => {
    const { result } = await load();
    expect(result.metaState.startingSorting).toBeUndefined();
  });

  it('drops a default entry the same way it drops the same entry from the URL', async () => {
    const entries: SortingState<Row> = [
      { columnKey: 'actions', direction: 'asc' },
      { columnKey: 'archivedAt', direction: 'asc' },
      { columnKey: 'name' },
      { columnKey: 'createdAt', direction: 'desc' },
    ];

    const fromDefault = await load({ defaultSorting: entries });
    const fromUrl = await load({ url: sortingUrl(entries) });

    expect(fromDefault.effectiveSorting).toStrictEqual(
      fromUrl.effectiveSorting,
    );
    expect(fromDefault.result.columnsState.sorting).toStrictEqual(
      fromUrl.result.columnsState.sorting,
    );
  });

  it('reads a present but empty sorting param as no sort, not as the default', async () => {
    const { effectiveSorting, result } = await load({
      defaultSorting: DEFAULT_SORTING,
      url: `http://localhost/rows?sorting=${encodeURIComponent('{}')}`,
    });

    expect(effectiveSorting).toStrictEqual([
      { columnKey: 'id', direction: 'asc' },
    ]);
    expect(result.columnsState.sorting).toStrictEqual([]);
  });

  it('tells the client a default exists, so a clear can record itself', async () => {
    const { result } = await load({ defaultSorting: DEFAULT_SORTING });

    expect(result.metaState.hasDefaultSorting).toBe(true);
  });

  it('tells the client the default is in use only for a request with no sort of its own', async () => {
    expect(await isActive({ defaultSorting: DEFAULT_SORTING })).toBe(true);
    expect(
      await isActive({
        defaultSorting: DEFAULT_SORTING,
        url: sortingUrl(DEFAULT_SORTING),
      }),
    ).toBe(false);
    expect(
      await isActive({
        defaultSorting: DEFAULT_SORTING,
        url: `http://localhost/rows?sorting=${encodeURIComponent('{}')}`,
      }),
    ).toBe(false);
    expect(await isActive({})).toBe(false);
    expect(await isActive({ meta: { isDefaultSortingActive: true } })).toBe(
      false,
    );
  });

  it('reports no default where the route declared none', async () => {
    const { result } = await load();

    expect(result.metaState.hasDefaultSorting).toBe(false);
  });

  it('refuses a route meta or a cookie claiming a default it did not declare', async () => {
    const uiFlags = encodeURIComponent(
      JSON.stringify({ value: { hasDefaultSorting: true }, version: 1 }),
    );
    const { result } = await load({
      cookie: `table-state-test-app-rows-uiFlags=${uiFlags}`,
      meta: { hasDefaultSorting: true },
    });

    expect(result.metaState.hasDefaultSorting).toBe(false);
  });

  it('keeps primary-key order for a route that declares no default', async () => {
    const { effectiveSorting, result } = await load();

    expect(effectiveSorting).toStrictEqual([
      { columnKey: 'id', direction: 'asc' },
    ]);
    expect(result.columnsState.sorting).toStrictEqual([]);
  });
});
