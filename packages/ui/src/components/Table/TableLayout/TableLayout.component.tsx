import * as stylex from '@stylexjs/stylex';

import { Table } from '#ui/components/Table';
import {
  FiltersDataProvider,
  TableCellRenderingProvider,
  TableConfigProvider,
  TableFocusProvider,
} from '#ui/components/Table/contexts';
import { TableOwnStackContext } from '#ui/components/Table/contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from '#ui/components/Table/contexts/TableConfig/TablePersistenceContext.context';
import { TableSuspenseBoundary } from '#ui/components/Table/TableSuspenseBoundary';
import { toTableLayoutChoice } from '#ui/components/Table/utils/toTableLayoutChoice.util';

import type { TableLayoutProps } from './TableLayout.types';

import { styles } from './TableLayout.stylex';
import { useTablePersistence } from './useTablePersistence.hook';

export const TableLayout = <
  TData extends Record<string, unknown>,
  TResponse = Record<string, unknown>,
>(
  props: TableLayoutProps<TData, TResponse>,
) => {
  const {
    actions,
    activeFilterChips,
    canChooseQuickFilters,
    cellPalette,
    cellRenderers,
    columnsState,
    emptyNotice,
    emptySearch,
    features,
    groupingState,
    metaState,
    quickFilters,
    shouldFillHeight,
    sortMode,
  } = props;
  const layoutChoice = toTableLayoutChoice(props);
  const isAsTallAsRows = props.layout === 'static' && !shouldFillHeight;
  const persistence = useTablePersistence();
  const { columns } = columnsState;
  const table =
    props.dataSelector === undefined ? (
      <TableSuspenseBoundary<TData, readonly TData[]>
        actions={actions}
        activeFilterChips={activeFilterChips}
        canChooseQuickFilters={canChooseQuickFilters}
        dataPromise={props.dataPromise}
        features={features}
        {...layoutChoice}
        quickFilters={quickFilters}
        shouldFillHeight={shouldFillHeight}
      >
        {(rows) => (
          <Table<TData, TResponse>
            actions={actions}
            activeFilterChips={activeFilterChips}
            canChooseQuickFilters={canChooseQuickFilters}
            columns={columns}
            emptyNotice={emptyNotice}
            emptySearch={emptySearch}
            features={features}
            {...layoutChoice}
            quickFilters={quickFilters}
            response={rows}
            shouldFillHeight={shouldFillHeight}
            sortMode={sortMode}
          />
        )}
      </TableSuspenseBoundary>
    ) : (
      <TableSuspenseBoundary<TData, TResponse>
        actions={actions}
        activeFilterChips={activeFilterChips}
        canChooseQuickFilters={canChooseQuickFilters}
        dataPromise={props.dataPromise}
        features={features}
        {...layoutChoice}
        quickFilters={quickFilters}
        shouldFillHeight={shouldFillHeight}
      >
        {(response) => (
          <Table<TData, TResponse>
            actions={actions}
            activeFilterChips={activeFilterChips}
            canChooseQuickFilters={canChooseQuickFilters}
            columns={columns}
            emptyNotice={emptyNotice}
            emptySearch={emptySearch}
            features={features}
            {...layoutChoice}
            dataErrorSelector={props.dataErrorSelector}
            dataSelector={props.dataSelector}
            dataTotalSelector={props.dataTotalSelector}
            onLoadMore={props.onLoadMore}
            quickFilters={quickFilters}
            response={response}
            shouldFillHeight={shouldFillHeight}
            sortMode={sortMode}
          />
        )}
      </TableSuspenseBoundary>
    );

  return (
    <TablePersistenceContext value={persistence}>
      <div
        {...stylex.props(
          styles.container,
          isAsTallAsRows && styles.contentHeight,
        )}
      >
        <TableCellRenderingProvider
          cellPalettes={[columnsState.cellPalette, cellPalette]}
          cellRenderers={cellRenderers}
        >
          <TableConfigProvider<TData>
            columnsState={columnsState}
            groupingState={groupingState}
            layout={layoutChoice.layout}
            metaState={metaState}
            sortMode={sortMode}
          >
            <TableFocusProvider>
              <FiltersDataProvider<TData> columns={columnsState.columns}>
                <TableOwnStackContext value>{table}</TableOwnStackContext>
              </FiltersDataProvider>
            </TableFocusProvider>
          </TableConfigProvider>
        </TableCellRenderingProvider>
      </div>
    </TablePersistenceContext>
  );
};
