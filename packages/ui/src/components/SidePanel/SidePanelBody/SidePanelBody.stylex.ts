import * as stylex from '@stylexjs/stylex';

import { colors } from '#ui/design-system/tokens/colors.stylex';

export const sidePanelBodyStyles = stylex.create({
  body: {
    flex: '1',
    outline: {
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    color: colors.textPrimary,
    containerName: 'SidePanelBody',
    containerType: 'inline-size',
    outlineOffset: '-2px',
    scrollbarColor: `${colors.borderSecondary} transparent`,
    scrollbarWidth: 'thin',
    overflowX: 'hidden',
    overflowY: 'auto',
  },
});
