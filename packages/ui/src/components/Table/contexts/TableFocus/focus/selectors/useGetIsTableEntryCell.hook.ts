import { use } from 'react';

import { useFocusStore } from '#ui/components/Table/contexts/TableFocus/focus/useFocusStore.hook';
import { isGridAwaitingEntry } from '#ui/components/Table/contexts/TableFocus/focus/utils';
import { TableGridEntryContext } from '#ui/components/Table/contexts/TableFocus/TableGridEntryContext.context';

type UseGetIsTableEntryCellArgs = {
  readonly columnKey: string;
};

export const useGetIsTableEntryCell = ({
  columnKey,
}: UseGetIsTableEntryCellArgs) => {
  const entryColumnKey = use(TableGridEntryContext);

  return useFocusStore(
    (state) => entryColumnKey === columnKey && isGridAwaitingEntry(state),
  );
};
