import { describe, expect, it } from 'vite-plus/test';

import type { ColumnFiltersState } from '#ui/components/Table/Table.types';

import { resolveColumnFilterUpdate } from './resolveColumnFilterUpdate.util';

type Row = {
  readonly priority: string;
  readonly status: string;
};

describe('resolveColumnFilterUpdate', () => {
  it('adds or replaces a single column filter and builds the persistence entry', () => {
    const result = resolveColumnFilterUpdate<Row>({
      columnFiltersState: {
        status: {
          operator: 'equals',
          type: 'text',
          value: 'active',
        },
      } as ColumnFiltersState<Row>,
      columnKey: 'priority',
      filter: {
        operator: 'equals',
        type: 'text',
        value: 'high',
      },
    });

    expect(result.columnFilters).toEqual({
      priority: {
        operator: 'equals',
        type: 'text',
        value: 'high',
      },
      status: {
        operator: 'equals',
        type: 'text',
        value: 'active',
      },
    });
    expect(result.persistenceEntry).toEqual({
      searchParamKey: 'filters',
      searchParamValue: '{"status":["eq","active"],"priority":["eq","high"]}',
    });
  });

  it('removes a filter when null is provided', () => {
    const result = resolveColumnFilterUpdate<Row>({
      columnFiltersState: {
        priority: {
          operator: 'equals',
          type: 'text',
          value: 'high',
        },
        status: {
          operator: 'equals',
          type: 'text',
          value: 'active',
        },
      } as ColumnFiltersState<Row>,
      columnKey: 'status',
      filter: undefined,
    });

    expect(result.columnFilters).toEqual({
      priority: {
        operator: 'equals',
        type: 'text',
        value: 'high',
      },
    });
  });

  it('records removing the last filter as the empty envelope on a route with default filters', () => {
    const result = resolveColumnFilterUpdate<Row>({
      columnFiltersState: {
        status: { operator: 'equals', type: 'text', value: 'active' },
      } as ColumnFiltersState<Row>,
      columnKey: 'status',
      filter: null,
      hasDefaultFilters: true,
    });

    expect(result.columnFilters).toStrictEqual({});
    expect(result.persistenceEntry).toStrictEqual({
      searchParamKey: 'filters',
      searchParamValue: '{}',
    });
  });

  it('drops the param for the last filter removed on a route without default filters', () => {
    const result = resolveColumnFilterUpdate<Row>({
      columnFiltersState: {
        status: { operator: 'equals', type: 'text', value: 'active' },
      } as ColumnFiltersState<Row>,
      columnKey: 'status',
      filter: null,
    });

    expect(result.persistenceEntry).toStrictEqual({
      searchParamKey: 'filters',
      searchParamValue: undefined,
    });
  });
});
