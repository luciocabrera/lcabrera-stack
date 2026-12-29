import { use } from 'react';

import type { TableCardField, TableColumn } from '../Table.types';

import { TableCardFieldsContext } from '../contexts/TableConfig/TableCardFieldsContext.context';
import { isLineColumn } from '../utils/isLineColumn.util';
import { useHasTableCards } from './useHasTableCards.hook';

export const useTableCardFields = <TData>(
  columns: readonly TableColumn<TData>[],
) => {
  const cardFields = use(TableCardFieldsContext);
  const hasCards = useHasTableCards();

  return hasCards && columns.every((column) => !isLineColumn(column))
    ? (cardFields as readonly TableCardField<TData>[] | undefined)
    : undefined;
};
