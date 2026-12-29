import { isShallowEqual } from '@lcabrera/utils/comparison/is-shallow-equal.util';

import type { ColumnFiltersState } from '../Table.types';

type RebaseColumnFiltersArgs = {
  readonly applied: ColumnFiltersState;
  readonly draft: ColumnFiltersState;
  readonly next: ColumnFiltersState;
};

export const rebaseColumnFilters = ({
  applied,
  draft,
  next,
}: RebaseColumnFiltersArgs): ColumnFiltersState => {
  const columnKeys = new Set([...Object.keys(draft), ...Object.keys(next)]);

  return Object.fromEntries(
    [...columnKeys]
      .map((columnKey) => {
        const isUntouched = isShallowEqual({
          objA: draft[columnKey],
          objB: applied[columnKey],
        });

        return [columnKey, (isUntouched ? next : draft)[columnKey]] as const;
      })
      .filter(([, filter]) => filter !== undefined),
  ) as ColumnFiltersState;
};
