import { useChoicesStore } from '../useChoicesStore.hook';

export const useGetDraftQuickFilters = () =>
  useChoicesStore((state) => state.quickFilters);
