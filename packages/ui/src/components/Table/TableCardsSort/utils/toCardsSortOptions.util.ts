import type { TableColumn } from '#ui/components/Table/Table.types';

import { ACTIONS_COLUMN_KEY } from '#ui/components/Table/Table.constants';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';

type ToCardsSortOptionsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly noneLabel: string;
};

export const toCardsSortOptions = <TData>({
  columns,
  noneLabel,
}: ToCardsSortOptionsArgs<TData>) => [
  { label: noneLabel, value: '' },
  ...columns
    .filter(
      (column) =>
        column.key !== ACTIONS_COLUMN_KEY &&
        resolveColumnCapabilities(column).isSortable,
    )
    .map(({ key, label }) => ({ label, value: String(key) })),
];
