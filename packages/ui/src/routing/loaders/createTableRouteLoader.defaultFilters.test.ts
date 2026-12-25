import { describe, expect, expectTypeOf, it, vi } from 'vite-plus/test';

import type { ColumnFiltersState, TableColumn } from '#ui/components/Table';
import type { TableMetaState } from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { queryStaticRoute } from '#ui/utils/tests/queryStaticRoute.util';
import { serializeExplicitFiltersToURL } from '#ui/utils/urlState';

import type { TableRouteLoaderData } from './createTableRouteLoader.util';

import { createTableRouteLoader } from './createTableRouteLoader.util';

type DefaultFilters = NonNullable<
  Parameters<typeof createTableRouteLoader<Row, Page>>[0]['defaultFilters']
>;

type FetchPageArgs = {
  readonly filters: ColumnFiltersState<Row>;
};

type Page = {
  readonly data: readonly Row[];
};

type Row = {
  readonly archivedAt: string;
  readonly id: number;
  readonly name: string;
  readonly placedOn: string;
  readonly status: string;
};

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'date', key: 'placedOn', label: 'Placed on' },
  { dataType: 'string', key: 'status', label: 'Status' },
];

const DEFAULT_FILTERS: DefaultFilters = {
  placedOn: { operator: 'after', type: 'date', value: '2026-12-25' },
};

const EMPTY_PAGE: Page = { data: [] };

const filtersUrl = (filters: Readonly<Record<string, ColumnFilter>>) =>
  `http://localhost/rows?filters=${encodeURIComponent(
    serializeExplicitFiltersToURL(filters),
  )}`;

const load = async ({
  cookie,
  defaultFilters,
  includeFilters,
  meta,
  url = 'http://localhost/rows',
}: {
  readonly cookie?: string;
  readonly defaultFilters?: DefaultFilters;
  readonly includeFilters?: boolean;
  readonly meta?: Partial<TableMetaState>;
  readonly url?: string;
} = {}) => {
  const fetchPage = vi.fn<(args: FetchPageArgs) => Promise<Page>>(
    async () => EMPTY_PAGE,
  );
  const loader = createTableRouteLoader<Row, Page>({
    appId: 'test-app',
    columns: COLUMNS,
    ...(defaultFilters !== undefined && { defaultFilters }),
    fetchPage,
    ...(includeFilters !== undefined && { includeFilters }),
    ...(meta !== undefined && { meta }),
    persistenceKey: 'rows',
    tableName: 'rows',
    title: { plural: 'Rows', singular: 'Row' },
  });
  const { loaderData } = await queryStaticRoute({
    ...(cookie !== undefined && { cookie }),
    routeId: 'rows',
    routes: [{ id: 'rows', loader, path: '/rows' }],
    url,
  });

  return {
    filters: fetchPage.mock.calls[0]?.[0].filters,
    result: loaderData as TableRouteLoaderData<Row, Page>,
  };
};

