import { useChoicesStore } from '../useChoicesStore.hook';

export const useGetDraftSortSignsShown = () =>
  useChoicesStore((state) => state.areSortSignsShown);
