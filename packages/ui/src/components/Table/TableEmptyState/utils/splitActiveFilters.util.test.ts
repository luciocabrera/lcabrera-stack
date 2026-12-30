import { describe, expect, it } from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { splitActiveFilters } from './splitActiveFilters.util';

const contains = (value: string): ColumnFilter => ({
  operator: 'contains',
  type: 'text',
  value,
});

describe('splitActiveFilters', () => {
  it('keeps the searches apart from the other filters', () => {
    expect(
      splitActiveFilters({
        columnFilters: {
          city: contains('vigo'),
          code: contains('12'),
          name: contains('ana'),
        },
        searchKeys: ['name', 'code', 'note'],
      }),
    ).toStrictEqual({
      filterKeys: ['city'],
      hasFilters: true,
      hasReversedRange: false,
      hasSearch: true,
      searchKeys: ['name', 'code'],
      searchText: 'ana, 12',
    });
  });

  it('counts a filter the search box cannot show as a filter', () => {
    expect(
      splitActiveFilters({
        columnFilters: {
          name: { operator: 'notContains', type: 'text', value: 'ana' },
        },
        searchKeys: ['name'],
      }),
    ).toStrictEqual({
      filterKeys: ['name'],
      hasFilters: true,
      hasReversedRange: false,
      hasSearch: false,
      searchKeys: [],
      searchText: '',
    });
  });

  it('finds nothing active without filters', () => {
    expect(
      splitActiveFilters({ columnFilters: {}, searchKeys: ['name'] }),
    ).toStrictEqual({
      filterKeys: [],
      hasFilters: false,
      hasReversedRange: false,
      hasSearch: false,
      searchKeys: [],
      searchText: '',
    });
  });
});
