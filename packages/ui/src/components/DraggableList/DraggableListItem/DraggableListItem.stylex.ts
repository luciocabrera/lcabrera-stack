import * as stylex from '@stylexjs/stylex';

import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { skeleton } from '#ui/design-system/tokens/commons.stylex';
import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

const localStyles = stylex.create({
  // Layout and interaction only — the fill, border and hover come from
  // `surfaceStyles.interactiveCard` in the export below.
  item: {
    // `default` restates the recipe's border colour deliberately. A value-level
    // conditional compiles to one `borderColor` key, so this object replaces the
    // recipe's outright; drop the `default` entry and the resting border
    // disappears while the focus ring goes on working.
    borderColor: {
      default: colors.borderPrimary,
      ':focus-visible': colors.brandPrimaryCardText,
    },
    gap: spacing.sm,
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.brandPrimaryCardText}`,
    },
    paddingBlock: spacing.xxs,
    alignItems: 'center',
    cursor: {
      default: 'grab',
      ':active': 'grabbing',
    },
    display: 'flex',
    outlineOffset: {
      default: '0px',
      ':focus-visible': '2px',
    },
    paddingInlineEnd: spacing.md,
    paddingInlineStart: spacing.md,
    position: 'relative',
    userSelect: 'none',
    height: { default: '34px', [touchText.coarsePointer]: '2.75rem' },
  },
  itemDragging: {
    cursor: 'grabbing',
    opacity: 0.5,
  },
  itemNotDraggable: {
    cursor: 'default',
  },
  itemWithMoveButtons: {
    paddingInlineEnd: spacing.xxs,
  },
  itemDragOver: {
    borderColor: colors.brandPrimaryCardText,
    borderStyle: 'dashed',
  },
  dragHandle: {
    color: colors.textTertiary,
    cursor: {
      default: 'grab',
      ':active': 'grabbing',
    },
    flexShrink: 0,
    fontSize: '1.25rem',
    lineHeight: 1,
  },
  content: {
    flexGrow: 1,
    flexShrink: 1,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
    overflowX: 'clip',
    overflowY: 'visible',
  },
  moveButtons: {
    display: 'flex',
    flexShrink: 0,
    height: '100%',
    width: { default: '3rem', [touchText.coarsePointer]: '4rem' },
  },
  busyOverlay: {
    borderRadius: borderRadius.md,
    insetBlock: 0,
    insetInline: 0,
  },
});

export const styles = {
  ...localStyles,
  item: { ...surfaceStyles.interactiveCard, ...localStyles.item },
};

export const busyStyles = {
  overlay: [skeleton.loadingOverlay, localStyles.busyOverlay],
  wave: skeleton.shimmerWave,
};
