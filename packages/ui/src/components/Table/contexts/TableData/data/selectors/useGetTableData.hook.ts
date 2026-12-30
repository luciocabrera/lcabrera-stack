import { use } from 'react';

import { useGetTableHasSingleRowSubtotals } from '#ui/components/Table/contexts/TableConfig/expansion/selectors/useGetTableHasSingleRowSubtotals.hook';
import { omitSingleRowSubtotals } from '#ui/components/Table/contexts/TableConfig/expansion/utils/omitSingleRowSubtotals.util';

import { IncomingRowsContext } from '../../IncomingRowsContext.context';
import { selectCurrentRows } from '../../utils/selectCurrentRows.util';
import { useDataStore } from '../useDataStore.hook';

/** The rows the table shows: the loaded ones, less the subtotals its settings leave out. */
export const useGetTableData = <TData extends Record<string, unknown>>() => {
  const incoming = use(IncomingRowsContext);
  const hasSingleRowSubtotals = useGetTableHasSingleRowSubtotals();
  const rows = useDataStore<readonly TData[], TData>((state) =>
    selectCurrentRows({
      incomingRows: incoming?.rows as readonly TData[] | undefined,
      storedRows: state.data,
      syncedRows: incoming?.syncedRowsStore.get().rows,
    }),
  );

  return hasSingleRowSubtotals === false ? omitSingleRowSubtotals(rows) : rows;
};
