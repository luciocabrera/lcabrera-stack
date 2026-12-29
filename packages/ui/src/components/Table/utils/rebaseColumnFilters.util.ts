import { isShallowEqual } from '@lcabrera/utils/comparison/is-shallow-equal.util';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import type { ColumnFiltersState } from '../Table.types';

type IsSameFilterArgs = {
  readonly filter: ColumnFilter | undefined;
  readonly other: ColumnFilter | undefined;
};

type RebaseColumnFiltersArgs = {
  readonly applied: ColumnFiltersState;
  readonly draft: ColumnFiltersState;
  readonly next: ColumnFiltersState;
};

export const isSameFilter = ({ filter, other }: IsSameFilterArgs) =>
  filter === other ||
  (filter !== undefined &&
    other !== undefined &&
    isShallowEqual({ objA: filter, objB: other }));

export const rebaseColumnFilters = ({
  applied,
  draft,
  next,
}: RebaseColumnFiltersArgs): ColumnFiltersState => {
  const columnKeys = new Set([...Object.keys(draft), ...Object.keys(next)]);

  return Object.fromEntries(
    [...columnKeys]
      .map((columnKey) => {
        const isUntouched = isSameFilter({
          filter: draft[columnKey],
          other: applied[columnKey],
        });

        return [columnKey, (isUntouched ? next : draft)[columnKey]] as const;
      })
      .filter(([, filter]) => filter !== undefined),
  ) as ColumnFiltersState;
};
