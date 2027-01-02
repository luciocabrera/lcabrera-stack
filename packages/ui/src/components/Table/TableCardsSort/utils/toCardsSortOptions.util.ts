import type {
  SortingState,
  TableColumn,
} from '#ui/components/Table/Table.types';

import { ACTIONS_COLUMN_KEY } from '#ui/components/Table/Table.constants';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';

type ToCardsSortOptionsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  /** Columns the table does not show, listed only while it is sorted by them. */
  readonly hiddenColumns?: readonly TableColumn<TData>[];
  readonly noneLabel: string;
  readonly sorting?: SortingState<TData>;
};

const toOption = <TData>({ key, label }: TableColumn<TData>) => ({
  label,
  value: String(key),
});

/** The options of a card table's sort lists: none, each sortable column, then a sorted column that is not among them, so every line can name its column. */
export const toCardsSortOptions = <TData>({
  columns,
  hiddenColumns = [],
  noneLabel,
  sorting = [],
}: ToCardsSortOptionsArgs<TData>) => {
  const sorted = new Set(sorting.map(({ columnKey }) => columnKey));
  const isSortable = (column: TableColumn<TData>) =>
    column.key !== ACTIONS_COLUMN_KEY &&
    resolveColumnCapabilities(column).isSortable;

  return [
    { label: noneLabel, value: '' },
    ...columns
      .filter((column) => isSortable(column) || sorted.has(column.key))
      .map((column) => toOption(column)),
    ...hiddenColumns
      .filter(({ key }) => sorted.has(key))
      .map((column) => toOption(column)),
  ];
};
