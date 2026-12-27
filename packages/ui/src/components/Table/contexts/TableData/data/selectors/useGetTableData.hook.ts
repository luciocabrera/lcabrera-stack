import { use } from 'react';

import { IncomingRowsContext } from '../../IncomingRowsContext.context';
import { selectCurrentRows } from '../../utils/selectCurrentRows.util';
import { useDataStore } from '../useDataStore.hook';

export const useGetTableData = <TData>() => {
  const incoming = use(IncomingRowsContext);

  return useDataStore<readonly TData[], TData>((state) =>
    selectCurrentRows({
      incomingRows: incoming?.rows as readonly TData[] | undefined,
      storedRows: state.data,
      syncedRows: incoming?.syncedRowsStore.get().rows,
    }),
  );
};
