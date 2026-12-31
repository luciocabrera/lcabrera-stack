import { describe, expect, it } from 'vite-plus/test';

import type {
  ColumnFiltersState,
  ColumnSizingState,
  TableColumnsState,
} from '#ui/components/Table/Table.types';

import { getInitialGroupingState } from '#ui/components/Table/contexts/TableConfig/utils';

import type { BatchTableSettingsUpdate } from './resolveBatchTableSettingsUpdate.util';

import { resolveBatchSettingsPlan } from './resolveBatchSettingsPlan.util';

type Row = {
  readonly name: string;
};

const grouping = getInitialGroupingState({});
const grouped = getInitialGroupingState({ keys: ['name'] });

const settings: BatchTableSettingsUpdate<Row> = {
  columnFilters: {} as ColumnFiltersState<Row>,
  columnOrder: ['name'],
  columnPinning: { left: [], right: [] },
  columnSizing: {} as ColumnSizingState<Row>,
  columnVisibility: new Set(['name']),
  sorting: [],
};

const columnsState: Partial<TableColumnsState<Row>> = {
  columnFilters: {} as ColumnFiltersState<Row>,
  columns: [{ key: 'name', label: 'Name' }],
  sorting: [],
};

const metaState = {
  isTableSettingsPinned: false,
  persistenceKey: 'orders',
};

const planFor = (
  patch: Partial<Parameters<typeof resolveBatchSettingsPlan<Row>>[0]> = {},
) =>
  resolveBatchSettingsPlan<Row>({
    columnsState,
    currentGrouping: grouping,
    data: [],
    grouping,
    metaState,
    settings,
    totalsPlacement: 'last',
    ...patch,
  });

