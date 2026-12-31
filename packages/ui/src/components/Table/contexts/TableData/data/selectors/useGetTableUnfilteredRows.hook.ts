import { useDataStore } from '../useDataStore.hook';

export const useGetTableUnfilteredRows = () =>
  useDataStore((state) => state.unfilteredRows);
