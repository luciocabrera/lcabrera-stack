import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';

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
  | 'title';

const resolveSlot = <TData>({
  column: { compact = 'field', key },
  isLead,
}: ResolveSlotArgs<TData>): TableCardSlot => {
  if (compact === 'full' || compact === 'hidden') return compact;
  if (key === ACTIONS_COLUMN_KEY) return 'actions';
  if (compact === 'field') return 'field';

  return isLead ? 'title' : 'aside';
};

export const resolveTableCards = <TData>({
  columns,
}: ResolveTableCardsArgs<TData>): ReadonlyMap<string, TableCard> => {
  const slots = columns.filter(({ key }) => key !== ACTIONS_COLUMN_KEY);
  const lead =
    slots.find(({ compact }) => compact === 'title') ??
    slots.find(({ compact = 'field' }) => compact === 'field');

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