describe('createTableRouteLoader defaultFilters', () => {
  it('reads a request with no filter state through the default, and returns it as the active filters', async () => {
    const { filters, result } = await load({ defaultFilters: DEFAULT_FILTERS });

    expect(filters).toStrictEqual(DEFAULT_FILTERS);
    expect(result.columnsState.columnFilters).toStrictEqual(DEFAULT_FILTERS);
  });

  it('lets filters in the URL override it', async () => {
    const urlFilters = {
      status: { operator: 'equals', type: 'select', values: ['open'] },
    } satisfies Record<string, ColumnFilter>;
    const { filters, result } = await load({
      defaultFilters: DEFAULT_FILTERS,
      url: filtersUrl(urlFilters),
    });

    expect(filters).toStrictEqual(urlFilters);
    expect(result.columnsState.columnFilters).toStrictEqual(urlFilters);
  });

  it('reads an explicit empty filters param as no filter, not as the default', async () => {
    const { filters, result } = await load({
      defaultFilters: DEFAULT_FILTERS,
      url: filtersUrl({}),
    });

    expect(filters).toStrictEqual({});
    expect(result.columnsState.columnFilters).toStrictEqual({});
  });

  it('drops a default entry the same way it drops the same entry from the URL', async () => {
    const entries = {
      archivedAt: { operator: 'after', type: 'date', value: '2026-01-01' },
      name: { operator: 'contains', type: 'text', value: 'ann' },
      placedOn: { operator: 'contains', type: 'text', value: '2026' },
      status: { operator: 'isEmpty', type: 'empty' },
    } satisfies DefaultFilters;

    const fromDefault = await load({ defaultFilters: entries });
    const fromUrl = await load({ url: filtersUrl(entries) });

    expect(fromDefault.filters).toStrictEqual({
      name: { operator: 'contains', type: 'text', value: 'ann' },
      status: { operator: 'isEmpty', type: 'empty' },
    });
    expect(fromDefault.filters).toStrictEqual(fromUrl.filters);
    expect(fromDefault.result.columnsState.columnFilters).toStrictEqual(
      fromUrl.result.columnsState.columnFilters,
    );
  });

  it('drops a default entry naming a field that is not on the row at all', async () => {
    const { filters } = await load({
      defaultFilters: {
        ...DEFAULT_FILTERS,
        unknownField: { operator: 'contains', type: 'text', value: 'x' },
      } as DefaultFilters,
    });

    expect(filters).toStrictEqual(DEFAULT_FILTERS);
  });

  it('tells the client a default exists, so removing it can record itself', async () => {
    const { result } = await load({ defaultFilters: DEFAULT_FILTERS });

    expect(result.metaState.hasDefaultFilters).toBe(true);
  });

  it('reports no default where the route declared none', async () => {
    const { result } = await load();

    expect(result.metaState.hasDefaultFilters).toBe(false);
  });

  it('refuses a route meta or a cookie claiming a default it did not declare', async () => {
    const uiFlags = encodeURIComponent(
      JSON.stringify({ value: { hasDefaultFilters: true }, version: 1 }),
    );
    const { result } = await load({
      cookie: `table-state-test-app-rows-uiFlags=${uiFlags}`,
      meta: { hasDefaultFilters: true },
    });

    expect(result.metaState.hasDefaultFilters).toBe(false);
  });

  it('applies no default on a route that does not read filters from the request', async () => {
    const { filters, result } = await load({
      defaultFilters: DEFAULT_FILTERS,
      includeFilters: false,
    });

    expect(filters).toStrictEqual({});
    expect(result.metaState.hasDefaultFilters).toBe(false);
  });

  it('applies the default to the nested param of a nested route', async () => {
    const absent = await load({
      defaultFilters: DEFAULT_FILTERS,
      meta: { isUrlStateNested: true },
      url: filtersUrl({}),
    });
    const cleared = await load({
      defaultFilters: DEFAULT_FILTERS,
      meta: { isUrlStateNested: true },
      url: `http://localhost/rows?nested.filters=${encodeURIComponent('{}')}`,
    });

    expect(absent.filters).toStrictEqual(DEFAULT_FILTERS);
    expect(cleared.filters).toStrictEqual({});
  });

  it('filters nothing on a route that declares no default, as before', async () => {
    const { filters, result } = await load();
    const urlFilters = {
      name: { operator: 'contains', type: 'text', value: 'ann' },
    } satisfies Record<string, ColumnFilter>;
    const fromUrl = await load({ url: filtersUrl(urlFilters) });

    expect(filters).toStrictEqual({});
    expect(result.columnsState.columnFilters).toStrictEqual({});
    expect(fromUrl.filters).toStrictEqual(urlFilters);
  });
});

describe('createTableRouteLoader defaultFilters types', () => {
  it('takes a plain object literal keyed by the row, the row type inferred from the columns', () => {
    const loader = createTableRouteLoader({
      appId: 'test-app',
      columns: COLUMNS,
      defaultFilters: {
        placedOn: { operator: 'after', type: 'date', value: '2026-12-25' },
        status: { operator: 'equals', type: 'select', values: ['open'] },
      },
      fetchPage: async () => EMPTY_PAGE,
      persistenceKey: 'rows',
      tableName: 'rows',
      title: { plural: 'Rows', singular: 'Row' },
    });

    expectTypeOf(loader).toBeFunction();
    expectTypeOf<keyof DefaultFilters>().toEqualTypeOf<keyof Row>();
    expectTypeOf<DefaultFilters['placedOn']>().toEqualTypeOf<
      ColumnFilter | undefined
    >();
  });

  it('refuses a key that names no field of the row', () => {
    expectTypeOf<{
      readonly unknownField: ColumnFilter;
    }>().not.toExtend<DefaultFilters>();
  });

  it('refuses a value that is not a column filter', () => {
    expectTypeOf<{
      readonly placedOn: { readonly type: 'date'; readonly value: string };
    }>().not.toExtend<DefaultFilters>();
    expectTypeOf<{
      readonly placedOn: '2026-12-25';
    }>().not.toExtend<DefaultFilters>();
  });
});
