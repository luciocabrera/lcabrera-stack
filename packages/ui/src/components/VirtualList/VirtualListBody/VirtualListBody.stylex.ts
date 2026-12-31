import * as stylex from '@stylexjs/stylex';

import { borderRadius } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  optionsList: {
    borderColor: colors.borderPrimary,
    borderStyle: 'solid',
    borderWidth: '1px',
    overflow: 'hidden',
    backgroundColor: colors.surfacePrimary,
    boxSizing: 'border-box',
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    borderBottomLeftRadius: borderRadius.md,
    borderBottomRightRadius: borderRadius.md,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderTopWidth: 0,
    maxWidth: '100%',
    minWidth: 0,
    width: '100%',
  },
  optionsListFill: {
    flex: '1',
    overflow: 'hidden',
    minHeight: 0,
  },
  sentinel: {
    pointerEvents: 'none',
    height: '1px',
    width: '1px',
  },
  /**
   * `overscrollBehavior: contain` stops a scroll that has reached either end of
   * the list from chaining to whatever scrolls behind it. Behind a floating
   * dropdown that is the drawer or form body, and an ancestor scroll dismisses
   * the dropdown — so without this, reaching the last option closes the list.
   */
  virtualContainer: (height: string) => ({
    overscrollBehavior: 'contain',
    position: 'relative',
    scrollbarWidth: 'thin',
    height,
    overflowX: 'hidden',
    overflowY: 'auto',
  }),
  virtualContainerFill: {
    flex: '1',
    overscrollBehavior: 'contain',
    position: 'relative',
    scrollbarWidth: 'thin',
    overflowX: 'hidden',
    overflowY: 'auto',
  },
});
