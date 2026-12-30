// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { InitialSortingContext } from '#ui/components/Table/contexts/TableConfig/InitialSortingContext.context';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';

import { useStartingSorting } from './useStartingSorting.hook';

type Sorting = SortingState<Record<string, unknown>>;

const { meta } = vi.hoisted(() => ({
  meta: { current: {} as { readonly startingSorting?: unknown } },
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook',
  () => ({
    useMetaStore: (select: (state: unknown) => unknown) => select(meta.current),
  }),
);

const DAY_THEN_NAME: Sorting = [
  { columnKey: 'day', direction: 'desc' },
  { columnKey: 'name', direction: 'asc' },
];
const SEATS: Sorting = [{ columnKey: 'seats', direction: 'asc' }];

const startOf = ({
  initial,
  route,
  sortMode,
}: {
  readonly initial?: Sorting;
  readonly route?: Sorting;
  readonly sortMode?: 'single';
}) => {
  meta.current = { startingSorting: route };

  return renderHook(() => useStartingSorting(), {
    wrapper: ({ children }) =>
      createElement(
        TablePresentationContext,
        { value: resolveTablePresentation({ sortMode }) },
        createElement(InitialSortingContext, { value: initial }, children),
      ),
  }).result.current;
};

describe('useStartingSorting', () => {
  it('is the order of the route, else the one of the table, else none', () => {
    expect(startOf({ initial: SEATS, route: DAY_THEN_NAME })).toStrictEqual(
      DAY_THEN_NAME,
    );
    expect(startOf({ initial: SEATS })).toStrictEqual(SEATS);
    expect(startOf({})).toStrictEqual([]);
  });

  it('is one column in a table that sorts by one', () => {
    expect(startOf({ route: DAY_THEN_NAME, sortMode: 'single' })).toStrictEqual(
      [DAY_THEN_NAME[0]],
    );
  });
});
