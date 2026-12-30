import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import type { TableStaticHeadingProps } from './TableStaticHeading.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { TableActiveFilters } from '../../TableActiveFilters/TableActiveFilters.component';
import { TableTitleActions } from '../../TableContent/TableTitleActions/TableTitleActions.component';
import { TableQuickFilters } from '../../TableQuickFilters/TableQuickFilters.component';
import { TableTitle } from '../../TableTitle';
import { useCardsLayout } from '../useCardsLayout.hook';

export const TableStaticHeading = ({
  actions,
  icon,
}: TableStaticHeadingProps) => {
  const { activeFilterChips, features } = use(TablePresentationContext);
  const { cardsStylex } = useCardsLayout();

  return (
    <>
      <TableTitle
        actions={<TableTitleActions actions={actions} />}
        icon={icon}
      />
      <TableQuickFilters />
      {activeFilterChips !== undefined && (
        <div {...stylex.props(features.columnMenu && cardsStylex)}>
          <TableActiveFilters />
        </div>
      )}
    </>
  );
};
