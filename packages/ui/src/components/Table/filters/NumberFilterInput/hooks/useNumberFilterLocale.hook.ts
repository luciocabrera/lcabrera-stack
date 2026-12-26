import type { DataKey } from '#ui/components/Table/Table.types';

import { useGetDeclaredColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetDeclaredColumn.hook';
import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableLocale.hook';

export const useNumberFilterLocale = <TData>(columnKey: DataKey<TData>) => {
  const tableLocale = useGetTableLocale();
  const column = useGetDeclaredColumn<TData>(columnKey);
  const columnFormat =
    column?.dataType === 'currency'
      ? column.format?.currency
      : column?.format?.number;

  return columnFormat?.locale ?? tableLocale;
};
