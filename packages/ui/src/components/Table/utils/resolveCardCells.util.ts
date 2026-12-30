import type { TableCardField, TableColumn } from '../Table.types';
import type { TableCard } from './resolveTableCards.util';
import type { TableCardColumn } from './toCardColumns.util';

import { resolveTableCards } from './resolveTableCards.util';
import { toCardColumns } from './toCardColumns.util';
import { withCardOnlyColumns } from './withCardOnlyColumns.util';

type CardCells<TData> = {
  readonly cards: ReadonlyMap<string, TableCard> | undefined;
  readonly columns: readonly TableCardColumn<TData>[];
};

type ResolveCardCellsArgs<TData> = {
  readonly cardFields?: readonly TableCardField<TData>[];
  readonly columns: readonly TableColumn<TData>[];
  readonly hasCards: boolean;
};

export const resolveCardCells = <TData>({
  cardFields,
  columns,
  hasCards,
}: ResolveCardCellsArgs<TData>): CardCells<TData> => {
  if (!hasCards) return { cards: undefined, columns };
  if (cardFields === undefined)
    return { cards: resolveTableCards({ columns }), columns };

  const cardColumns = toCardColumns({ cardFields, columns });

  return {
    cards: resolveTableCards({ columns: cardColumns, isOrdered: true }),
    columns: withCardOnlyColumns({ cardColumns, columns }),
  };
};
