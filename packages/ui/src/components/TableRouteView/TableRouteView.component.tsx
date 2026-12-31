import type { TablePageResponse } from '#ui/types/ui.types';

import { TableLayout } from '#ui/components/Table/TableLayout';
import { toTableLayoutChoice } from '#ui/components/Table/utils/toTableLayoutChoice.util';
import { useTableRoutePage } from '#ui/hooks/useTableRoutePage.hook';

import type { TableRouteViewProps } from './TableRouteView.types';

export const TableRouteView = <
  TData extends Record<string, unknown>,
  TResponse extends TablePageResponse<TData>,
>(
  props: TableRouteViewProps<TData, TResponse>,
) => {
  const {
    actions,
    activeFilterChips,
    canChooseQuickFilters,
    cellPalette,
    cellRenderers,
    dataErrorSelector = (response) => response.error,
    dataSelector = (response) => response.data,
    dataTotalSelector = (response) => response.total,
    emptyNotice,
    emptySearch,
    features,
    fetchPage,
    quickFilters,
    shouldFillHeight,
    sortMode,
  } = props;
  const { columnsState, dataPromise, groupingState, metaState, onLoadMore } =
    useTableRoutePage<TData, TResponse>({ fetchPage });

  return (
    <TableLayout<TData, TResponse>
      {...toTableLayoutChoice(props)}
      actions={actions}
      activeFilterChips={activeFilterChips}
      canChooseQuickFilters={canChooseQuickFilters}
      cellPalette={cellPalette}
      cellRenderers={cellRenderers}
      columnsState={columnsState}
      dataErrorSelector={dataErrorSelector}
      dataPromise={dataPromise}
      dataSelector={dataSelector}
      dataTotalSelector={dataTotalSelector}
      emptyNotice={emptyNotice}
      emptySearch={emptySearch}
      features={features}
      groupingState={groupingState}
      metaState={metaState}
      onLoadMore={onLoadMore}
      quickFilters={quickFilters}
      shouldFillHeight={shouldFillHeight}
      sortMode={sortMode}
    />
  );
};
