import type { DesignSystemSize } from '#ui/types/design-system.types';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const TEXTAREA_DEFAULT_ROWS = 2;

export const TEXTAREA_DEFAULT_MAX_ROWS = 20;

export const TEXTAREA_BLOCK_PADDING = {
  default: spacing.xs,
  embedded: '0px',
  lg: spacing.sm,
  md: spacing.xs,
  mini: '0px',
  sm: spacing.xxs,
} satisfies Record<'default' | DesignSystemSize, string>;