describe('resolveBatchSettingsPlan', () => {
  it('folds the closed panel into the query write when the query changes', () => {
    const plan = planFor({
      settings: {
        ...settings,
        sorting: [{ columnKey: 'name', direction: 'asc' }],
      },
    });

    expect(plan.hasLiveQueryChanged).toBe(true);
    expect(plan.closesSettings).toBe(true);
    expect(plan.separateUiFlags).toBeUndefined();
    expect(plan.persistRequest).toEqual(
      expect.objectContaining({
        cookieEntries: [expect.anything()],
      }),
    );
  });

  it('writes the closed panel on its own when the query is unchanged', () => {
    const plan = planFor();

    expect(plan.hasLiveQueryChanged).toBe(false);
    expect(plan.separateUiFlags).toEqual({
      currentState: metaState,
      nextStatePatch: { isTableSettingsOpen: false },
      totalsPlacement: 'last',
    });
    expect(Array.isArray(plan.persistRequest)).toBe(true);
  });

  it('leaves a pinned panel open when nothing else changed', () => {
    const plan = planFor({
      metaState: { ...metaState, isTableSettingsPinned: true },
    });

    expect(plan.closesSettings).toBe(false);
    expect(plan.committedGrouping).toBeUndefined();
    expect(plan.separateUiFlags).toBeUndefined();
    expect(plan.hasLiveQueryChanged).toBe(false);
  });

  it('commits grouping when the group keys change', () => {
    const plan = planFor({ grouping: grouped });

    expect(plan.hasLiveQueryChanged).toBe(true);
    expect(plan.committedGrouping).toMatchObject({ keys: ['name'] });
  });

  it('leaves the totals position to its own write, whatever the staged grouping carries', () => {
    const plan = planFor({
      currentGrouping: { ...grouped, totalsPlacement: 'first' },
      grouping: grouped,
      metaState: { ...metaState, isTableSettingsPinned: true },
      totalsPlacement: 'first',
    });

    expect(plan.hasLiveQueryChanged).toBe(false);
    expect(plan.committedGrouping).toBeUndefined();
    expect(plan.persistRequest).not.toContainEqual(
      expect.objectContaining({ searchParamKey: 'grouping' }),
    );
  });

  it('commits grouping when only a period changes', () => {
    const plan = planFor({
      currentGrouping: grouped,
      grouping: { ...grouped, periods: { name: 'month' } },
    });

    expect(plan.hasLiveQueryChanged).toBe(true);
    expect(plan.committedGrouping).toMatchObject({
      periods: { name: 'month' },
    });
  });

  it('records a sort cleared in the drawer on a route with a default sort', () => {
    const sortingEntryOf = (plan: ReturnType<typeof planFor>) => {
      const request = plan.persistRequest;
      const entries = 'cookieEntries' in request ? request.entries : request;

      return entries.find((entry) => entry.searchParamKey === 'sorting');
    };
    const sorted = {
      ...columnsState,
      sorting: [{ columnKey: 'name' as const, direction: 'desc' as const }],
    };

    expect(
      sortingEntryOf(
        planFor({
          columnsState: sorted,
          metaState: { ...metaState, hasDefaultSorting: true },
        }),
      )?.searchParamValue,
    ).toBe('{}');
    expect(
      sortingEntryOf(planFor({ columnsState: sorted }))?.searchParamValue,
    ).toBeUndefined();
  });

  it('records filters cleared in the drawer on a route with default filters', () => {
    const filtersEntryOf = (plan: ReturnType<typeof planFor>) => {
      const request = plan.persistRequest;
      const entries = 'cookieEntries' in request ? request.entries : request;

      return entries.find((entry) => entry.searchParamKey === 'filters');
    };
    const filtered = {
      ...columnsState,
      columnFilters: {
        name: { operator: 'contains', type: 'text', value: 'ann' },
      } as ColumnFiltersState<Row>,
    };

    expect(
      filtersEntryOf(
        planFor({
          columnsState: filtered,
          metaState: { ...metaState, hasDefaultFilters: true },
        }),
      )?.searchParamValue,
    ).toBe('{}');
    expect(
      filtersEntryOf(planFor({ columnsState: filtered }))?.searchParamValue,
    ).toBeUndefined();
  });

  describe('with the starting order of a route in use', () => {
    const startingOrder = {
      ...columnsState,
      sorting: [{ columnKey: 'name' as const, direction: 'desc' as const }],
    };
    const planWith = ({
      isDefaultSortingActive = true,
      sorting,
      startingSorting,
    }: {
      readonly isDefaultSortingActive?: boolean;
      readonly sorting: (typeof settings)['sorting'];
      readonly startingSorting?: (typeof settings)['sorting'];
    }) => {
      const plan = planFor({
        columnsState: startingOrder,
        metaState: {
          ...metaState,
          hasDefaultSorting: true,
          isDefaultSortingActive,
        },
        settings: { ...settings, sorting },
        startingSorting,
      });
      const request = plan.persistRequest;
      const entries = 'cookieEntries' in request ? request.entries : request;

      return {
        isActive: plan.isDefaultSortingActive,
        sorting: entries
          .filter((entry) => entry.searchParamKey === 'sorting')
          .map((entry) => entry.searchParamValue),
      };
    };

    it('writes no sort and keeps it when the drawer did not change the sort', () => {
      expect(planWith({ sorting: startingOrder.sorting })).toStrictEqual({
        isActive: undefined,
        sorting: [],
      });
    });

    it('writes the whole list and ends it when the drawer changed or cleared the sort', () => {
      expect(
        planWith({ sorting: [{ columnKey: 'name', direction: 'asc' }] }),
      ).toStrictEqual({ isActive: false, sorting: ['{"name":"asc"}'] });
      expect(planWith({ sorting: [] })).toStrictEqual({
        isActive: false,
        sorting: ['{}'],
      });
    });

    it("writes the reader's own sort again when it is not the starting order", () => {
      expect(
        planWith({
          isDefaultSortingActive: false,
          sorting: startingOrder.sorting,
        }),
      ).toStrictEqual({ isActive: undefined, sorting: ['{"name":"desc"}'] });
    });

    it('takes the sort out of the address and back in use when it is the starting order', () => {
      expect(
        planWith({
          isDefaultSortingActive: false,
          sorting: startingOrder.sorting,
          startingSorting: startingOrder.sorting,
        }),
      ).toStrictEqual({ isActive: true, sorting: [undefined] });
    });

    it('does not take a cleared sort for the starting order of a list without one', () => {
      expect(
        planWith({
          isDefaultSortingActive: false,
          sorting: [],
          startingSorting: [],
        }),
      ).toStrictEqual({ isActive: undefined, sorting: ['{}'] });
    });
  });
});
