import { use } from 'react';

import type { TableCardField, TableColumn } from '../Table.types';

import { TableCardFieldsContext } from '../contexts/TableConfig/TableCardFieldsContext.context';
import { isLineColumn } from '../utils/isLineColumn.util';

export const useTableCardFields = <TData>(
  columns: readonly TableColumn<TData>[],
) => {
  const cardFields = use(TableCardFieldsContext);

  return columns.some((column) => isLineColumn(column))
    ? undefined
    : (cardFields as readonly TableCardField<TData>[] | undefined);
};
