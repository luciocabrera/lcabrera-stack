import { describe, expect, it } from 'vite-plus/test';

import { assertFilterMappers } from './assert-filter-mappers.util.ts';

const columns = ['id', 'phone'];

describe('assertFilterMappers', () => {
  it('accepts mappers of allowed columns, and none', () => {
    expect(() => {
      assertFilterMappers({
        columns,
        filterMappers: { phone: (filter) => filter },
      });
      assertFilterMappers({ columns, filterMappers: {} });
    }).not.toThrow();
  });

  it('refuses a column outside the allowed ones, naming it', () => {
    expect(() => {
      assertFilterMappers({
        columns,
        filterMappers: {
          mobile: (filter) => filter,
          phone: (filter) => filter,
        },
      });
    }).toThrow(
      new RangeError(
        'filterMappers names the column "mobile", which is not one of the allowed columns.',
      ),
    );
  });
});
