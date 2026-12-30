import { getCollator } from '@lcabrera/utils/formatters/get-collator.util';

import type {
  ColumnFiltersState,
  SortingState,
  TableColumn,
} from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { compareRowsBySorting } from './compareRowsBySorting.util';
import { createDayReader } from './createDayReader.util';
import { matchesColumnFilter } from './matchesColumnFilter.util';
import { toSortRow } from './toSortRow.util';

type DeriveLocalRowsArgs<TData extends Record<string, unknown>> = {
  readonly columnFilters: ColumnFiltersState<TData>;
  readonly columns: readonly Pick<
    TableColumn<TData>,
    'emptyValues' | 'format' | 'isAccentSensitive' | 'key' | 'sortValue'
  >[];
  readonly locale: string;
  readonly rows: readonly TData[];
  readonly sorting: SortingState<TData>;
};

export const deriveLocalRows = <TData extends Record<string, unknown>>({
  columnFilters,
  columns,
  locale,
  rows,
  sorting,
}: DeriveLocalRowsArgs<TData>) => {
  const filters: readonly (readonly [string, ColumnFilter])[] =
    Object.entries(columnFilters);
  const checks = filters.map(([columnKey, filter]) => {
    const column = columns.find(({ key }) => key === columnKey);

    return {
      columnKey,
      filter,
      isAccentSensitive: column?.isAccentSensitive,
      readDay: createDayReader(column?.format?.date?.timeZone),
    };
  });
  const kept = rows.filter((row) =>
    checks.every(({ columnKey, ...check }) =>
      matchesColumnFilter({ ...check, value: row[columnKey] }),
    ),
  );

  const { compare } = getCollator({ locale, options: { numeric: true } });

  const sortedColumns = columns.filter(({ key }) =>
    sorting.some(({ columnKey }) => columnKey === key),
  );

  const emptyFirst = new Set<string>(
    sortedColumns
      .filter(({ emptyValues }) => emptyValues === 'first')
      .map(({ key }) => key),
  );

  return kept
    .map((row) => ({
      row,
      sortRow: toSortRow({ columns: sortedColumns, row }),
    }))
    .toSorted((left, right) =>
      compareRowsBySorting({
        compareText: compare,
        emptyFirst,
        left: left.sortRow,
        right: right.sortRow,
        sorting,
      }),
    )
    .map(({ row }) => row);
};
