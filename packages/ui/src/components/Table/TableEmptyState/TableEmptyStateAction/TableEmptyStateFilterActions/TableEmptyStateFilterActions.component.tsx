import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { useClearColumnFilters } from '#ui/components/Table/contexts/TableConfig/columns/actions';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useTableWrapperRef } from '#ui/components/Table/contexts/TableWrapper';
import { useActiveFilters } from '#ui/components/Table/TableEmptyState/useActiveFilters.hook';
import { TableRowActionControl } from '#ui/components/Table/TableRowActionsMenu/TableRowActionControl/TableRowActionControl.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { focusSearchBox } from './focusSearchBox.service';
import { styles } from './TableEmptyStateFilterActions.stylex';
import { useReturnFocusToSearch } from './useReturnFocusToSearch.hook';

export const TableEmptyStateFilterActions = () => {
  const { select, table } = useTranslations();
  const { emptySearch } = use(TablePresentationContext);
  const { filterKeys, searchKeys } = useActiveFilters();
  const clearColumnFilters = useClearColumnFilters<Record<string, unknown>>();
  const wrapperRef = useTableWrapperRef();
  const containerRef = useRef<HTMLDivElement>(null);
  const hasSearch = searchKeys.length > 0;

  const actions = [
    ...(hasSearch ? (emptySearch.actions ?? []) : []),
    ...(hasSearch
      ? [
          {
            id: 'clear-search',
            label: select.clearSearch,
            onSelect: () => {
              clearColumnFilters(searchKeys);
              focusSearchBox(wrapperRef);
            },
          },
        ]
      : []),
    ...(filterKeys.length > 0
      ? [
          {
            id: 'clear-filters',
            label: hasSearch ? table.clearOtherFilters : table.clearFilters,
            onSelect: () => {
              clearColumnFilters(filterKeys);
              focusSearchBox(wrapperRef);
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
            icon={'icon' in action ? action.icon : undefined}
            key={action.id}
            size='md'
            variant={index === 0 ? 'primary' : 'outline'}
          />
        ))}
      </div>
    </div>
  );
};
