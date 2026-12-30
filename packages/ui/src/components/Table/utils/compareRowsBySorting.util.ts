import type { SortingState } from '#ui/components/Table/Table.types';

import { compareCellValues } from './compareCellValues.util';
import { isMissingCellValue } from './isMissingCellValue.util';

type CompareRowsBySortingArgs<TData extends Record<string, unknown>> = {
  readonly compareText: Intl.Collator['compare'];
  /** The columns whose rows with no value come first. */
  readonly emptyFirst: ReadonlySet<string>;
  readonly left: TData;
  readonly right: TData;
  readonly sorting: SortingState<TData>;
};

export const compareRowsBySorting = <TData extends Record<string, unknown>>({
  compareText,
  emptyFirst,
  left,
  right,
  sorting,
}: CompareRowsBySortingArgs<TData>) => {
  for (const { columnKey, direction } of sorting) {
    if (direction === undefined) continue;

    const missing =
      Number(isMissingCellValue(left[columnKey])) -
      Number(isMissingCellValue(right[columnKey]));

    if (missing !== 0) return emptyFirst.has(columnKey) ? -missing : missing;

    const order = compareCellValues({
      compareText,
      left: left[columnKey],
      right: right[columnKey],
    });

    if (order !== 0) return direction === 'desc' ? -order : order;
  }

  return 0;
};
