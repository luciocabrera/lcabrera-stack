import { useChoicesStore } from '../useChoicesStore.hook';

export const useGetDraftQuickActions = () =>
  useChoicesStore((state) => state.quickActions);
