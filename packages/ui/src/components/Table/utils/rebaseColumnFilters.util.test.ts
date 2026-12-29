import { describe, expect, it } from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { isSameFilter, rebaseColumnFilters } from './rebaseColumnFilters.util';

const contains = (value: string): ColumnFilter => ({
  operator: 'contains',
  type: 'text',
  value,
});

describe('rebaseColumnFilters', () => {
  it('takes the new filter of a column the draft left alone', () => {
    expect(
      rebaseColumnFilters({
        applied: { name: contains('a') },
        draft: { name: contains('a') },
        next: { name: contains('b') },
      }),
    ).toStrictEqual({ name: contains('b') });
  });

  it('adds and removes what the draft never touched', () => {
    expect(
      rebaseColumnFilters({
        applied: { name: contains('a') },
        draft: { name: contains('a') },
        next: { city: contains('b') },
      }),
    ).toStrictEqual({ city: contains('b') });
  });

  it('keeps what the draft changed, added or removed', () => {
    expect(
      rebaseColumnFilters({
        applied: { city: contains('a'), name: contains('a') },
        draft: { code: contains('c'), name: contains('draft') },
        next: { city: contains('b'), name: contains('b') },
      }),
    ).toStrictEqual({ code: contains('c'), name: contains('draft') });
  });
});

describe('isSameFilter', () => {
  it('compares by content, and an absent filter only with another', () => {
    expect(isSameFilter({ filter: contains('a'), other: contains('a') })).toBe(
      true,
    );
    expect(isSameFilter({ filter: contains('a'), other: contains('b') })).toBe(
      false,
    );
    expect(isSameFilter({ filter: undefined, other: undefined })).toBe(true);
    expect(isSameFilter({ filter: contains('a'), other: undefined })).toBe(
      false,
    );
    expect(isSameFilter({ filter: undefined, other: contains('a') })).toBe(
      false,
    );
  });
});
