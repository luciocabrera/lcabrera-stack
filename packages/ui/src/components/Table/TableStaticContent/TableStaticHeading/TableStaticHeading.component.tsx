/**
 * The line of chips is drawn anew when the limit for cards changes: Chromium keeps the answer of a container query while its container keeps its size.
 */

import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import type { TableStaticHeadingProps } from './TableStaticHeading.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { useTableView } from '../../hooks/useTableView.hook';
import { TableActiveFilters } from '../../TableActiveFilters/TableActiveFilters.component';
import { TableTitleActions } from '../../TableContent/TableTitleActions/TableTitleActions.component';
import { TableQuickFilters } from '../../TableQuickFilters/TableQuickFilters.component';
import { TableTitle } from '../../TableTitle';
import { useCardsLayout } from '../useCardsLayout.hook';

export const TableStaticHeading = ({
  actions,
  icon,
}: TableStaticHeadingProps) => {
  const { activeFilterChips, compactBelow, features } = use(
    TablePresentationContext,
  );
  const view = useTableView();
  const { cardsStylex } = useCardsLayout();

  return (
    <>
      <TableTitle
        actions={<TableTitleActions actions={actions} />}
        icon={icon}
      />
      <TableQuickFilters />
      {activeFilterChips !== undefined && (
        <div
          key={`${view} ${compactBelow}`}
          {...stylex.props(features.columnMenu && cardsStylex)}
        >
          <TableActiveFilters />
        </div>
      )}
    </>
  );
};
