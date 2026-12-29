import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import type { TableEmptySearchAction } from '#ui/components/Table/Table.types';

import { useClearColumnFilters } from '#ui/components/Table/contexts/TableConfig/columns/actions';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useTableWrapperRef } from '#ui/components/Table/contexts/TableWrapper';
import { useActiveFilters } from '#ui/components/Table/TableEmptyState/useActiveFilters.hook';
import { TableRowActionControl } from '#ui/components/Table/TableRowActionsMenu/TableRowActionControl/TableRowActionControl.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { focusSearchOrTable } from './focusSearchOrTable.service';
import { styles } from './TableEmptyStateFilterActions.stylex';
import { useReturnFocusToSearch } from './useReturnFocusToSearch.hook';

export const TableEmptyStateFilterActions = () => {
  const { select, table } = useTranslations();
  const { emptySearch } = use(TablePresentationContext);
  const { filterKeys, hasFilters, hasSearch, searchKeys } = useActiveFilters();
  const clearColumnFilters = useClearColumnFilters<Record<string, unknown>>();
  const wrapperRef = useTableWrapperRef();
  const containerRef = useRef<HTMLDivElement>(null);

  const clearFiltersLabel = hasSearch
    ? table.clearOtherFilters
    : table.clearFilters;

  const actions: readonly TableEmptySearchAction[] = [
    ...(hasSearch ? (emptySearch.actions ?? []) : []),
    ...(hasSearch
      ? [
          {
            id: select.clearSearch,
            label: select.clearSearch,
            onSelect: () => {
              clearColumnFilters(searchKeys);
              focusSearchOrTable(wrapperRef);
            },
          },
        ]
      : []),
    ...(hasFilters
      ? [
          {
            id: clearFiltersLabel,
            label: clearFiltersLabel,
            onSelect: () => {
              clearColumnFilters(filterKeys);
              focusSearchOrTable(wrapperRef);
            },
          },
        ]
      : []),
  ];

  useReturnFocusToSearch({ containerRef, wrapperRef });

  return (
    <div ref={containerRef} {...stylex.props(styles.container)}>
      <div {...stylex.props(styles.actions)}>
        {actions.map((action, index) => (
          <TableRowActionControl
            action={action}
            customStylex={styles.action}
            icon={action.icon}
            key={action.id}
            size='md'
            variant={index === 0 ? 'primary' : 'outline'}
          />
        ))}
      </div>
    </div>
  );
};
