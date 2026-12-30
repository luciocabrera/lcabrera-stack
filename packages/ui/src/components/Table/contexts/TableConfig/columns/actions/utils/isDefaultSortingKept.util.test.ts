import { describe, expect, it } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { isDefaultSortingKept } from './isDefaultSortingKept.util';

type Row = { readonly name: string };

const SORTING: SortingState<Row> = [{ columnKey: 'name', direction: 'desc' }];

describe('isDefaultSortingKept', () => {
  it('is true only for an unchanged sort that is the starting order', () => {
    const isKept = (args: {
      readonly isDefaultSortingActive?: boolean;
      readonly nextSorting: SortingState<Row>;
    }) =>
      isDefaultSortingKept<Row>({
        currentSorting: SORTING,
        metaState: { isDefaultSortingActive: args.isDefaultSortingActive },
        nextSorting: args.nextSorting,
      });

    expect(isKept({ isDefaultSortingActive: true, nextSorting: SORTING })).toBe(
      true,
    );
    expect(isKept({ isDefaultSortingActive: true, nextSorting: [] })).toBe(
      false,
    );
    expect(
      isKept({ isDefaultSortingActive: false, nextSorting: SORTING }),
    ).toBe(false);
    expect(isKept({ nextSorting: SORTING })).toBe(false);
  });

  it('is false for a table with no meta state', () => {
    expect(
      isDefaultSortingKept<Row>({
        currentSorting: SORTING,
        nextSorting: SORTING,
      }),
    ).toBe(false);
  });
});
