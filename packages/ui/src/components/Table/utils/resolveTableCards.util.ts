import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { findCardLeadColumn } from './findCardLeadColumn.util';
import { isLineColumn } from './isLineColumn.util';

export type TableCard = {
  readonly isLead: boolean;
  readonly label: string;
  readonly slot: TableCardSlot;
};

type ResolveSlotArgs<TData> = {
  readonly column: TableColumn<TData>;
  readonly isLead: boolean;
};

type ResolveTableCardsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
};

type TableCardSlot =
  | 'actions'
  | 'aside'
  | 'field'
  | 'full'
  | 'hidden'
  | 'lineTitle'
  | 'title';

const resolveSlot = <TData>({
  column,
  isLead,
}: ResolveSlotArgs<TData>): TableCardSlot => {
  const { compact = 'field', key } = column;

  if (compact === 'full' || compact === 'hidden') return compact;
  if (key === ACTIONS_COLUMN_KEY) return 'actions';
  if (compact === 'field') return 'field';

  if (isLineColumn(column)) return 'lineTitle';

  return isLead ? 'title' : 'aside';
};

export const resolveTableCards = <TData>({
  columns,
}: ResolveTableCardsArgs<TData>): ReadonlyMap<string, TableCard> => {
  const lead = findCardLeadColumn({ columns });

  return new Map(
    columns.map((column) => {
      const isLead = column === lead;

      return [
        column.key,
        { isLead, label: column.label, slot: resolveSlot({ column, isLead }) },
      ];
    }),
  );
};
