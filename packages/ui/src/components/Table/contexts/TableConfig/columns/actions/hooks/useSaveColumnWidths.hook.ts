import { use } from 'react';

import { TableWidthsSaveContext } from '#ui/components/Table/contexts/TableConfig/TableWidthsSaveContext.context';
import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';

/** Saves the widths the columns have now, in a table that keeps them. */
export const useSaveColumnWidths = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();
  const saveWidths = use(TableWidthsSaveContext);

  return () => {
    saveWidths?.(columnsStore.get().columnSizing);
  };
};
