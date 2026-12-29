import type { TableCardField, TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';

export type TableCardColumn<TData> = TableColumn<TData> & {
  /** Its cell is in the card and never in the wide table. */
  readonly isCardOnly?: boolean;
  /** The key of the row's value, on a cell that shows a column under a key of its own. */
  readonly valueKey?: string;
};

type ToCardColumnsArgs<TData> = {
  readonly cardFields: readonly TableCardField<TData>[];
  readonly columns: readonly TableColumn<TData>[];
};

type ToFieldColumnArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly field: TableCardField<TData>;
  readonly index: number;
};

const toFieldColumn = <TData>({
  columns,
  field,
  index,
}: ToFieldColumnArgs<TData>): TableCardColumn<TData> | undefined => {
  const { cell, columnKey, place = 'field', render } = field;
  const column = columns.find(({ key }) => key === columnKey);

  if (columnKey !== undefined && column === undefined) return;

  const label = field.label ?? column?.label ?? '';

  if (column !== undefined && cell === undefined && render === undefined)
    return { ...column, compact: place, label };

  return {
    cell,
    compact: place,
    dataType: column?.dataType,
    format: column?.format,
    isCardOnly: true,
    key: `card:${index}:${field.id ?? columnKey}` as TableColumn<TData>['key'],
    label,
    render,
    valueKey: columnKey,
  };
};

export const toCardColumns = <TData>({
  cardFields,
  columns,
}: ToCardColumnsArgs<TData>): readonly TableCardColumn<TData>[] => {
  const fields = cardFields.flatMap(
    (field, index) => toFieldColumn({ columns, field, index }) ?? [],
  );
  const placed = new Set(fields.map(({ key }) => key));

  return [
    ...fields,
    ...columns
      .filter(({ key }) => !placed.has(key))
      .map((column) =>
        column.key === ACTIONS_COLUMN_KEY
          ? column
          : ({ ...column, compact: 'hidden' } as const),
      ),
  ];
};
