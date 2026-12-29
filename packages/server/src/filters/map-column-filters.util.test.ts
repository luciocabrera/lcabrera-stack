import { describe, expect, it, vi } from 'vite-plus/test';

import type { ColumnFilter } from './filters.types.ts';

import { mapColumnFilters } from './map-column-filters.util.ts';

const phone: ColumnFilter = {
  operator: 'contains',
  type: 'text',
  value: '611 00',
};
const active: ColumnFilter = { type: 'boolean', value: true };

describe('mapColumnFilters', () => {
  it('uses the filter a mapper answers and keeps the others as they are', () => {
    const digits: ColumnFilter = { ...phone, value: '61100' };
    const toDigits = vi.fn(() => digits);

    expect(
      mapColumnFilters({
        filterMappers: { phone: toDigits },
        filters: { active, phone },
      }),
    ).toStrictEqual([
      ['active', active],
      ['phone', digits],
    ]);
    expect(toDigits).toHaveBeenCalledExactlyOnceWith(phone);
  });

  it('drops a filter its mapper answers nothing for', () => {
    expect(
      mapColumnFilters({
        filterMappers: { phone: () => undefined },
        filters: { active, phone },
      }),
    ).toStrictEqual([['active', active]]);
  });

  it('keeps the filter of a column whose mapper is left empty', () => {
    expect(
      mapColumnFilters({
        filterMappers: { phone: undefined },
        filters: { phone },
      }),
    ).toStrictEqual([['phone', phone]]);
  });

  it('takes no mapper from the prototype for a column a request names', () => {
    expect(
      mapColumnFilters({ filterMappers: {}, filters: { toString: phone } }),
    ).toStrictEqual([['toString', phone]]);
  });
});
