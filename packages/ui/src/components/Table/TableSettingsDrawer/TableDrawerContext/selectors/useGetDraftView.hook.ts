import { useChoicesStore } from '../useChoicesStore.hook';

export const useGetDraftView = () => useChoicesStore((state) => state.view);
