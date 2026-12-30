import { useMetaStore } from '../useMetaStore.hook';

export const useGetTableMeasureHeadings = () =>
  useMetaStore((state) => state.measureHeadings);
