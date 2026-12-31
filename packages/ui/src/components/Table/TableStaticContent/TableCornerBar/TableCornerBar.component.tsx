import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import type { TableCornerBarProps } from './TableCornerBar.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { TableCardsSort } from '../../TableCardsSort/TableCardsSort.component';
import { TableSettingsMenu } from '../../TableSettingsMenu/TableSettingsMenu.component';
import { styles } from './TableCornerBar.stylex';

export const TableCornerBar = ({
  customStylex,
  headerHeight,
}: TableCornerBarProps) => {
  const { features } = use(TablePresentationContext);

  return (
    <div {...stylex.props(customStylex)}>
      <div
        data-testid='table-corner-bar'
        {...stylex.props(
          styles.bar,
          !features.settings && styles.onlySortOnPhone,
        )}
      >
        <div {...stylex.props(styles.sort)}>
          {Boolean(features.columnMenu) && <TableCardsSort />}
        </div>
        <div {...stylex.props(styles.button(headerHeight))}>
          <TableSettingsMenu />
        </div>
      </div>
    </div>
  );
};
