import type { TableCardColumn } from './toCardColumns.util';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { findCardLeadColumn } from './findCardLeadColumn.util';
import { isLineColumn } from './isLineColumn.util';
import { resolveCardFieldOrder } from './resolveCardFieldOrder.util';

export type TableCard = {
  readonly isCardOnly?: boolean;
  readonly isLead: boolean;
  readonly label: string;
  /** Set only when the app gives the fields of the card. */
  readonly order?: number;
  readonly slot: TableCardSlot;
};

type ResolveSlotArgs<TData> = {
  readonly column: TableCardColumn<TData>;
  readonly isLead: boolean;
};

type ResolveTableCardsArgs<TData> = {
  readonly columns: readonly TableCardColumn<TData>[];
  /** The order of `columns` is the order of the card. */
  readonly isOrdered?: boolean;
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
  isOrdered = false,
}: ResolveTableCardsArgs<TData>): ReadonlyMap<string, TableCard> => {
  const lead = findCardLeadColumn({ columns });

  return new Map(
    columns.map((column, index) => {
      const isLead = column === lead;
      const card = {
        isLead,
        label: column.label,
        slot: resolveSlot({ column, isLead }),
      };

      return [
        column.key,
        isOrdered
          ? {
              ...card,
              isCardOnly: column.isCardOnly,
              order: resolveCardFieldOrder({ ...card, index }),
            }
          : card,
      ];
    }),
  );
};
