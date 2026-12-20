import {
  useGetTableDensity,
  useGetTableEnablePrefetch,
  useGetTableHasColumnLines,
  useGetTableInitialPageSize,
  useGetTableIsBordered,
  useGetTableIsStriped,
  useGetTableLoadMorePageSize,
  useGetTableOverscan,
  useGetTablePersistenceKey,
  useGetTableRowHeight,
  useGetTableThreshold,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';

export const useDetailsConfigMeta = () => {
  return {
    density: useGetTableDensity(),
    enablePrefetch: useGetTableEnablePrefetch(),
    hasColumnLines: useGetTableHasColumnLines(),
    initialPageSize: useGetTableInitialPageSize(),
    isBordered: useGetTableIsBordered(),
    isStriped: useGetTableIsStriped(),
    loadMorePageSize: useGetTableLoadMorePageSize(),
    overscan: useGetTableOverscan(),
    persistenceKey: useGetTablePersistenceKey(),
    rowHeight: useGetTableRowHeight(),
    threshold: useGetTableThreshold(),
  };
};
