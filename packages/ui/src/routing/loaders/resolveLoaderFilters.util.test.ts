import { describe, expect, it } from 'vite-plus/test';

import type { ColumnFiltersState } from '#ui/components/Table';

import { resolveLoaderFilters } from './resolveLoaderFilters.util';

const ABSENT_PARAM = new URLSearchParams().get('filters');

type Row = {
  readonly name: string;
  readonly placedOn: string;
  readonly status: string;
};

const DEFAULT_FILTERS: Partial<ColumnFiltersState<Row>> = {
  placedOn: { operator: 'after', type: 'date', value: '2026-12-25' },
};

describe('resolveLoaderFilters', () => {
  it('applies the route default when the URL carried no filters param', () => {
    expect(
      resolveLoaderFilters<Row>({
        defaultFilters: DEFAULT_FILTERS,
        param: ABSENT_PARAM,
      }),
    ).toStrictEqual(DEFAULT_FILTERS);
  });

  it('filters nothing on an absent param when the route declared no default', () => {
    expect(resolveLoaderFilters<Row>({ param: ABSENT_PARAM })).toStrictEqual(
      {},
    );
  });

  it('prefers the URL over the default when the URL names a filter', () => {
    expect(
      resolveLoaderFilters<Row>({
        defaultFilters: DEFAULT_FILTERS,
        param: '{"name":["ct","ann"]}',
      }),
    ).toStrictEqual({
      name: { operator: 'contains', type: 'text', value: 'ann' },
    });
  });

  it('does not re-apply the default over a param that is present but empty', () => {
    expect(
      resolveLoaderFilters<Row>({
        defaultFilters: DEFAULT_FILTERS,
        param: '{}',
      }),
    ).toStrictEqual({});
    expect(
      resolveLoaderFilters<Row>({ defaultFilters: DEFAULT_FILTERS, param: '' }),
    ).toStrictEqual({});
  });

  it('does not re-apply the default over a malformed param', () => {
    expect(
      resolveLoaderFilters<Row>({
        defaultFilters: DEFAULT_FILTERS,
        param: 'not-json',
      }),
    ).toStrictEqual({});
  });

  it('applies no default when the request is not read for filters at all', () => {
    expect(
      resolveLoaderFilters<Row>({
        defaultFilters: DEFAULT_FILTERS,
        param: undefined,
      }),
    ).toStrictEqual({});
  });

  it('reads the default through the URL codec, so it holds the shape a reload would', () => {
    expect(
      resolveLoaderFilters<Row>({
        defaultFilters: {
          name: undefined,
          status: { operator: 'equals', type: 'select', value: 'open' },
        },
        param: ABSENT_PARAM,
      }),
    ).toStrictEqual({
      status: { operator: 'equals', type: 'select', values: ['open'] },
    });
  });

  it('reads an empty default as no filter', () => {
    expect(
      resolveLoaderFilters<Row>({ defaultFilters: {}, param: ABSENT_PARAM }),
    ).toStrictEqual({});
  });
});
