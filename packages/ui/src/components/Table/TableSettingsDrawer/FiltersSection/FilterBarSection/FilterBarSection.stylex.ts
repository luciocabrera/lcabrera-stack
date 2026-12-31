import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { drawerSectionStyles } from '#ui/design-system/tokens/drawerSection.stylex';

const localStyles = stylex.create({
  belowActiveFilters: {
    paddingTop: spacing.md,
  },
});

export const styles = {
  section: [drawerSectionStyles.container, localStyles.belowActiveFilters],
};
