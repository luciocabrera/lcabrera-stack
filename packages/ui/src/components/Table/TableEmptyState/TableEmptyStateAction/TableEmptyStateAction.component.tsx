import { use } from 'react';

import { useGetTableGroupingKeys } from '#ui/components/Table/contexts/TableConfig/grouping/selectors';
import { TablePersistenceContext } from '#ui/components/Table/contexts/TableConfig/TablePersistenceContext.context';
import { useGetTableDataError } from '#ui/components/Table/contexts/TableData/data/selectors';

import { useActiveFilters } from '../useActiveFilters.hook';
import { TableEmptyStateClearGroupingButton } from './TableEmptyStateClearGroupingButton/TableEmptyStateClearGroupingButton.component';
import { TableEmptyStateFilterActions } from './TableEmptyStateFilterActions/TableEmptyStateFilterActions.component';
import { TableEmptyStateRetryButton } from './TableEmptyStateRetryButton/TableEmptyStateRetryButton.component';

export const TableEmptyStateAction = () => {
  const error = useGetTableDataError();
  const groupingKeys = useGetTableGroupingKeys();
  const { hasFilters, hasSearch } = useActiveFilters();
  const hasRouteData = use(TablePersistenceContext) !== undefined;

  if (error === undefined)
    return (hasFilters || hasSearch) && <TableEmptyStateFilterActions />;

  const isGroupingRefused =
    error.kind === 'grouping-refused' && groupingKeys[0] !== undefined;

  return isGroupingRefused ? (
    <TableEmptyStateClearGroupingButton />
  ) : (
    hasRouteData && <TableEmptyStateRetryButton />
  );
};
