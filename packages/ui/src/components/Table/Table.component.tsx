import { Suspense, use } from 'react';

import type { TableProps } from './Table.types';

import { TableConfigContext } from './contexts/TableConfig/TableConfigContext.context';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { INITIAL_PAGE_SIZE } from './Table.constants';
import { generatePlaceholderData } from './TableBody/utils';
import { TableDataResolver } from './TableDataResolver';
import { TableGrid } from './TableGrid/TableGrid.component';
import { TableOwnStack } from './TableOwnStack/TableOwnStack.component';
import { hasTableChrome } from './utils/hasTableChrome.util';
import { needsOwnTableStack } from './utils/needsOwnTableStack.util';
import { resolveTablePresentation } from './utils/resolveTablePresentation.util';

export const Table = <TData extends Record<string, unknown>, TResponse>(
  props: TableProps<TData, TResponse>,
) => {
  const {
    activeFilterChips,
    columns,
    columnWidthsKey,
    dataSelector,
    features,
    initialSorting,
    layout,
    quickFilters,
    response,
    sortMode,
    title,
    viewSwitchKey,
  } = props;
  const isNeedsOwnStack = needsOwnTableStack({
    hasConfig: use(TableConfigContext) !== undefined,
    isInOwnStack: use(TableOwnStackContext),
    isRowsResponse: dataSelector === undefined,
  });

  if (isNeedsOwnStack) {
    return (
      <TableOwnStack<TData>
        columns={columns}
        columnWidthsKey={columnWidthsKey}
        hasChrome={
          viewSwitchKey !== undefined ||
          activeFilterChips !== undefined ||
          quickFilters !== undefined ||
          hasTableChrome(
            resolveTablePresentation({ features, layout }).features,
          )
        }
        initialSorting={initialSorting}
        layout={layout}
        sortMode={sortMode}
        title={title}
      >
        <Table<TData, TResponse> {...props} />
      </TableOwnStack>
    );
  }

  if (response instanceof Promise) {
    return (
      <Suspense
        fallback={
          <Table<TData, readonly TData[]>
            {...props}
            dataErrorSelector={undefined}
            dataSelector={(placeholderRows) => placeholderRows}
            dataTotalSelector={undefined}
            isLoading
            onLoadMore={undefined}
            response={generatePlaceholderData<TData>({
              columns,
              rowCount: INITIAL_PAGE_SIZE,
            })}
          />
        }
      >
        <TableDataResolver<readonly TData[] | TResponse> dataPromise={response}>
          {(resolved) => (
            <Table<TData, TResponse>
              {...({ ...props, response: resolved } as TableProps<
                TData,
                TResponse
              >)}
            />
          )}
        </TableDataResolver>
      </Suspense>
    );
  }

  return <TableGrid<TData, TResponse> {...props} response={response} />;
};
