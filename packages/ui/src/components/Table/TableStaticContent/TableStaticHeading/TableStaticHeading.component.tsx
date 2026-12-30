import type { TableStaticHeadingProps } from './TableStaticHeading.types';

import { TableTitleActions } from '../../TableContent/TableTitleActions/TableTitleActions.component';
import { TableQuickFilters } from '../../TableQuickFilters/TableQuickFilters.component';
import { TableTitle } from '../../TableTitle';

export const TableStaticHeading = ({
  actions,
  icon,
}: TableStaticHeadingProps) => (
  <>
    <TableTitle actions={<TableTitleActions actions={actions} />} icon={icon} />
    <TableQuickFilters />
  </>
);
