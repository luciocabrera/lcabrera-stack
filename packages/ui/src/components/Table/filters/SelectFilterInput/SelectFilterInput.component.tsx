import { useRef } from 'react';

import type { FilterOptionsResponse } from '#ui/components/Table/Table.types';
import type { PrefetchCache } from '#ui/types/ui.types';

import { useFetchFilterData } from '#ui/components/Table/contexts/FiltersData/filters/actions';
import { useGetFilterData } from '#ui/components/Table/contexts/FiltersData/filters/selectors';
import { useGetDeclaredColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { VirtualSelect } from '#ui/components/VirtualSelect';
import { resolveFilterOptionsDescriptor } from '#ui/utils/filters/resolveFilterOptionsDescriptor.util';
import { toStaticFilterOptionLabels } from '#ui/utils/filters/toStaticFilterOptionLabels.util';

import type { SelectFilterInputProps } from './SelectFilterInput.types';

import { styles } from './SelectFilterInput.stylex';
export const SelectFilterInput = <TData,>({
  columnKey,
  filter,
  listMaxHeight,
  onChange,
  shouldFillHeight = false,
}: SelectFilterInputProps<TData>) => {
  const column = useGetDeclaredColumn<TData>(columnKey);
  const filterData = useGetFilterData<TData>(columnKey);

  const prefetchRef = useRef<PrefetchCache<FilterOptionsResponse>>({
    data: undefined,
    promise: undefined,
    skip: -1,
  });

  const { fetchInitial, fetchMore } = useFetchFilterData<
    TData,
    FilterOptionsResponse
  >({
    columnKey,
    prefetchRef,
  });

  const handleFetchInitial = async () => {
    if (!column?.filterOptionsDescriptor) return;
    await fetchInitial(
      resolveFilterOptionsDescriptor(column.filterOptionsDescriptor),
    );
  };

  const handleFetchMore = async () => {
    if (!column?.filterOptionsDescriptor) return;
    await fetchMore(
      resolveFilterOptionsDescriptor(column.filterOptionsDescriptor),
    );
  };

  const selectedValues = filter?.values ?? [];
  const optionLabels = toStaticFilterOptionLabels(
    column?.filterOptionsDescriptor,
  );

  const dataState = {
    data:
      optionLabels === undefined
        ? filterData.data
        : filterData.data.map((value) => optionLabels.toLabel(value)),
    hasMore: filterData.hasMore,
    isLoading: filterData.isLoading,
    isLoadingMore: filterData.isLoadingMore,
    totalCount: filterData.totalRows,
  };

  const handleChange = (selected: string[]) => {
    onChange({ type: 'select', values: selected });
  };

  return (
    <VirtualSelect
      attachedEdge='top'
      customStylex={styles.selectOverride}
      dataState={dataState}
      isAlwaysOpen
      listMaxHeight={listMaxHeight}
      mode='multi'
      onChange={handleChange}
      onFetchInitial={handleFetchInitial}
      onFetchMore={handleFetchMore}
      options={optionLabels?.options}
      selected={selectedValues}
      shouldFillHeight={shouldFillHeight}
    />
  );
};
