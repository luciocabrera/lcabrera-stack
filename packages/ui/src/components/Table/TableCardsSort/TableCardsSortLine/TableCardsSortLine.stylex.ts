import * as stylex from '@stylexjs/stylex';

import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

const NARROW_SORT = '@container cards-sort (width < 24rem)';
const CONTROL_SIZE = {
  default: '2.25rem',
  [touchText.coarsePointer]: '2.75rem',
};

export const styles = stylex.create({
  column: {
    flex: '1',
    minWidth: 0,
  },
  direction: {
    gap: { [NARROW_SORT]: 0, default: null },
    paddingInline: { [NARROW_SORT]: 0, default: null },
    containerType: { [NARROW_SORT]: 'inline-size', default: 'normal' },
    flexShrink: 0,
    height: CONTROL_SIZE,
    width: { [NARROW_SORT]: CONTROL_SIZE, default: 'auto' },
  },
  directionIcon: {
    flexShrink: 0,
    height: CONTROL_SIZE,
    width: CONTROL_SIZE,
  },
  line: {
    gap: spacing.xs,
    alignItems: 'flex-end',
    display: 'flex',
  },
  list: {
    paddingInlineStart: { [NARROW_SORT]: spacing.xs, default: null },
    minHeight: { default: null, [touchText.coarsePointer]: '2.75rem' },
  },
  remove: {
    borderRadius: borderRadius.full,
    flexShrink: 0,
    visibility: { default: null, ':disabled': 'hidden' },
    height: CONTROL_SIZE,
    width: CONTROL_SIZE,
  },
});
