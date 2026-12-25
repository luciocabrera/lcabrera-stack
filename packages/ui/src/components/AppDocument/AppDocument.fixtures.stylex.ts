import * as stylex from '@stylexjs/stylex';

import { stickyHeaderBandVars } from '#ui/design-system/tokens/stickyHeader.stylex';

const PHONE = '@media (max-width: 767px)';

export const bandTheme = stylex.createTheme(stickyHeaderBandVars, {
  compactBackground: 'color-mix(in srgb, #10243a 92%, transparent)',
  rowHeight: { default: '5rem', [PHONE]: '4rem' },
  titleFontSize: { default: '2.5rem', [PHONE]: '1.75rem' },
});
