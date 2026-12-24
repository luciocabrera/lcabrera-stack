import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';

import { describe, expect, expectTypeOf, it, vi } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table';
import type { DataKey, TableMetaState } from '#ui/components/Table/Table.types';

import { serializeStateSlice } from '#ui/components/Table/utils';
import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

import { action } from '../actions/persist-cookie.action';
import { createTableRouteLoader } from './createTableRouteLoader.util';

type DefaultColumnVisibility = NonNullable<
  Parameters<
    typeof createTableRouteLoader<Row, Page>
  >[0]['defaultColumnVisibility']
>;

type Page = {
  readonly data: readonly Row[];
};

type Row = {
  readonly id: number;
  readonly name: string;
  readonly search: string;
};

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'string', key: 'search', label: 'Search' },
];

const DEFAULT_HIDDEN: readonly DataKey<Row>[] = ['id', 'search'];

const EMPTY_PAGE: Page = { data: [] };

const savedVisibilityCookie = async (hidden: readonly string[]) => {
  const { key, value } = serializeStateSlice({
    appId: 'test-app',
    persistenceKey: 'rows',
    slice: 'columnVisibility',
    value: new Set(hidden),
  });
  const body = new FormData();

  body.set('currentUrl', '/rows');
  body.set(
    'entries',
    JSON.stringify([{ key, searchParamKey: '', searchParamValue: '', value }]),
  );

  const response = (await action({
    request: new Request(`http://localhost${PERSIST_COOKIE_ACTION}`, {
      body,
      headers: { 'Sec-Fetch-Site': 'same-origin' },
      method: 'POST',
    }),
  } as ActionFunctionArgs)) as Response;

  return response.headers
    .getSetCookie()
    .map((header) => header.split(';', 1)[0])
    .join('; ');
};

const load = async ({
  cookie,
  defaultColumnVisibility,
  meta,
}: {
  readonly cookie?: string;
  readonly defaultColumnVisibility?: readonly DataKey<Row>[];
  readonly meta?: Partial<TableMetaState>;
} = {}) => {
  const fetchPage = vi.fn(async () => ({ data: [] }));
  const result = await createTableRouteLoader<Row, Page>({
    appId: 'test-app',
    columns: COLUMNS,
    ...(defaultColumnVisibility !== undefined && { defaultColumnVisibility }),
    fetchPage,
    ...(meta !== undefined && { meta }),
    persistenceKey: 'rows',
    tableName: 'rows',
    title: { plural: 'Rows', singular: 'Row' },
  })({
    request: new Request('http://localhost/rows', {
      headers: cookie === undefined ? undefined : { cookie },
    }),
  } as LoaderFunctionArgs);

  return result.columnsState.columnVisibility;
};

describe('createTableRouteLoader defaultColumnVisibility', () => {
  it('hides the default columns when nothing is saved', async () => {
    expect(
      await load({ defaultColumnVisibility: DEFAULT_HIDDEN }),
    ).toStrictEqual(new Set(['id', 'search']));
  });

  it('drops a default entry that names a column the route does not declare', async () => {
    expect(
      await load({
        defaultColumnVisibility: [
          'archivedAt',
          'search',
        ] as unknown as readonly DataKey<Row>[],
      }),
    ).toStrictEqual(new Set(['search']));
  });

  it('reads a saved hidden set instead of the default', async () => {
    const cookie = await savedVisibilityCookie(['name']);

    expect(
      await load({ cookie, defaultColumnVisibility: DEFAULT_HIDDEN }),
    ).toStrictEqual(new Set(['name']));
  });

  it('keeps a default-hidden column shown once that choice is saved', async () => {
    const cookie = await savedVisibilityCookie(['search']);

    expect(
      await load({ cookie, defaultColumnVisibility: DEFAULT_HIDDEN }),
    ).toStrictEqual(new Set(['search']));
  });

  it('keeps every column shown once an empty hidden set is saved', async () => {
    const cookie = await savedVisibilityCookie([]);

    expect(cookie).toContain('table-state-test-app-rows-columnVisibility=');
    expect(
      await load({ cookie, defaultColumnVisibility: DEFAULT_HIDDEN }),
    ).toStrictEqual(new Set());
  });

  it('applies the default on a route whose column layout is not saved, whatever the cookie holds', async () => {
    const cookie = await savedVisibilityCookie([]);

    expect(
      await load({
        cookie,
        defaultColumnVisibility: DEFAULT_HIDDEN,
        meta: { isColumnLayoutTransient: true },
      }),
    ).toStrictEqual(new Set(['id', 'search']));
  });

  it('shows every column without the option, as before', async () => {
    const cookie = await savedVisibilityCookie(['name']);

    expect(await load()).toStrictEqual(new Set());
    expect(await load({ cookie })).toStrictEqual(new Set(['name']));
  });
});

describe('createTableRouteLoader defaultColumnVisibility types', () => {
  it('takes a plain array literal of row keys, the row type inferred from the columns', () => {
    const loader = createTableRouteLoader({
      appId: 'test-app',
      columns: COLUMNS,
      defaultColumnVisibility: ['id', 'search'],
      fetchPage: async () => EMPTY_PAGE,
      persistenceKey: 'rows',
      tableName: 'rows',
      title: { plural: 'Rows', singular: 'Row' },
    });

    expectTypeOf(loader).toBeFunction();
    expectTypeOf<['id', 'search']>().toExtend<DefaultColumnVisibility>();
  });

  it('refuses a key that names no field of the row', () => {
    expectTypeOf<
      ['id', 'archivedAt']
    >().not.toExtend<DefaultColumnVisibility>();
  });

  it('refuses a Set, so the keys are never widened to string', () => {
    expectTypeOf<Set<string>>().not.toExtend<DefaultColumnVisibility>();
  });
});
