import * as stylex from '@stylexjs/stylex';

import type { TableCornerBarProps } from './TableCornerBar.types';

import { TableSettingsMenu } from '../../TableSettingsMenu/TableSettingsMenu.component';
import { styles } from './TableCornerBar.stylex';

export const TableCornerBar = ({
  children,
  customStylex,
  headerHeight,
}: TableCornerBarProps) => (
  <div {...stylex.props(customStylex)}>
    <div data-testid='table-corner-bar' {...stylex.props(styles.bar)}>
      <div {...stylex.props(styles.sort)}>{children}</div>
      <div {...stylex.props(styles.button(headerHeight))}>
        <TableSettingsMenu />
      </div>
    </div>
  </div>
);
