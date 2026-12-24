import { describe, expect, it } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table';

import { resolveLoaderSorting } from './resolveLoaderSorting.util';

const ABSENT_PARAM = new URLSearchParams().get('sorting');

type Row = { readonly createdAt: string; readonly name: string };

const DEFAULT_SORTING: SortingState<Row> = [
  { columnKey: 'createdAt', direction: 'desc' },
];

describe('resolveLoaderSorting', () => {
  it('applies the route default when the URL carried no sorting param', () => {
    expect(
      resolveLoaderSorting<Row>({
        defaultSorting: DEFAULT_SORTING,
        param: ABSENT_PARAM,
      }),
    ).toStrictEqual(DEFAULT_SORTING);
  });

  it('sorts nothing on an absent param when the route declared no default', () => {
    expect(resolveLoaderSorting<Row>({ param: ABSENT_PARAM })).toStrictEqual(
      [],
    );
  });

  it('prefers the URL over the default when the URL names a sort', () => {
    expect(
      resolveLoaderSorting<Row>({
        defaultSorting: DEFAULT_SORTING,
        param: '{"name":"asc"}',
      }),
    ).toStrictEqual([{ columnKey: 'name', direction: 'asc' }]);
  });

  it('does not re-apply the default over a param that is present but empty', () => {
    expect(
      resolveLoaderSorting<Row>({
        defaultSorting: DEFAULT_SORTING,
        param: '{}',
      }),
    ).toStrictEqual([]);
    expect(
      resolveLoaderSorting<Row>({ defaultSorting: DEFAULT_SORTING, param: '' }),
    ).toStrictEqual([]);
  });

  it('does not re-apply the default over a malformed param', () => {
    expect(
      resolveLoaderSorting<Row>({
        defaultSorting: DEFAULT_SORTING,
        param: 'not-json',
      }),
    ).toStrictEqual([]);
  });
});
