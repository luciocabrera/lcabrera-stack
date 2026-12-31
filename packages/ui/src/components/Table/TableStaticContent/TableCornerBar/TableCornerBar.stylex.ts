import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { spacing, zIndex } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  bar: {
    alignItems: 'stretch',
    backgroundColor: colors.surfacePrimary,
    boxShadow: {
      default: 'none',
      [tableCards.narrow]: `inset 0 -1px 0 0 ${colors.borderSecondary}`,
    },
    display: { default: 'block', [tableCards.narrow]: 'flex' },
    fontSize: '1rem',
    position: 'relative',
    height: { default: 0, [tableCards.narrow]: 'auto' },
  },
  button: (headerHeight: number) => ({
    paddingBlock: { default: 0, [tableCards.narrow]: spacing.sm },
    alignItems: { default: 'center', [tableCards.narrow]: 'flex-end' },
    backgroundColor: {
      default: colors.surfaceSecondary,
      [tableCards.narrow]: 'transparent',
    },
    boxSizing: 'border-box',
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'center',
    marginInlineStart: 'auto',
    position: { default: 'absolute', [tableCards.narrow]: 'static' },
    zIndex: `calc(${zIndex.sticky} + 3)`,
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: { default: '1px', [tableCards.narrow]: 0 },
    height: {
      default: headerHeight === 0 ? '2.5rem' : `${headerHeight}px`,
      [tableCards.narrow]: 'auto',
    },
    right: 0,
    top: 0,
    width: { default: '2.75rem', [tableCards.phone]: 'auto' },
  }),
  onlySortOnPhone: {
    display: {
      default: 'block',
      [tableCards.narrow]: 'flex',
      [tableCards.phone]: {
        default: 'flex',
        ':has(> :first-child:empty)': 'none',
      },
    },
  },
  sort: {
    flex: '1',
    minWidth: 0,
  },
});
