import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import type { TableStaticHeadingProps } from './TableStaticHeading.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { TableTitleActions } from '../../TableContent/TableTitleActions/TableTitleActions.component';
import { TableQuickFilters } from '../../TableQuickFilters/TableQuickFilters.component';
import { TableTitle } from '../../TableTitle';
import { TableViewSwitch } from '../../TableViewSwitch/TableViewSwitch.component';
import { tableStaticContentStyles as styles } from '../TableStaticContent.stylex';

export const TableStaticHeading = ({
  actions,
  icon,
}: TableStaticHeadingProps) => {
  const { features, viewSwitchKey } = use(TablePresentationContext);
  const viewSwitch =
    viewSwitchKey === undefined ? undefined : (
      <TableViewSwitch viewSwitchKey={viewSwitchKey} />
    );

  return (
    <>
      <TableTitle
        actions={
          <>
            {viewSwitch}
            <TableTitleActions actions={actions} />
          </>
        }
        icon={icon}
      />
      {viewSwitch !== undefined && !features.toolbar && (
        <div {...stylex.props(styles.viewBar)}>{viewSwitch}</div>
      )}
      <TableQuickFilters />
    </>
  );
};
