import { useFocusStore } from '#ui/components/Table/contexts/TableFocus/focus/useFocusStore.hook';
import { isGridAwaitingEntry } from '#ui/components/Table/contexts/TableFocus/focus/utils';

export const useGetIsTableGridTabStop = () =>
  useFocusStore(isGridAwaitingEntry);
