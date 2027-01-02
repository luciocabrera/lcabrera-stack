import type { SelectOption } from '#ui/components/Select/Select.types';
import type {
  SortingState,
  TableSortMode,
} from '#ui/components/Table/Table.types';

type ToCardsSortLinesArgs = {
  readonly options: readonly SelectOption[];
  readonly sorting: SortingState<Record<string, unknown>>;
  readonly sortMode: TableSortMode;
};

/** The lines of a card table's sort, one per sorted column and at least one, each with the columns no earlier line sorts by, and the column the next line would start with. */
export const toCardsSortLines = ({
  options,
  sorting,
  sortMode,
}: ToCardsSortLinesArgs) => {
  const isSingle = sortMode === 'single';
  const shown = isSingle ? sorting.slice(0, 1) : sorting;
  const keys = shown.map(({ columnKey }) => String(columnKey));
  const sorted = new Set(keys);

  const lines = shown.map(({ columnKey, direction }, index) => {
    const earlier = new Set(keys.slice(0, index));

    return {
      columnKey: String(columnKey),
      direction,
      options: options.filter(
        ({ value }) => !earlier.has(value) && (index === 0 || value !== ''),
      ),
      place: index + 1,
    };
  });

  return {
    lines: lines.length === 0 ? [{ columnKey: '', options, place: 1 }] : lines,
    nextColumnKey:
      isSingle || lines.length === 0
        ? undefined
        : options.find(({ value }) => value !== '' && !sorted.has(value))
            ?.value,
  };
};
